<?php
/**
 * Copy this file to the Cloudways private directory, outside the web root:
 *
 *   /home/1428402.cloudwaysapps.com/kjamzpykft/private_html/amc-form-mail.php
 *
 * Do not put the real password in this repository or in public_html.
 * The form handler at public_html/forms/send.php reads this file.
 * Until the file exists (or the AMC_SMTP_USERNAME and AMC_SMTP_PASSWORD
 * environment variables are set), the forms refuse to send.
 *
 * Use the info@amcmillwork.com mailbox so mail is submitted through
 * Microsoft 365 and passes the domain SPF record. Authenticated SMTP
 * has to be enabled for that mailbox. If the mailbox uses MFA, use an
 * app password. At the end of December 2026 Microsoft turns SMTP AUTH
 * basic authentication off by default; an admin can turn it back on.
 */
return [
    "host" => "smtp.office365.com",
    "port" => 587,
    "encryption" => "starttls",
    "username" => "info@amcmillwork.com",
    "password" => "REPLACE_WITH_THE_MAILBOX_PASSWORD",
    "from" => "info@amcmillwork.com",
    "to" => "info@amcmillwork.com",
];
