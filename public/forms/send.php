<?php
/**
 * Contact and careers delivery for the static site.
 * Mail goes out through the Cloudways Elastic Email add-on:
 * smtp.elasticemail.com, port 2525, AUTH PLAIN, STARTTLS.
 * Cloudways labels that protocol TLS. Port 2525 starts in clear text and
 * upgrades with STARTTLS. It is not implicit TLS (that is port 465 only).
 *
 * The SMTP username is the Elastic Email credential and does not have to
 * match From. From stays on @johnluke.com (hello@johnluke.com). Reply-To is
 * the visitor. The handler does not write back to the visitor.
 *
 * Contact mail is one message: To info@amcmillwork.com, Cc
 * GReitz@amcmillwork.com and jl@johnluke.com. Careers mail goes only to
 * info@amcmillwork.com. The captcha key is SHA-256 of a fixed label plus the
 * SMTP password already in the private config. There is no separate secret.
 *
 * Credentials live outside the web root. See deploy/amc-form-mail.example.php.
 */
declare(strict_types=1);

const AMC_FORM_HOSTS = ["amcmillwork.com", "www.amcmillwork.com", "beta.amcmillwork.com"];
const AMC_FORM_MIN_SECONDS = 3;
const AMC_FORM_MAX_AGE = 172800;
const AMC_FORM_CAPTCHA = "Please verify you are a person and try again.";
const AMC_ALTCHA_TTL = 600;
const AMC_ALTCHA_MAX = 25000;
const AMC_CONTACT_CC = ["GReitz@amcmillwork.com", "jl@johnluke.com"];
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
        if (amc_altcha_check((string) ($_POST["altcha"] ?? ""), amc_altcha_key((string) $config["password"])) !== "") {
            amc_form_json(400, ["ok" => false, "error" => AMC_FORM_CAPTCHA]);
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
        $copies = $kind === "contact" ? amc_form_contact_copies() : [];
        amc_smtp_send($config, $subject, implode("\r\n", $lines), $email, $resume, $copies);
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
            "host" => getenv("AMC_SMTP_HOST") ?: "smtp.elasticemail.com",
            "port" => getenv("AMC_SMTP_PORT") ?: 2525,
            "encryption" => getenv("AMC_SMTP_ENCRYPTION") ?: "starttls",
            "username" => $username,
            "password" => $password,
            "from" => getenv("AMC_SMTP_FROM") ?: "hello@johnluke.com",
            "to" => getenv("AMC_SMTP_TO") ?: "info@amcmillwork.com",
        ];
    } else {
        $path = dirname(__DIR__, 2) . "/private_html/amc-form-mail.php";
        if (!is_file($path)) return null;
        $loaded = include $path;
        if (!is_array($loaded)) return null;
        $config = $loaded;
    }
    return amc_form_config_accept($config);
}

function amc_form_config_accept(array $config): ?array
{
    $host = amc_form_config_string($config, "host");
    if ($host === "") $host = "smtp.elasticemail.com";
    $username = amc_form_config_string($config, "username");
    $password = $config["password"] ?? "";
    if (!is_string($password)) return null;
    $from = amc_form_config_string($config, "from");
    if ($from === "") $from = "hello@johnluke.com";
    $to = amc_form_config_string($config, "to");
    if ($to === "") $to = "info@amcmillwork.com";
    $portValue = $config["port"] ?? 2525;
    if (is_string($portValue)) $portValue = trim($portValue);
    if (!is_numeric($portValue)) return null;
    $port = (int) $portValue;
    $encryption = strtolower(amc_form_config_string($config, "encryption"));
    if ($encryption === "") $encryption = "starttls";
    // Cloudways calls this protocol "TLS". On port 2525 that is STARTTLS.
    if ($encryption === "tls" || $encryption === "starttls") {
        $encryption = "starttls";
    } elseif ($encryption === "ssl" || $encryption === "smtps") {
        $encryption = "ssl";
    } else {
        return null;
    }

    if (!amc_form_smtp_host($host) || $port < 1 || $port > 65535) return null;
    if (!amc_form_smtp_secret($username) || !amc_form_smtp_secret($password)) return null;
    if (amc_form_placeholder($username) || amc_form_placeholder($password)) return null;
    $from = amc_form_email($from);
    $to = amc_form_email($to);
    if ($from === "" || $to === "") return null;
    $from = strtolower($from);
    $to = strtolower($to);
    if (!amc_form_address_domain($from, "johnluke.com")) return null;
    if (!amc_form_address_domain($to, "amcmillwork.com")) return null;
    if (amc_form_is_noreply($from)) return null;

    return [
        "host" => $host,
        "port" => $port,
        "encryption" => $encryption,
        "username" => $username,
        "password" => $password,
        "from" => $from,
        "to" => $to,
    ];
}

function amc_form_config_string(array $config, string $key): string
{
    $value = $config[$key] ?? "";
    if (!is_string($value)) return "";
    return trim($value);
}

function amc_form_smtp_host(string $host): bool
{
    if (strlen($host) > 253) return false;
    return (bool) preg_match("/^[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?$/", $host);
}

function amc_form_smtp_secret(string $value): bool
{
    if ($value === "" || strlen($value) > 512) return false;
    return !preg_match("/[\\r\\n\\0]/", $value);
}

function amc_form_placeholder(string $value): bool
{
    return strncmp($value, "REPLACE_WITH_", 13) === 0;
}

function amc_form_address_domain(string $email, string $domain): bool
{
    $at = strrpos($email, "@");
    if ($at === false) return false;
    return strtolower(substr($email, $at + 1)) === strtolower($domain);
}

function amc_form_is_noreply(string $email): bool
{
    $at = strrpos($email, "@");
    if ($at === false) return false;
    $local = strtolower(substr($email, 0, $at));
    return in_array($local, ["noreply", "no-reply", "donotreply", "do-not-reply"], true);
}

function amc_form_contact_copies(): array
{
    $copies = [];
    foreach (AMC_CONTACT_CC as $email) {
        $clean = amc_form_email($email);
        if ($clean === "") {
            throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
        }
        $onAmc = amc_form_address_domain($clean, "amcmillwork.com");
        $onStudio = amc_form_address_domain($clean, "johnluke.com");
        if (!$onAmc && !$onStudio) {
            throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
        }
        $copies[] = $clean;
    }
    return $copies;
}

function amc_altcha_key(string $password): string
{
    return hash("sha256", "amc-altcha-v1\0" . $password);
}

function amc_altcha_challenge(string $key, ?int $expires = null, int $max = AMC_ALTCHA_MAX): array
{
    if ($expires === null) $expires = time() + AMC_ALTCHA_TTL;
    if ($max < 1 || $max > 1000000) $max = AMC_ALTCHA_MAX;
    $salt = bin2hex(random_bytes(12)) . "?expires=" . $expires . "&";
    $number = random_int(1, $max);
    $challenge = hash("sha256", $salt . $number);
    return [
        "algorithm" => "SHA-256",
        "challenge" => $challenge,
        "maxnumber" => $max,
        "salt" => $salt,
        "signature" => hash_hmac("sha256", $challenge, $key),
    ];
}

/** @return "" when the proof is good, otherwise missing|invalid|expired|replay */
function amc_altcha_check(string $payloadB64, string $key): string
{
    if (trim($payloadB64) === "") return "missing";
    if (strlen($payloadB64) > 4000) return "invalid";
    $json = base64_decode($payloadB64, true);
    if ($json === false) return "invalid";
    $payload = json_decode($json, true);
    if (!is_array($payload)) return "invalid";
    if (($payload["algorithm"] ?? "") !== "SHA-256") return "invalid";
    $number = $payload["number"] ?? null;
    if (is_float($number) && floor($number) === $number) $number = (int) $number;
    if (!is_int($number) || $number < 1 || $number > 1000000) return "invalid";
    $salt = (string) ($payload["salt"] ?? "");
    $challenge = (string) ($payload["challenge"] ?? "");
    $signature = strtolower((string) ($payload["signature"] ?? ""));
    if ($salt === "" || $challenge === "" || $signature === "" || strlen($salt) > 200) return "invalid";
    $queryAt = strpos($salt, "?");
    if ($queryAt === false) return "invalid";
    parse_str(substr($salt, $queryAt + 1), $params);
    $expires = (int) ($params["expires"] ?? 0);
    if ($expires < 1) return "invalid";
    if ($expires < time()) return "expired";
    $expect = hash("sha256", $salt . $number);
    if (!hash_equals($expect, strtolower($challenge))) return "invalid";
    $expectSig = hash_hmac("sha256", strtolower($challenge), $key);
    if (!hash_equals($expectSig, $signature)) return "invalid";
    if (!amc_altcha_mark($signature)) return "replay";
    return "";
}

function amc_altcha_dir(): string
{
    $override = getenv("AMC_ALTCHA_DIR");
    if (is_string($override) && $override !== "") return $override;
    return sys_get_temp_dir() . "/amc-altcha";
}

function amc_altcha_mark(string $signature): bool
{
    $dir = amc_altcha_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return false;
    $now = time();
    foreach (glob($dir . "/*") ?: [] as $old) {
        $age = $now - (int) @filemtime($old);
        if ($age > 86400) @unlink($old);
    }
    $file = $dir . "/" . hash("sha256", $signature);
    $handle = @fopen($file, "x");
    if ($handle === false) return false;
    fwrite($handle, (string) $now);
    fclose($handle);
    return true;
}

function amc_altcha_http(): void
{
    ini_set("display_errors", "0");
    try {
        if (($_SERVER["REQUEST_METHOD"] ?? "") !== "GET") {
            amc_form_json(405, ["ok" => false, "error" => "Use the form on the site to send a message."]);
        }
        if (!amc_form_origin_ok()) {
            amc_form_json(403, ["ok" => false, "error" => "We couldn't send that. Please try again, or email info@amcmillwork.com."]);
        }
        $config = amc_form_config();
        if ($config === null) {
            amc_form_json(503, ["ok" => false, "error" => "The form is not set up to send mail yet. Please email info@amcmillwork.com."]);
        }
        $challenge = amc_altcha_challenge(amc_altcha_key((string) $config["password"]));
        amc_form_json(200, $challenge);
    } catch (Throwable $error) {
        amc_form_json(500, ["ok" => false, "error" => "We couldn't send that. Please try again, or email info@amcmillwork.com."]);
    }
}

function amc_smtp_send(array $config, string $subject, string $text, string $replyTo, ?array $resume, array $cc = []): void
{
    $message = amc_mail_message($config, $subject, $text, $replyTo, $resume, $cc);
    $recipients = array_merge([(string) $config["to"]], $cc);
    $socket = amc_smtp_connect($config);
    try {
        amc_smtp_deliver($socket, $config, $message, $recipients);
    } finally {
        fclose($socket);
    }
}

function amc_mail_message(array $config, string $subject, string $text, string $replyTo, ?array $resume, array $cc = []): string
{
    $reply = amc_form_email($replyTo);
    if ($reply === "") {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    $encodedSubject = preg_match("/[^\x20-\x7E]/", $subject)
        ? "=?UTF-8?B?" . base64_encode($subject) . "?="
        : $subject;
    $headers = [
        "Date: " . date(DATE_RFC2822),
        "From: AMC Millwork website <" . $config["from"] . ">",
        "To: <" . $config["to"] . ">",
        "Reply-To: <" . $reply . ">",
    ];
    if ($cc !== []) {
        $listed = [];
        foreach ($cc as $copy) $listed[] = "<" . $copy . ">";
        $headers[] = "Cc: " . implode(", ", $listed);
    }
    $headers = array_merge($headers, [
        "Subject: " . $encodedSubject,
        "Message-ID: <" . bin2hex(random_bytes(16)) . "@amcmillwork.com>",
        "MIME-Version: 1.0",
    ]);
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
    return $message;
}

function amc_smtp_connect(array $config)
{
    $host = (string) ($config["host"] ?? "");
    $port = (int) ($config["port"] ?? 0);
    if (!amc_form_smtp_host($host) || $port < 1 || $port > 65535) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    $implicit = ($config["encryption"] ?? "") === "ssl";
    $context = stream_context_create([
        "ssl" => [
            "verify_peer" => true,
            "verify_peer_name" => true,
            "peer_name" => $host,
            "SNI_enabled" => true,
            "allow_self_signed" => false,
            "crypto_method" => amc_smtp_crypto_method(),
        ],
    ]);
    $remote = ($implicit ? "ssl" : "tcp") . "://" . $host . ":" . $port;
    $errno = 0;
    $errstr = "";
    $socket = @stream_socket_client($remote, $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    stream_set_timeout($socket, 20);
    return $socket;
}

function amc_smtp_crypto_method(): int
{
    $method = 0;
    if (defined("STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT")) {
        $method |= STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
    }
    if (defined("STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT")) {
        $method |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
    }
    if ($method === 0) $method = STREAM_CRYPTO_METHOD_TLS_CLIENT;
    return $method;
}

function amc_smtp_prepare($socket, array $config): string
{
    amc_smtp_expect($socket, [220]);
    $greeting = amc_smtp_command($socket, "EHLO amcmillwork.com", [250]);
    if (($config["encryption"] ?? "") !== "starttls") return $greeting;
    if (!preg_match("/^250[ -]STARTTLS\\b/mi", $greeting)) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    amc_smtp_command($socket, "STARTTLS", [220]);
    $method = amc_smtp_crypto_method();
    $tls = false;
    for ($try = 0; $try < 3; $try++) {
        $tls = @stream_socket_enable_crypto($socket, true, $method);
        if ($tls === true) break;
        if ($tls !== 0) break;
    }
    if ($tls !== true) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    return amc_smtp_command($socket, "EHLO amcmillwork.com", [250]);
}

function amc_smtp_deliver($socket, array $config, string $message, array $recipients = []): void
{
    if ($recipients === []) $recipients = [(string) $config["to"]];
    $greeting = amc_smtp_prepare($socket, $config);
    if (!preg_match("/^250[ -]AUTH(?:=| )[^\\r\\n]*\\bPLAIN\\b/mi", $greeting)) {
        throw new RuntimeException("We couldn't send that. Please try again, or email info@amcmillwork.com.");
    }
    $token = base64_encode("\0" . $config["username"] . "\0" . $config["password"]);
    amc_smtp_command($socket, "AUTH PLAIN " . $token, [235]);
    amc_smtp_command($socket, "MAIL FROM:<" . $config["from"] . ">", [250]);
    foreach ($recipients as $recipient) {
        amc_smtp_command($socket, "RCPT TO:<" . $recipient . ">", [250, 251]);
    }
    amc_smtp_command($socket, "DATA", [354]);
    fwrite($socket, $message . "\r\n.\r\n");
    amc_smtp_expect($socket, [250]);
    amc_smtp_command($socket, "QUIT", [221]);
}

function amc_smtp_command($socket, string $command, array $ok): string
{
    fwrite($socket, $command . "\r\n");
    return amc_smtp_expect($socket, $ok);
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
