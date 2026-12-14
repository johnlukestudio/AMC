<?php
/**
 * Copy this file to the Cloudways private directory, outside the web root:
 *
 *   /home/1428402.cloudwaysapps.com/kjamzpykft/private_html/amc-form-mail.php
 *
 * Do not put the real username or password in this repository or in public_html.
 * The form handler at public_html/forms/send.php reads this file.
 * Until this file exists with real credentials (or both AMC_SMTP_USERNAME and
 * AMC_SMTP_PASSWORD are set), the forms refuse to send.
 *
 * Cloudways Elastic Email SMTP, as shown for the add-on already on the account:
 *   host smtp.elasticemail.com
 *   port 2525
 *   authentication Plain
 *   protocol TLS
 *
 * Port 2525 is STARTTLS. The connection starts unencrypted, then upgrades
 * before AUTH. Cloudways labels that "TLS". It is not implicit TLS.
 * Implicit TLS is port 465 only; for that port set encryption to "ssl".
 * Leave encryption as "starttls" for port 2525. "tls" is accepted as the
 * same STARTTLS mode.
 *
 * username is the Elastic Email SMTP username. It is an email address on the
 * Elastic Email account. It does not have to match from. password is the
 * Elastic Email SMTP password.
 * from must be website@amcmillwork.com. hello@johnluke.com is still accepted
 * in an existing private file so mail keeps working, and the handler sends
 * as website@amcmillwork.com either way. Other addresses are refused.
 * Do not use noreply. to must be an address on @amcmillwork.com. Use
 * info@amcmillwork.com. Careers messages go only to that to address.
 *
 * Contact messages do not use to. They go To GReitz@amcmillwork.com and
 * CRobbins@amcmillwork.com only, with no Cc and no Bcc. Those addresses
 * are fixed in the form handler, so this to value and AMC_SMTP_TO cannot
 * add info@ back onto contact mail.
 * Reply-To on the staff message is the visitor. The visitor then gets a
 * separate confirmation from AMC Millwork <website@amcmillwork.com>, with
 * Reply-To info@amcmillwork.com and no copies.
 * The staff From header is "AMC Millwork website <website@amcmillwork.com>".
 *
 * The captcha key is derived from password. Do not add another secret.
 * Changing password also changes the captcha key.
 *
 * Environment variables, when both username and password are set, are used
 * instead of this file:
 *   AMC_SMTP_HOST, AMC_SMTP_PORT, AMC_SMTP_ENCRYPTION,
 *   AMC_SMTP_USERNAME, AMC_SMTP_PASSWORD, AMC_SMTP_FROM, AMC_SMTP_TO
 * Defaults: smtp.elasticemail.com, 2525, starttls,
 * website@amcmillwork.com, info@amcmillwork.com.
 */
return [
    "host" => "smtp.elasticemail.com",
    "port" => 2525,
    "encryption" => "starttls",
    "username" => "REPLACE_WITH_THE_ELASTIC_EMAIL_SMTP_USERNAME",
    "password" => "REPLACE_WITH_THE_ELASTIC_EMAIL_SMTP_PASSWORD",
    "from" => "website@amcmillwork.com",
    "to" => "info@amcmillwork.com",
];
