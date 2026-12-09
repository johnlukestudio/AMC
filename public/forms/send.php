<?php
/**
 * Contact and careers delivery for the static site.
 *
 * A checked submission is posted as JSON to https://johnluke.com/api/amc-forms.
 * That studio route sends one message through Resend from hello@johnluke.com
 * to info@amcmillwork.com, with Reply-To set to the visitor. This server does
 * not log into a mailbox, and it does not write to the visitor.
 *
 * The request shape is documented in deploy/amc-forms-relay.md.
 * AMC_FORM_ENDPOINT may point at that same host, or at http://127.0.0.1
 * or http://localhost for a local stand-in. No secret is read from the
 * environment or from private_html.
 */
declare(strict_types=1);

const AMC_FORM_HOSTS = ["amcmillwork.com", "www.amcmillwork.com", "beta.amcmillwork.com"];
const AMC_FORM_MIN_SECONDS = 3;
const AMC_FORM_MAX_AGE = 172800;
const AMC_RESUME_BYTES = 10485760;
const AMC_FORM_ENDPOINT = "https://johnluke.com/api/amc-forms";
const AMC_FORM_TO = "info@amcmillwork.com";
const AMC_FORM_FROM = "AMC Millwork website <hello@johnluke.com>";
const AMC_FORM_SEND_ERROR = "We couldn't send that. Please try again, or email info@amcmillwork.com.";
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

        amc_form_deliver(amc_form_relay_payload($kind, $name, $email, $phone, $message, $resume));
        amc_form_json(200, ["ok" => true]);
    } catch (RuntimeException $error) {
        amc_form_json(502, ["ok" => false, "error" => $error->getMessage()]);
    } catch (Throwable $error) {
        amc_form_json(500, ["ok" => false, "error" => AMC_FORM_SEND_ERROR]);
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

function amc_form_relay_payload(string $kind, string $name, string $email, string $phone, string $message, ?array $resume): array
{
    $subject = $kind === "careers" ? "Careers application from $name" : "Website message from $name";
    $lines = [
        $kind === "careers" ? "Careers application" : "Website message",
        "Name: $name",
        "Email: $email",
    ];
    if ($phone !== "") $lines[] = "Phone: $phone";
    $lines[] = "";
    $lines[] = $message;
    $payload = [
        "form" => $kind,
        "name" => $name,
        "email" => $email,
        "phone" => $phone,
        "message" => $message,
        "to" => AMC_FORM_TO,
        "from" => AMC_FORM_FROM,
        "replyTo" => $email,
        "subject" => $subject,
        "text" => implode("\n", $lines),
        "notifyVisitor" => false,
        "resume" => null,
    ];
    if ($resume !== null) {
        $payload["resume"] = [
            "filename" => (string) $resume["filename"],
            "contentType" => (string) $resume["type"],
            "content" => base64_encode((string) $resume["binary"]),
        ];
    }
    return $payload;
}

function amc_form_endpoint(): string
{
    $configured = getenv("AMC_FORM_ENDPOINT");
    if (!is_string($configured) || $configured === "") return AMC_FORM_ENDPOINT;
    $parts = parse_url($configured);
    if (!is_array($parts) || isset($parts["user"]) || isset($parts["pass"])) {
        throw new RuntimeException(AMC_FORM_SEND_ERROR);
    }
    $scheme = strtolower((string) ($parts["scheme"] ?? ""));
    $host = strtolower((string) ($parts["host"] ?? ""));
    $local = $host === "127.0.0.1" || $host === "localhost" || $host === "::1";
    if ($scheme === "http" && $local) return $configured;
    if ($scheme === "https" && $host === "johnluke.com") return $configured;
    throw new RuntimeException(AMC_FORM_SEND_ERROR);
}

function amc_form_relay_accepted(int $status, string $body): bool
{
    if ($status < 200 || $status >= 300) return false;
    $decoded = json_decode($body, true);
    return is_array($decoded) && ($decoded["ok"] ?? null) === true;
}

function amc_form_deliver(array $payload): void
{
    $endpoint = amc_form_endpoint();
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (!is_string($json)) throw new RuntimeException(AMC_FORM_SEND_ERROR);
    if (function_exists("curl_init")) {
        amc_form_post_curl($endpoint, $json);
        return;
    }
    amc_form_post_stream($endpoint, $json);
}

function amc_form_post_curl(string $endpoint, string $json): void
{
    $body = "";
    $ch = curl_init($endpoint);
    if ($ch === false) throw new RuntimeException(AMC_FORM_SEND_ERROR);
    $options = [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $json,
        CURLOPT_HTTPHEADER => [
            "Content-Type: application/json; charset=UTF-8",
            "Accept: application/json",
            "User-Agent: AMC-Millwork-Forms",
        ],
        CURLOPT_TIMEOUT => 45,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_WRITEFUNCTION => static function ($socket, string $chunk) use (&$body): int {
            $remain = 65536 - strlen($body);
            if ($remain > 0) $body .= substr($chunk, 0, $remain);
            return strlen($chunk);
        },
    ];
    if (defined("CURLOPT_PROTOCOLS_STR")) $options[CURLOPT_PROTOCOLS_STR] = "http,https";
    else $options[CURLOPT_PROTOCOLS] = CURLPROTO_HTTP | CURLPROTO_HTTPS;
    curl_setopt_array($ch, $options);
    $ok = curl_exec($ch);
    $errno = curl_errno($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    if ($ok === false || $errno !== 0) {
        error_log("AMC form relay failed before a response");
        throw new RuntimeException(AMC_FORM_SEND_ERROR);
    }
    amc_form_require_accepted($status, $body);
}

function amc_form_post_stream(string $endpoint, string $json): void
{
    $context = stream_context_create([
        "http" => [
            "method" => "POST",
            "header" => "Content-Type: application/json; charset=UTF-8\r\nAccept: application/json\r\nUser-Agent: AMC-Millwork-Forms\r\n",
            "content" => $json,
            "timeout" => 45,
            "follow_location" => 0,
            "ignore_errors" => true,
            "protocol_version" => 1.1,
        ],
        "ssl" => [
            "verify_peer" => true,
            "verify_peer_name" => true,
        ],
    ]);
    $body = @file_get_contents($endpoint, false, $context, 0, 65536);
    $status = 0;
    $headers = function_exists("http_get_last_response_headers")
        ? http_get_last_response_headers()
        : ($http_response_header ?? null);
    if (is_array($headers) && preg_match("/^HTTP\/\S+\s+(\d+)/", (string) ($headers[0] ?? ""), $match)) {
        $status = (int) $match[1];
    }
    if (!is_string($body) || $status === 0) {
        error_log("AMC form relay failed before a response");
        throw new RuntimeException(AMC_FORM_SEND_ERROR);
    }
    amc_form_require_accepted($status, $body);
}

function amc_form_require_accepted(int $status, string $body): void
{
    if (amc_form_relay_accepted($status, $body)) return;
    error_log("AMC form relay rejected the submission with HTTP " . $status);
    throw new RuntimeException(AMC_FORM_SEND_ERROR);
}
