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
 * Submissions are sent from the studio mailbox hello@johnluke.com through
 * Google Workspace SMTP and delivered to info@amcmillwork.com. The handler
 * sets Reply-To to the visitor's address. The From address has to be the
 * same mailbox as the SMTP username. The recipient has to stay on
 * @amcmillwork.com.
 *
 * Replace the password below with the hello@johnluke.com mailbox password.
 * If that Google account uses 2-step verification, use an app password.
 * Leave this file outside the web root.
 */
return [
    "host" => "smtp.gmail.com",
    "port" => 587,
    "encryption" => "starttls",
    "username" => "hello@johnluke.com",
    "password" => "REPLACE_WITH_THE_MAILBOX_PASSWORD",
    "from" => "hello@johnluke.com",
    "to" => "info@amcmillwork.com",
];
