<?php
/**
 * Contact and careers delivery for the static site.
 * Mail is sent from hello@johnluke.com through Google Workspace SMTP
 * (smtp.gmail.com, port 587, STARTTLS) and delivered to info@amcmillwork.com.
 * Reply-To is the address the visitor entered. PHP mail() is not used.
 *
 * Credentials live outside the web root. See deploy/amc-form-mail.example.php.
 */
declare(strict_types=1);

const AMC_FORM_HOSTS = ["amcmillwork.com", "www.amcmillwork.com", "beta.amcmillwork.com"];
const AMC_FORM_MIN_SECONDS = 3;
const AMC_FORM_MAX_AGE = 172800;
const AMC_RESUME_BYTES = 10485760;
const AMC_RESUME_TYPES = [
    "pdf" => "application/pdf",
    "doc" => "application/msword",
    "docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

if (PHP_SAPI !== "cli" && realpath((string) ($_SERVER["SCRIPT_FILENAME"] ?? "")) === __FILE__) {
    amc_form_handle();
}

function amc_form_handle(): void
{
    ini_set("display_errors", "0");
    try {
        if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
            amc_form_json(405, ["ok" => false, "error" => "Use the form on the site to send a message."]);
        }
        if (!amc_form_origin_ok()) {
            amc_form_json(403, ["ok" => false, "error" => "We couldn't send that. Please try again, or email info@amcmillwork.com."]);
        }
        if (trim((string) ($_POST["website"] ?? "")) !== "") {
            amc_form_json(200, ["ok" => true]);
        }
        $started = (int) ($_POST["started"] ?? 0);
        $age = time() - $started;
        if ($started < 1 || $age < AMC_FORM_MIN_SECONDS || $age > AMC_FORM_MAX_AGE) {
            amc_form_json(400, ["ok" => false, "error" => "Please wait a moment and try again."]);
        }
        if (amc_form_rate_limited(amc_form_client_ip())) {
            amc_form_json(429, ["ok" => false, "error" => "Please wait a few minutes and try again."]);
        }
        $length = (int) ($_SERVER["CONTENT_LENGTH"] ?? 0);
        if ($length > 0 && $_POST === [] && $_FILES === []) {
            amc_form_json(413, ["ok" => false, "error" => "That file is too large. Please send a PDF, DOC, or DOCX under 10 MB."]);
        }

        $kind = (string) ($_POST["form"] ?? "");
        $name = amc_form_line((string) ($_POST["name"] ?? ""), 200);
        $email = amc_form_email((string) ($_POST["email"] ?? ""));
        $message = amc_form_message((string) ($_POST["message"] ?? ""), 8000);
        if ($name === "" || $email === "" || $message === "" || ($kind !== "contact" && $kind !== "careers")) {
            amc_form_json(400, ["ok" => false, "error" => "Check the required fields and try again."]);
        }

        $phone = "";
        $resume = null;
        if ($kind === "careers") {
            $phone = amc_form_line((string) ($_POST["phone"] ?? ""), 40);
            $resume = amc_form_resume();
        }

        $config = amc_form_config();
        if ($config === null) {
            amc_form_json(503, ["ok" => false, "error" => "The form is not set up to send mail yet. Please email info@amcmillwork.com."]);
        }

        $subject = $kind === "careers" ? "Careers application from $name" : "Website message from $name";
        $lines = [
            $kind === "careers" ? "Careers application" : "Website message",
            "Name: $name",
            "Email: $email",
        ];
        if ($phone !== "") $lines[] = "Phone: $phone";
        $lines[] = "";
        $lines[] = $message;
        amc_smtp_send($config, $subject, implode("\r\n", $lines), $email, $resume);
        amc_form_json(200, ["ok" => true]);
    } catch (RuntimeException $error) {
        amc_form_json(502, ["ok" => false, "error" => $error->getMessage()]);
    } catch (Throwable $error) {
        amc_form_json(500, ["ok" => false, "error" => "We couldn't send that. Please try again, or email info@amcmillwork.com."]);
    }
}

function amc_form_json(int $status, array $body): void
{
    http_response_code($status);
    header("Content-Type: application/json; charset=UTF-8");
    header("X-Robots-Tag: noindex");
    header("Cache-Control: no-store");
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function amc_form_origin_ok(): bool
{
    $origin = (string) ($_SERVER["HTTP_ORIGIN"] ?? "");
    if ($origin === "") $origin = (string) ($_SERVER["HTTP_REFERER"] ?? "");
    if ($origin === "") return false;
    $host = parse_url($origin, PHP_URL_HOST);
    return is_string($host) && in_array(strtolower($host), AMC_FORM_HOSTS, true);
}

function amc_form_client_ip(): string
{
    $forwarded = (string) ($_SERVER["HTTP_X_FORWARDED_FOR"] ?? "");
    if ($forwarded !== "") {
        $parts = array_values(array_filter(array_map("trim", explode(",", $forwarded)), "strlen"));
        $last = $parts[count($parts) - 1] ?? "";
        if ($last !== "") return $last;
    }
    return (string) ($_SERVER["REMOTE_ADDR"] ?? "unknown");
}

function amc_form_rate_limited(string $ip): bool
{
    $dir = sys_get_temp_dir() . "/amc-forms";
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return false;
    $file = $dir . "/" . hash("sha256", $ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $decoded = json_decode((string) @file_get_contents($file), true);
        if (is_array($decoded)) {
            foreach ($decoded as $stamp) {
                if (is_int($stamp) && $now - $stamp < 3600) $hits[] = $stamp;
            }
        }
    }
    if (count($hits) >= 8) return true;
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    return false;
}

function amc_form_line(string $value, int $max): string
{
    $text = trim(str_replace(["\r", "\n", "\0"], "", $value));
    if (strlen($text) > $max) $text = substr($text, 0, $max);
    return $text;
}

function amc_form_message(string $value, int $max): string
{
    $text = trim(str_replace("\0", "", str_replace("\r\n", "\n", str_replace("\r", "\n", $value))));
    if (strlen($text) > $max) $text = substr($text, 0, $max);
    return $text;
}

function amc_form_email(string $value): string
{
    $email = amc_form_line($value, 200);
    if (preg_match("/[\r\n]/", $email)) return "";
    return filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : "";
}

function amc_form_resume(): array
{
    $file = $_FILES["resume"] ?? null;
    if (!is_array($file)) {
        throw new RuntimeException("Add a resume as a PDF, DOC, or DOCX under 10 MB.");
    }
    $error = (int) ($file["error"] ?? UPLOAD_ERR_NO_FILE);
    if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
        throw new RuntimeException("That file is too large. Please send a PDF, DOC, or DOCX under 10 MB.");
    }
    if ($error !== UPLOAD_ERR_OK || !is_uploaded_file((string) ($file["tmp_name"] ?? ""))) {
        throw new RuntimeException("Add a resume as a PDF, DOC, or DOCX under 10 MB.");
    }
    $size = (int) ($file["size"] ?? 0);
    if ($size < 1 || $size > AMC_RESUME_BYTES) {
        throw new RuntimeException("Add a resume as a PDF, DOC, or DOCX under 10 MB.");
    }
    $original = (string) ($file["name"] ?? "resume");
    $extension = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    if (!isset(AMC_RESUME_TYPES[$extension])) {
        throw new RuntimeException("Add a resume as a PDF, DOC, or DOCX under 10 MB.");
    }
    $binary = file_get_contents((string) $file["tmp_name"]);
    if ($binary === false) {
        throw new RuntimeException("Add a resume as a PDF, DOC, or DOCX under 10 MB.");
    }
    $base = preg_replace("/[^A-Za-z0-9._-]+/", "-", pathinfo($original, PATHINFO_FILENAME)) ?: "resume";
    return [
        "filename" => $base . "." . $extension,
        "type" => AMC_RESUME_TYPES[$extension],
        "binary" => $binary,
    ];
}

function amc_form_config(): ?array
{
    $username = getenv("AMC_SMTP_USERNAME");
    $password = getenv("AMC_SMTP_PASSWORD");
    if (is_string($username) && $username !== "" && is_string($password) && $password !== "") {
        $config = [
            "host" => getenv("AMC_SMTP_HOST") ?: "smtp.gmail.com",
            "port" => (int) (getenv("AMC_SMTP_PORT") ?: 587),
            "encryption" => getenv("AMC_SMTP_ENCRYPTION") ?: "starttls",
            "username" => $username,
            "password" => $password,
            "from" => getenv("AMC_SMTP_FROM") ?: $username,
            "to" => getenv("AMC_SMTP_TO") ?: "info@amcmillwork.com",
        ];
    } else {
        $path = dirname(__DIR__, 2) . "/private_html/amc-form-mail.php";
        if (!is_file($path)) return null;
        $loaded = include $path;
        if (!is_array($loaded)) return null;
        $config = $loaded;
    }
    foreach (["host", "username", "password", "from", "to"] as $key) {
        if (!is_string($config[$key] ?? null) || $config[$key] === "") return null;
    }
    if (!amc_form_email($config["from"]) || !amc_form_email($config["to"])) return null;
    // The studio mailbox may send. Delivery stays on an @amcmillwork.com address.
    $from = strtolower($config["from"]);
    $senderOk = substr($from, -strlen("@johnluke.com")) === "@johnluke.com"
        || substr($from, -strlen("@amcmillwork.com")) === "@amcmillwork.com";
    if (!$senderOk) return null;
    if (substr(strtolower($config["to"]), -strlen("@amcmillwork.com")) !== "@amcmillwork.com") return null;
    if ($from !== strtolower($config["username"])) return null;
    if (($config["password"] ?? "") === "REPLACE_WITH_THE_MAILBOX_PASSWORD") return null;
    $config["port"] = (int) ($config["port"] ?? 587);
    $config["encryption"] = (string) ($config["encryption"] ?? "starttls");
    if (!in_array($config["encryption"], ["starttls", "none"], true)) return null;
    return $config;
}

function amc_smtp_send(array $config, string $subject, string $text, string $replyTo, ?array $resume): void
{
    $encodedSubject = preg_match("/[^\x20-\x7E]/", $subject)
        ? "=?UTF-8?B?" . base64_encode($subject) . "?="
        : $subject;
    $headers = [
        "Date: " . date(DATE_RFC2822),
        "From: AMC Millwork website <" . $config["from"] . ">",
        "To: <" . $config["to"] . ">",
        "Reply-To: <" . $replyTo . ">",
        "Subject: " . $encodedSubject,
        "Message-ID: <" . bin2hex(random_bytes(16)) . "@amcmillwork.com>",
        "MIME-Version: 1.0",
    ];
    if ($resume === null) {
        $headers[] = "Content-Type: text/plain; charset=UTF-8";
        $headers[] = "Content-Transfer-Encoding: 8bit";
        $body = $text;
    } else {
        $boundary = "amc-" . bin2hex(random_bytes(12));
        $headers[] = "Content-Type: multipart/mixed; boundary=\"$boundary\"";
        $body = "--$boundary\r\n"
            . "Content-Type: text/plain; charset=UTF-8\r\n"
            . "Content-Transfer-Encoding: 8bit\r\n\r\n"
            . $text . "\r\n"
            . "--$boundary\r\n"
            . "Content-Type: " . $resume["type"] . "; name=\"" . $resume["filename"] . "\"\r\n"
            . "Content-Transfer-Encoding: base64\r\n"
            . "Content-Disposition: attachment; filename=\"" . $resume["filename"] . "\"\r\n\r\n"
            . chunk_split(base64_encode($resume["binary"]), 76, "\r\n")
            . "--$boundary--";
    }
    $message = implode("\r\n", $headers) . "\r\n\r\n" . $body;
    $message = preg_replace("/\r\n|\r|\n/", "\r\n", $message) ?? $message;
    $message = preg_replace("/^\./m", "..", $message) ?? $message;

    $remote = "tcp://" . $config["host"] . ":" . $config["port"];
    $socket = @stream_socket_client($remote, $errno, $errstr, 20, STREAM_CLIENT_CONNECT);
    if (!$socket) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    stream_set_timeout($socket, 20);
    try {
        amc_smtp_expect($socket, [220]);
        amc_smtp_command($socket, "EHLO amcmillwork.com", [250]);
        if ($config["encryption"] === "starttls") {
            amc_smtp_command($socket, "STARTTLS", [220]);
            $tls = stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
            if ($tls !== true) {
                throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
            }
            amc_smtp_command($socket, "EHLO amcmillwork.com", [250]);
        }
        amc_smtp_command($socket, "AUTH LOGIN", [334]);
        amc_smtp_command($socket, base64_encode($config["username"]), [334]);
        amc_smtp_command($socket, base64_encode($config["password"]), [235]);
        amc_smtp_command($socket, "MAIL FROM:<" . $config["from"] . ">", [250]);
        amc_smtp_command($socket, "RCPT TO:<" . $config["to"] . ">", [250, 251]);
        amc_smtp_command($socket, "DATA", [354]);
        fwrite($socket, $message . "\r\n.\r\n");
        amc_smtp_expect($socket, [250]);
        amc_smtp_command($socket, "QUIT", [221]);
    } finally {
        fclose($socket);
    }
}

function amc_smtp_command($socket, string $command, array $ok): void
{
    fwrite($socket, $command . "\r\n");
    amc_smtp_expect($socket, $ok);
}

function amc_smtp_expect($socket, array $ok): string
{
    $data = "";
    while (($line = fgets($socket, 515)) !== false) {
        $data .= $line;
        if (isset($line[3]) && $line[3] === " ") break;
    }
    $code = (int) substr($data, 0, 3);
    if (!in_array($code, $ok, true)) {
        error_log("AMC form mail failed with SMTP status " . $code);
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    return $data;
}
