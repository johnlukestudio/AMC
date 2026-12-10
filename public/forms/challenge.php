<?php
/**
 * ALTCHA challenge for the contact and careers forms.
 * The HMAC key is derived inside send.php from the SMTP password.
 */
declare(strict_types=1);

require __DIR__ . "/send.php";

if (PHP_SAPI !== "cli" && realpath((string) ($_SERVER["SCRIPT_FILENAME"] ?? "")) === __FILE__) {
    amc_altcha_http();
}
