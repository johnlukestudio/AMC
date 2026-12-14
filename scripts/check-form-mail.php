<?php
/**
 * Checks the AMC form mail rules without sending a message.
 *
 *   php scripts/check-form-mail.php
 *
 * Local checks cover the private-config rules, the message (including a
 * resume), and an SMTP dialogue where the username differs from From.
 * The last check opens smtp.elasticemail.com:2525, confirms STARTTLS and
 * AUTH PLAIN, then quits. It does not authenticate and does not send mail.
 */
declare(strict_types=1);

if (PHP_SAPI !== "cli") {
    fwrite(STDERR, "CLI only\n");
    exit(1);
}

require dirname(__DIR__) . "/public/forms/send.php";

if (($argv[1] ?? "") === "--serve") {
    amc_test_serve();
    exit(0);
}

const AMC_TEST_SETUP = "The form is not set up to send mail yet. Please email info@amcmillwork.com.";
const AMC_TEST_FAIL = "We couldn't send that. Please try again, or email info@amcmillwork.com.";

function amc_test_check(bool $ok, string $message): void
{
    if ($ok) return;
    fwrite(STDERR, "FAIL: $message\n");
    exit(1);
}

function amc_test_env(array $extra = []): array
{
    $base = getenv();
    if (!is_array($base)) $base = [];
    $env = [];
    foreach ($base as $key => $value) {
        if (!is_string($key) || !is_string($value)) continue;
        if (strncmp($key, "AMC_", 4) === 0) continue;
        $env[$key] = $value;
    }
    foreach ($extra as $key => $value) $env[$key] = (string) $value;
    return $env;
}

function amc_test_clear_smtp_env(): void
{
    foreach (["HOST", "PORT", "ENCRYPTION", "USERNAME", "PASSWORD", "FROM", "TO"] as $key) {
        putenv("AMC_SMTP_" . $key);
    }
}

function amc_test_ready_config(): array
{
    return [
        "host" => "smtp.elasticemail.com",
        "port" => "2525",
        "encryption" => "TLS",
        "username" => "owner@example.com",
        "password" => "not-a-real-password",
        "from" => "hello@johnluke.com",
        "to" => "info@amcmillwork.com",
    ];
}

function amc_test_commands(array $seen): string
{
    $safe = [];
    foreach ($seen as $line) {
        $safe[] = stripos((string) $line, "AUTH ") === 0 ? "AUTH [redacted]" : (string) $line;
    }
    return implode("\n", $safe);
}

function amc_test_serve(): void
{
    $mode = getenv("AMC_TEST_SMTP_MODE") ?: "auth";
    $transcript = getenv("AMC_TEST_TRANSCRIPT") ?: "";
    if ($transcript === "") exit(2);
    $errno = 0;
    $errstr = "";
    $server = stream_socket_server("tcp://127.0.0.1:0", $errno, $errstr);
    if (!$server) exit(2);
    echo stream_socket_get_name($server, false), "\n";
    fflush(STDOUT);
    $conn = stream_socket_accept($server, 10);
    $seen = [];
    $data = "";
    if ($conn) {
        stream_set_timeout($conn, 5);
        fwrite($conn, "220 localhost ESMTP\r\n");
        fflush($conn);
        while (($line = fgets($conn, 8192)) !== false) {
            $trim = rtrim($line, "\r\n");
            $seen[] = $trim;
            $upper = strtoupper($trim);
            if (strncmp($upper, "EHLO ", 5) === 0 || strncmp($upper, "HELO ", 5) === 0) {
                $reply = "250-localhost\r\n250-AUTH PLAIN LOGIN\r\n";
                if ($mode === "starttls") $reply .= "250-STARTTLS\r\n";
                fwrite($conn, $reply . "250 OK\r\n");
                fflush($conn);
                continue;
            }
            if (strncmp($upper, "STARTTLS", 8) === 0) {
                fwrite($conn, "454 TLS not available\r\n");
                fflush($conn);
                continue;
            }
            if (strncmp($upper, "AUTH PLAIN ", 11) === 0) {
                fwrite($conn, "235 Authentication succeeded\r\n");
                fflush($conn);
                continue;
            }
            if (strncmp($upper, "MAIL FROM:", 10) === 0) {
                fwrite($conn, "250 OK\r\n");
                fflush($conn);
                continue;
            }
            if (strncmp($upper, "RCPT TO:", 8) === 0) {
                fwrite($conn, "250 OK\r\n");
                fflush($conn);
                continue;
            }
            if ($upper === "DATA") {
                fwrite($conn, "354 End data with <CR><LF>.<CR><LF>\r\n");
                fflush($conn);
                while (($part = fgets($conn, 8192)) !== false) {
                    if (rtrim($part, "\r\n") === ".") break;
                    $data .= $part;
                }
                fwrite($conn, "250 OK\r\n");
                fflush($conn);
                continue;
            }
            if ($upper === "QUIT") {
                fwrite($conn, "221 Bye\r\n");
                fflush($conn);
                break;
            }
            fwrite($conn, "500 Command unrecognized\r\n");
            fflush($conn);
        }
        fclose($conn);
    }
    file_put_contents($transcript, json_encode(["seen" => $seen, "data" => $data]));
    fclose($server);
}

function amc_test_smtp(string $mode, callable $run): array
{
    $transcript = tempnam(sys_get_temp_dir(), "amc-smtp-");
    amc_test_check(is_string($transcript) && $transcript !== "", "temp transcript");
    $proc = proc_open(
        [PHP_BINARY, __FILE__, "--serve"],
        [1 => ["pipe", "w"], 2 => ["pipe", "w"]],
        $pipes,
        null,
        amc_test_env([
            "AMC_TEST_SMTP_MODE" => $mode,
            "AMC_TEST_TRANSCRIPT" => $transcript,
        ])
    );
    amc_test_check(is_resource($proc), "fake smtp process");
    stream_set_timeout($pipes[1], 5);
    $addr = fgets($pipes[1]);
    amc_test_check(is_string($addr) && strpos($addr, ":") !== false, "fake smtp address " . trim((string) $addr));
    $addr = trim($addr);
    try {
        $run($addr);
    } finally {
        fclose($pipes[1]);
        fclose($pipes[2]);
        proc_close($proc);
    }
    $decoded = json_decode((string) file_get_contents($transcript), true);
    unlink($transcript);
    amc_test_check(is_array($decoded), "smtp transcript");
    return $decoded;
}

function amc_test_http(array $smtpEnv, array $fields, string $forwarded): array
{
    $errno = 0;
    $errstr = "";
    $probe = stream_socket_server("tcp://127.0.0.1:0", $errno, $errstr);
    amc_test_check($probe !== false, "free port");
    $name = stream_socket_get_name($probe, false);
    fclose($probe);
    $port = (int) substr((string) strrchr((string) $name, ":"), 1);
    $log = tempnam(sys_get_temp_dir(), "amc-http-");
    $proc = proc_open(
        [PHP_BINARY, "-S", "127.0.0.1:" . $port, "-t", "public"],
        [1 => ["file", (string) $log, "a"], 2 => ["file", (string) $log, "a"]],
        $pipes,
        dirname(__DIR__),
        amc_test_env($smtpEnv)
    );
    amc_test_check(is_resource($proc), "php server");
    $ready = false;
    for ($i = 0; $i < 50; $i++) {
        $fp = @fsockopen("127.0.0.1", $port, $errno, $errstr, 0.2);
        if ($fp) {
            fclose($fp);
            $ready = true;
            break;
        }
        usleep(100000);
    }
    amc_test_check($ready, "php server did not listen\n" . (string) file_get_contents((string) $log));
    $context = stream_context_create([
        "http" => [
            "method" => "POST",
            "header" => "Origin: https://amcmillwork.com\r\nContent-Type: application/x-www-form-urlencoded\r\nX-Forwarded-For: $forwarded\r\n",
            "content" => http_build_query($fields),
            "ignore_errors" => true,
            "timeout" => 30,
        ],
    ]);
    $body = file_get_contents("http://127.0.0.1:" . $port . "/forms/send.php", false, $context);
    $status = 0;
    foreach ($http_response_header ?? [] as $header) {
        if (preg_match("/^HTTP\\/\\S+\\s+(\\d+)/", $header, $match)) $status = (int) $match[1];
    }
    proc_terminate($proc);
    proc_close($proc);
    unlink((string) $log);
    $decoded = json_decode((string) $body, true);
    return ["status" => $status, "body" => is_array($decoded) ? $decoded : ["raw" => $body]];
}

$examplePath = dirname(__DIR__) . "/deploy/amc-form-mail.example.php";
$exampleSource = (string) file_get_contents($examplePath);
amc_test_check(
    strpos($exampleSource, "/home/1428402.cloudwaysapps.com/kjamzpykft/private_html/amc-form-mail.php") !== false,
    "example documents the private config path"
);
$example = include $examplePath;
amc_test_check(is_array($example), "example returns an array");
amc_test_check($example["host"] === "smtp.elasticemail.com", "example host");
amc_test_check($example["port"] === 2525, "example port");
amc_test_check($example["encryption"] === "starttls", "example encryption");
amc_test_check($example["from"] === "website@amcmillwork.com", "example from");
amc_test_check($example["to"] === "info@amcmillwork.com", "example to");
amc_test_check($example["username"] !== $example["from"], "example username is not the From address");
amc_test_check(amc_form_config_accept($example) === null, "example placeholders must not send");
$filled = $example;
$filled["username"] = "owner@example.com";
$filled["password"] = "not-a-real-password";
$filledAccepted = amc_form_config_accept($filled);
amc_test_check(
    is_array($filledAccepted)
        && $filledAccepted["host"] === "smtp.elasticemail.com"
        && $filledAccepted["port"] === 2525
        && $filledAccepted["encryption"] === "starttls"
        && $filledAccepted["username"] === "owner@example.com"
        && $filledAccepted["from"] === "website@amcmillwork.com"
        && $filledAccepted["to"] === "info@amcmillwork.com"
        && $filledAccepted["username"] !== $filledAccepted["from"],
    "the example file is sendable once the username and password are filled in"
);

$accepted = amc_form_config_accept(amc_test_ready_config());
amc_test_check(is_array($accepted), "elastic config with a different username is accepted");
amc_test_check($accepted["username"] === "owner@example.com", "username kept");
amc_test_check($accepted["from"] === "website@amcmillwork.com", "legacy hello@ is sent as website@amcmillwork.com");
amc_test_check($accepted["to"] === "info@amcmillwork.com", "to pinned");
amc_test_check($accepted["username"] !== $accepted["from"], "username differs from from");
amc_test_check($accepted["encryption"] === "starttls", "Cloudways TLS means STARTTLS");
amc_test_check($accepted["port"] === 2525, "port 2525");
amc_test_check($accepted["host"] === "smtp.elasticemail.com", "elastic host");

$same = amc_form_config_accept([
    "username" => "hello@johnluke.com",
    "password" => "not-a-real-password",
    "from" => "hello@johnluke.com",
]);
amc_test_check(is_array($same) && $same["host"] === "smtp.elasticemail.com" && $same["to"] === "info@amcmillwork.com" && $same["from"] === "website@amcmillwork.com", "defaults when host, port, and to are omitted");
$websiteFrom = amc_form_config_accept(array_merge(amc_test_ready_config(), ["from" => "website@amcmillwork.com"]));
amc_test_check(is_array($websiteFrom) && $websiteFrom["from"] === "website@amcmillwork.com", "website@amcmillwork.com is an allowlisted sender");

$rejected = [
    "from on amcmillwork.com" => ["from" => "info@amcmillwork.com"],
    "other amcmillwork from" => ["from" => "sales@amcmillwork.com"],
    "to on johnluke.com" => ["to" => "hello@johnluke.com"],
    "noreply sender" => ["from" => "noreply@johnluke.com"],
    "no-reply sender" => ["from" => "no-reply@johnluke.com"],
    "cleartext encryption" => ["encryption" => "none"],
    "placeholder password" => ["password" => "REPLACE_WITH_THE_ELASTIC_EMAIL_SMTP_PASSWORD"],
    "old placeholder password" => ["password" => "REPLACE_WITH_THE_MAILBOX_PASSWORD"],
    "placeholder username" => ["username" => "REPLACE_WITH_THE_ELASTIC_EMAIL_SMTP_USERNAME"],
    "missing password" => ["password" => ""],
    "foreign from" => ["from" => "hello@example.com"],
    "foreign to" => ["to" => "info@example.com"],
];
foreach ($rejected as $label => $overrides) {
    $config = array_merge(amc_test_ready_config(), $overrides);
    amc_test_check(amc_form_config_accept($config) === null, $label . " should be refused");
}

amc_test_clear_smtp_env();
putenv("AMC_SMTP_USERNAME=owner@example.com");
putenv("AMC_SMTP_PASSWORD=not-a-real-password");
$fromEnv = amc_form_config();
amc_test_check(is_array($fromEnv), "env credentials are accepted");
amc_test_check($fromEnv["from"] === "website@amcmillwork.com", "env from defaults to website@amcmillwork.com, not the username");
amc_test_check($fromEnv["to"] === "info@amcmillwork.com", "env to defaults to info@amcmillwork.com");
amc_test_check($fromEnv["username"] === "owner@example.com", "env username is kept");
amc_test_check($fromEnv["encryption"] === "starttls", "env encryption defaults to starttls");
amc_test_check($fromEnv["port"] === 2525, "env port defaults to 2525");
amc_test_clear_smtp_env();
amc_test_check(amc_form_config() === null, "without env or a private file the handler is not configured");

$mailConfig = $accepted;
$contact = amc_mail_message(
    $mailConfig,
    "Website message from Jane Smith",
    "Website message\nName: Jane Smith\nEmail: jane@example.com\n\n.Please call.",
    "jane@example.com",
    null
);
amc_test_check(strpos($contact, "From: AMC Millwork website <website@amcmillwork.com>") !== false, "From display name");
amc_test_check(strpos($contact, "To: <info@amcmillwork.com>") !== false, "default To is the configured recipient");
amc_test_check(strpos($contact, "Reply-To: <jane@example.com>") !== false, "Reply-To is the visitor");
amc_test_check(strpos($contact, "owner@example.com") === false, "SMTP username is not in the message");
amc_test_check(strpos($contact, "Content-Type: text/plain; charset=UTF-8") !== false, "plain contact part");
amc_test_check(strpos($contact, "Content-Type: text/html; charset=UTF-8") !== false, "html contact part");
amc_test_check(strpos($contact, "multipart/alternative") !== false, "contact is multipart alternative");
amc_test_check(strpos($contact, "\r\n..Please call.") !== false, "SMTP dot stuffing");
amc_test_check(substr_count($contact, "\r\nTo:") === 1, "one To header");
amc_test_check(strpos($contact, "Cc:") === false, "a message with no copies has no Cc");

$contactTo = amc_form_contact_recipients();
amc_test_check(
    $contactTo === ["GReitz@amcmillwork.com", "CRobbins@amcmillwork.com"],
    "contact recipients are exactly GReitz and CRobbins"
);
$contactStaff = amc_mail_message(
    $mailConfig,
    "Website message from Jane Smith",
    "Website message\nName: Jane Smith\nEmail: jane@example.com\n\nHello.",
    "jane@example.com",
    null,
    [],
    null,
    "AMC Millwork website",
    null,
    $contactTo
);
amc_test_check(
    strpos($contactStaff, "To: <GReitz@amcmillwork.com>, <CRobbins@amcmillwork.com>") !== false,
    "contact To is GReitz and CRobbins"
);
amc_test_check(strpos($contactStaff, "info@amcmillwork.com") === false, "contact mail does not include info@");
amc_test_check(strpos($contactStaff, "jl@johnluke.com") === false, "contact mail does not include jl@johnluke.com");
amc_test_check(strpos($contactStaff, "Cc:") === false && strpos($contactStaff, "Bcc:") === false, "contact mail has no Cc or Bcc");
amc_test_check(substr_count($contactStaff, "\r\nTo:") === 1, "contact still has one To header");
amc_test_check(strpos($contactStaff, "From: AMC Millwork website <website@amcmillwork.com>") !== false, "contact From is website@amcmillwork.com");
amc_test_check(strpos($contactStaff, "Reply-To: <jane@example.com>") !== false, "contact Reply-To is the visitor");

$otherTo = $mailConfig;
$otherTo["to"] = "sales@amcmillwork.com";
$contactIgnoresConfig = amc_mail_message(
    $otherTo,
    "Website message from Jane Smith",
    "Hello.",
    "jane@example.com",
    null,
    [],
    null,
    "AMC Millwork website",
    null,
    amc_form_contact_recipients()
);
amc_test_check(strpos($contactIgnoresConfig, "sales@amcmillwork.com") === false, "contact To ignores a configured to address");
amc_test_check(strpos($contactIgnoresConfig, "info@amcmillwork.com") === false, "contact To ignores info@ when config to changes");
amc_test_check(
    strpos($contactIgnoresConfig, "To: <GReitz@amcmillwork.com>, <CRobbins@amcmillwork.com>") !== false,
    "contact To stays the two explicit recipients"
);
$careersFollows = amc_mail_message(
    $otherTo,
    "Careers application from Jane Smith",
    "I build casework.",
    "jane@example.com",
    null
);
amc_test_check(strpos($careersFollows, "To: <sales@amcmillwork.com>") !== false, "careers still uses the configured to address");
amc_test_check(strpos($careersFollows, "GReitz@") === false && strpos($careersFollows, "CRobbins@") === false && strpos($careersFollows, "Cc:") === false && strpos($careersFollows, "Bcc:") === false, "careers does not pick up the contact recipients");

$resumeBytes = "%PDF-1.4\nresume\n";
$careers = amc_mail_message(
    $mailConfig,
    "Careers application from Jane Smith",
    "Careers application\nName: Jane Smith\nEmail: jane@example.com\nPhone: 555-0100\n\nI build casework.",
    "jane@example.com",
    ["filename" => "Jane-Smith-resume.pdf", "type" => "application/pdf", "binary" => $resumeBytes]
);
amc_test_check(strpos($careers, "Content-Disposition: attachment; filename=\"Jane-Smith-resume.pdf\"") !== false, "resume attachment");
amc_test_check(substr_count($careers, "Content-Disposition: attachment;") === 1, "one attachment");
amc_test_check(strpos($careers, chunk_split(base64_encode($resumeBytes), 76, "\r\n")) !== false, "resume bytes");
amc_test_check(strpos($careers, "Phone: 555-0100") !== false, "careers phone stays in the body");
amc_test_check(strpos($careers, "multipart/mixed") !== false, "careers resume stays multipart mixed");
amc_test_check(strpos($careers, "multipart/alternative") !== false, "careers body is multipart alternative");
amc_test_check(strpos($careers, "To: <info@amcmillwork.com>") !== false, "careers To stays info@");
amc_test_check(strpos($careers, "Cc:") === false && strpos($careers, "Bcc:") === false, "careers has no Cc or Bcc");
amc_test_check(strpos($careers, "GReitz@") === false && strpos($careers, "CRobbins@") === false && strpos($careers, "jl@johnluke.com") === false, "careers does not use the contact recipients");

$sampleNow = new DateTimeImmutable("2026-12-10 16:30:00", new DateTimeZone("UTC"));
$contactNotice = amc_mail_notice("contact", "Jane <Smith>", "jane@example.com", "", "Hello <script>\nthere", null, $sampleNow);
amc_test_check($contactNotice["subject"] === "New website inquiry from Jane <Smith>", "contact subject");
amc_test_check(strpos($contactNotice["html"], "<script>") === false, "contact html escapes a script tag");
amc_test_check(strpos($contactNotice["html"], "&lt;script&gt;") !== false, "contact html shows the escaped script");
amc_test_check(strpos($contactNotice["html"], "Jane &lt;Smith&gt;") !== false, "contact html escapes the name");
amc_test_check(strpos($contactNotice["html"], "https://amcmillwork.com/email/amc-logo.png") !== false, "contact html uses the logo");
amc_test_check(strpos($contactNotice["html"], "letter-spacing:0.08em") !== false, "contact label is tracked");
amc_test_check(strpos($contactNotice["html"], "GReitz@") === false && strpos($contactNotice["text"], "jl@johnluke.com") === false, "contact notice has no internal copies");
amc_test_check(strpos($contactNotice["html"], "December 10, 2026 at 11:30 a.m. ET") !== false, "contact stamp is America/New_York");
amc_test_check(strpos($contactNotice["text"], "Hello <script>") !== false, "contact plain text keeps the message");

$jobNotice = amc_mail_notice("careers", "Jane Smith", "jane@example.com", "(610) 555-0199", "I build casework.", ["filename" => "Jane-Smith-resume.pdf", "type" => "application/pdf", "binary" => "x"], $sampleNow);
amc_test_check($jobNotice["subject"] === "New job application from Jane Smith", "careers subject");
amc_test_check(strpos($jobNotice["html"], "tel:+16105550199") !== false, "careers phone is a tel link");
amc_test_check(strpos($jobNotice["html"], "Jane-Smith-resume.pdf") !== false, "careers html names the resume");
amc_test_check(strpos($jobNotice["html"], "GReitz@") === false && strpos($jobNotice["text"], "jl@johnluke.com") === false, "careers notice has no internal copies");
amc_test_check(strpos($jobNotice["html"], "Company") === false && strpos($jobNotice["text"], "Project type") === false, "careers notice does not invent fields");

$contactReply = amc_mail_confirmation("contact", "Jane Smith", "We need <b>casework</b>.", null, $sampleNow);
amc_test_check($contactReply["subject"] === "Thanks for contacting American Millwork & Cabinetry", "contact confirmation subject");
amc_test_check(strpos($contactReply["html"], "Hi Jane,") !== false, "contact confirmation greeting");
amc_test_check(strpos($contactReply["html"], "&lt;b&gt;") !== false && strpos($contactReply["html"], "<b>") === false, "contact confirmation escapes the recap");
amc_test_check(strpos($contactReply["html"], "tel:+16109650040") !== false, "contact confirmation phone link");
amc_test_check(strpos($contactReply["html"], "GReitz@") === false && strpos($contactReply["text"], "jl@johnluke.com") === false, "contact confirmation has no internal copies");
amc_test_check(strpos($contactReply["text"], "Thanks for reaching out. We received your message and someone from our team will get back to you shortly.") !== false, "contact confirmation plain text");

$jobReply = amc_mail_confirmation("careers", "Jane Smith", "I build casework.", ["filename" => "Jane-Smith-resume.pdf", "type" => "application/pdf", "binary" => "x"], $sampleNow);
amc_test_check($jobReply["subject"] === "We received your application", "careers confirmation subject");
amc_test_check(strpos($jobReply["text"], "Thanks for your interest in joining American Millwork & Cabinetry. We received your application and will be in touch if there is a fit.") !== false, "careers confirmation plain text");
amc_test_check(strpos($jobReply["html"], "GReitz@") === false && strpos($jobReply["text"], "jl@johnluke.com") === false, "careers confirmation has no internal copies");

$replyMessage = amc_mail_message(
    $mailConfig,
    $contactReply["subject"],
    $contactReply["text"],
    "info@amcmillwork.com",
    null,
    [],
    $contactReply["html"],
    "AMC Millwork",
    "jane@example.com"
);
amc_test_check(strpos($replyMessage, "From: AMC Millwork <website@amcmillwork.com>") !== false, "confirmation From");
amc_test_check(strpos($replyMessage, "AMC Millwork website") === false, "confirmation display name is not the staff name");
amc_test_check(strpos($replyMessage, "To: <jane@example.com>") !== false, "confirmation goes to the visitor");
amc_test_check(substr_count($replyMessage, "\r\nTo:") === 1, "confirmation has one To");
amc_test_check(strpos($replyMessage, "Reply-To: <info@amcmillwork.com>") !== false, "confirmation Reply-To is info@");
amc_test_check(strpos($replyMessage, "Cc:") === false && strpos($replyMessage, "Bcc:") === false, "confirmation has no Cc or Bcc");
amc_test_check(strpos($replyMessage, "Content-Type: text/plain; charset=UTF-8") !== false, "confirmation plain part");

$confirmationFailed = false;
$confirmationThrew = false;
try {
    $confirmationFailed = amc_form_send_confirmation([
        "host" => "127.0.0.1",
        "port" => 1,
        "encryption" => "ssl",
        "username" => "owner@example.com",
        "password" => "not-a-real-password",
        "from" => "website@amcmillwork.com",
        "to" => "info@amcmillwork.com",
    ], "contact", "Jane Smith", "jane@example.com", "Hello", null, $sampleNow) === false;
} catch (Throwable $error) {
    $confirmationThrew = true;
}
amc_test_check($confirmationFailed && !$confirmationThrew, "a failed confirmation does not fail the submission");

$badReply = false;
try {
    amc_mail_message($mailConfig, "Website message", "Hello", "not-an-email\r\nBcc: x", null);
} catch (RuntimeException $error) {
    $badReply = $error->getMessage() === AMC_TEST_FAIL;
}
amc_test_check($badReply, "a bad Reply-To is refused");

$dialogue = amc_test_smtp("auth", function (string $addr) use ($mailConfig, $careers): void {
    $errno = 0;
    $errstr = "";
    $socket = stream_socket_client("tcp://" . $addr, $errno, $errstr, 5);
    amc_test_check($socket !== false, "connect to fake smtp");
    stream_set_timeout($socket, 5);
    $config = $mailConfig;
    $config["encryption"] = "ssl";
    try {
        amc_smtp_deliver($socket, $config, $careers);
    } finally {
        fclose($socket);
    }
});
$seen = $dialogue["seen"] ?? [];
$auth = "";
$mailFrom = [];
$rcpt = [];
foreach ($seen as $line) {
    if (stripos($line, "AUTH PLAIN ") === 0) $auth = substr($line, 11);
    if (stripos($line, "MAIL FROM:") === 0) $mailFrom[] = $line;
    if (stripos($line, "RCPT TO:") === 0) $rcpt[] = $line;
}
amc_test_check(base64_decode($auth, true) === "\0owner@example.com\0not-a-real-password", "AUTH PLAIN carries the SMTP username, not From\n" . amc_test_commands($seen));
amc_test_check($mailFrom === ["MAIL FROM:<website@amcmillwork.com>"], "envelope from is website@amcmillwork.com\n" . amc_test_commands($seen));
amc_test_check($rcpt === ["RCPT TO:<info@amcmillwork.com>"], "one recipient, info@amcmillwork.com\n" . amc_test_commands($seen));
$data = (string) ($dialogue["data"] ?? "");
amc_test_check(strpos($data, "From: AMC Millwork website <website@amcmillwork.com>") !== false, "delivered From header");
amc_test_check(strpos($data, "Reply-To: <jane@example.com>") !== false, "delivered Reply-To");
amc_test_check(strpos($data, "filename=\"Jane-Smith-resume.pdf\"") !== false, "delivered resume");
amc_test_check(strpos($data, "jane@example.com>") !== false && substr_count($data, "RCPT TO:") === 0, "visitor is not a second recipient");

$contactDialogue = amc_test_smtp("auth", function (string $addr): void {
    $colon = strrpos($addr, ":");
    amc_test_check($colon !== false, "contact smtp address");
    amc_smtp_send(
        [
            "host" => substr($addr, 0, $colon),
            "port" => (int) substr($addr, $colon + 1),
            "encryption" => "plain",
            "username" => "owner@example.com",
            "password" => "not-a-real-password",
            "from" => "website@amcmillwork.com",
            "to" => "info@amcmillwork.com",
        ],
        "Website message from Jane Smith",
        "Hello from the site.",
        "jane@example.com",
        null,
        [],
        null,
        "AMC Millwork website",
        null,
        amc_form_contact_recipients()
    );
});
$contactRcpt = [];
foreach ($contactDialogue["seen"] ?? [] as $line) {
    if (stripos($line, "RCPT TO:") === 0) $contactRcpt[] = $line;
}
amc_test_check($contactRcpt === [
    "RCPT TO:<GReitz@amcmillwork.com>",
    "RCPT TO:<CRobbins@amcmillwork.com>",
], "contact envelope is exactly GReitz and CRobbins\n" . amc_test_commands($contactDialogue["seen"] ?? []));
$contactData = (string) ($contactDialogue["data"] ?? "");
amc_test_check(strpos($contactData, "To: <GReitz@amcmillwork.com>, <CRobbins@amcmillwork.com>") !== false, "delivered contact To header");
amc_test_check(strpos($contactData, "Cc:") === false && strpos($contactData, "Bcc:") === false, "delivered contact has no Cc or Bcc");
amc_test_check(strpos($contactData, "info@amcmillwork.com") === false, "delivered contact does not include info@");
amc_test_check(strpos($contactData, "jl@johnluke.com") === false, "delivered contact does not include jl@johnluke.com");
amc_test_check(strpos($contactData, "Reply-To: <jane@example.com>") !== false, "contact Reply-To stays the visitor");
amc_test_check(substr_count($contactData, "RCPT TO:") === 0, "visitor is not an envelope recipient on contact");

$careersSend = amc_test_smtp("auth", function (string $addr): void {
    $colon = strrpos($addr, ":");
    amc_test_check($colon !== false, "careers smtp address");
    amc_smtp_send(
        [
            "host" => substr($addr, 0, $colon),
            "port" => (int) substr($addr, $colon + 1),
            "encryption" => "plain",
            "username" => "owner@example.com",
            "password" => "not-a-real-password",
            "from" => "website@amcmillwork.com",
            "to" => "info@amcmillwork.com",
        ],
        "Careers application from Jane Smith",
        "I build casework.",
        "jane@example.com",
        null
    );
});
$careersRcpt = [];
foreach ($careersSend["seen"] ?? [] as $line) {
    if (stripos($line, "RCPT TO:") === 0) $careersRcpt[] = $line;
}
amc_test_check($careersRcpt === ["RCPT TO:<info@amcmillwork.com>"], "careers send envelope is still only info@\n" . amc_test_commands($careersSend["seen"] ?? []));
$careersSent = (string) ($careersSend["data"] ?? "");
amc_test_check(strpos($careersSent, "To: <info@amcmillwork.com>") !== false, "careers send To stays info@");
amc_test_check(strpos($careersSent, "GReitz@") === false && strpos($careersSent, "CRobbins@") === false && strpos($careersSent, "jl@johnluke.com") === false, "careers send does not include contact recipients");
amc_test_check(strpos($careersSent, "Cc:") === false && strpos($careersSent, "Bcc:") === false, "careers send has no Cc or Bcc");

$blocked = amc_test_smtp("plain", function (string $addr) use ($mailConfig): void {
    $errno = 0;
    $errstr = "";
    $socket = stream_socket_client("tcp://" . $addr, $errno, $errstr, 5);
    amc_test_check($socket !== false, "connect for missing STARTTLS");
    stream_set_timeout($socket, 5);
    $threw = false;
    try {
        amc_smtp_prepare($socket, $mailConfig);
    } catch (RuntimeException $error) {
        $threw = $error->getMessage() === AMC_TEST_FAIL;
    } finally {
        fclose($socket);
    }
    amc_test_check($threw, "missing STARTTLS is a send failure, not a cleartext login");
});
$leaked = false;
foreach ($blocked["seen"] ?? [] as $line) {
    if (stripos($line, "AUTH ") === 0) $leaked = true;
}
amc_test_check(!$leaked, "password was not sent when STARTTLS was missing\n" . amc_test_commands($blocked["seen"] ?? []));

$key = amc_altcha_key("not-a-real-password");
$issued = amc_altcha_challenge($key, time() + 600, 30);
$issuedJson = (string) json_encode($issued);
amc_test_check(strpos($issuedJson, "not-a-real-password") === false, "challenge does not contain the password");
amc_test_check(strpos($issuedJson, $key) === false, "challenge does not contain the derived key");
amc_test_check(amc_altcha_check("", $key) === "missing", "missing captcha");
amc_test_check(amc_altcha_check("%%%", $key) === "invalid", "garbage captcha");
$expired = amc_altcha_challenge($key, time() - 5, 20);
$expiredPayload = "";
for ($n = 1; $n <= 20; $n++) {
    if (hash("sha256", $expired["salt"] . $n) === $expired["challenge"]) {
        $expiredPayload = base64_encode((string) json_encode([
            "algorithm" => "SHA-256",
            "challenge" => $expired["challenge"],
            "number" => $n,
            "salt" => $expired["salt"],
            "signature" => $expired["signature"],
        ]));
        break;
    }
}
amc_test_check($expiredPayload !== "" && amc_altcha_check($expiredPayload, $key) === "expired", "expired captcha");
$fresh = amc_altcha_challenge($key, time() + 600, 20);
$freshPayload = "";
for ($n = 1; $n <= 20; $n++) {
    if (hash("sha256", $fresh["salt"] . $n) === $fresh["challenge"]) {
        $freshPayload = base64_encode((string) json_encode([
            "algorithm" => "SHA-256",
            "challenge" => $fresh["challenge"],
            "number" => $n,
            "salt" => $fresh["salt"],
            "signature" => $fresh["signature"],
        ]));
        break;
    }
}
amc_test_check($freshPayload !== "" && amc_altcha_check($freshPayload, $key) === "", "fresh captcha");
amc_test_check(amc_altcha_check($freshPayload, $key) === "replay", "replayed captcha");
$tampered = json_decode((string) base64_decode($freshPayload), true);
$tampered["signature"] = str_repeat("ab", 32);
amc_test_check(amc_altcha_check(base64_encode((string) json_encode($tampered)), $key) === "invalid", "bad signature");

function amc_test_solved_captcha(): string
{
    $solvedKey = amc_altcha_key("not-a-real-password");
    $challenge = amc_altcha_challenge($solvedKey, time() + 600, 40);
    for ($n = 1; $n <= 40; $n++) {
        if (hash("sha256", $challenge["salt"] . $n) !== $challenge["challenge"]) continue;
        return base64_encode((string) json_encode([
            "algorithm" => "SHA-256",
            "challenge" => $challenge["challenge"],
            "number" => $n,
            "salt" => $challenge["salt"],
            "signature" => $challenge["signature"],
        ]));
    }
    amc_test_check(false, "test challenge did not solve");
    return "";
}

$fields = [
    "form" => "contact",
    "name" => "Jane Smith",
    "email" => "jane@example.com",
    "message" => "We need new casework.",
    "started" => (string) (time() - 30),
    "website" => "",
];
$unconfigured = amc_test_http([], $fields, "203.0.113.10");
amc_test_check($unconfigured["status"] === 503, "unconfigured status " . $unconfigured["status"]);
amc_test_check(($unconfigured["body"]["error"] ?? "") === AMC_TEST_SETUP, "unconfigured error text");

$noCaptcha = amc_test_http([
    "AMC_SMTP_HOST" => "127.0.0.1",
    "AMC_SMTP_PORT" => "1",
    "AMC_SMTP_ENCRYPTION" => "starttls",
    "AMC_SMTP_USERNAME" => "owner@example.com",
    "AMC_SMTP_PASSWORD" => "not-a-real-password",
    "AMC_SMTP_FROM" => "hello@johnluke.com",
    "AMC_SMTP_TO" => "info@amcmillwork.com",
], $fields, "203.0.113.12");
amc_test_check($noCaptcha["status"] === 400, "missing captcha status " . $noCaptcha["status"]);
amc_test_check(($noCaptcha["body"]["error"] ?? "") === AMC_FORM_CAPTCHA, "missing captcha message");

$fields["altcha"] = amc_test_solved_captcha();
$configured = amc_test_http([
    "AMC_SMTP_HOST" => "127.0.0.1",
    "AMC_SMTP_PORT" => "1",
    "AMC_SMTP_ENCRYPTION" => "starttls",
    "AMC_SMTP_USERNAME" => "owner@example.com",
    "AMC_SMTP_PASSWORD" => "not-a-real-password",
    "AMC_SMTP_FROM" => "hello@johnluke.com",
    "AMC_SMTP_TO" => "info@amcmillwork.com",
], $fields, "203.0.113.11");
amc_test_check($configured["status"] === 502, "configured send failure status " . $configured["status"]);
amc_test_check(($configured["body"]["error"] ?? "") === AMC_TEST_FAIL, "configured failure uses the send fallback");
amc_test_check(strpos((string) json_encode($configured["body"]), "not set up") === false, "configured failure must not say the form is not set up");

$implicitFailed = false;
try {
    $socket = amc_smtp_connect([
        "host" => "smtp.elasticemail.com",
        "port" => 2525,
        "encryption" => "ssl",
    ]);
    fclose($socket);
} catch (RuntimeException $error) {
    $implicitFailed = $error->getMessage() === AMC_TEST_FAIL;
}
amc_test_check($implicitFailed, "port 2525 is not implicit TLS");

$probeConfig = $accepted;
$probeConfig["encryption"] = "starttls";
$socket = amc_smtp_connect($probeConfig);
try {
    $ehlo = amc_smtp_prepare($socket, $probeConfig);
    $meta = stream_get_meta_data($socket);
    $protocol = (string) ($meta["crypto"]["protocol"] ?? "");
    amc_test_check($protocol === "TLSv1.2" || $protocol === "TLSv1.3", "negotiated TLS, got " . $protocol);
    amc_test_check(preg_match("/^250[ -]AUTH(?:=| )[^\\r\\n]*\\bPLAIN\\b/mi", $ehlo) === 1, "AUTH PLAIN after STARTTLS\n" . $ehlo);
    amc_smtp_command($socket, "QUIT", [221]);
} finally {
    fclose($socket);
}

echo "form mail checks passed\n";
echo "Elastic Email port 2525 is STARTTLS (Cloudways TLS), AUTH PLAIN, From website@amcmillwork.com. Careers To info@amcmillwork.com. Contact To GReitz@amcmillwork.com and CRobbins@amcmillwork.com.\n";
echo "No message was authenticated or sent.\n";
