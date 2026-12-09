# AMC form relay

`public/forms/send.php` does not send mail itself. After the visitor checks pass, it POSTs JSON to:

`https://johnluke.com/api/amc-forms`

Checked on 9 December 2026, that URL returned HTTP 404. No request schema was published on `johnlukestudio/JOHNLUKE` (`main` or the open pull requests). The handler uses the contract below. The studio route should accept this body and send one email through the existing Resend client.

No mailbox password, API key, or other secret is stored in this repository or read by the handler. `AMC_FORM_ENDPOINT` is optional. It is honored only for `https://johnluke.com/...` or for `http://127.0.0.1`, `http://localhost`, or `http://[::1]` so a local stand-in can be used. Any other value is refused.

## Request

```http
POST /api/amc-forms HTTP/1.1
Host: johnluke.com
Content-Type: application/json; charset=UTF-8
Accept: application/json
User-Agent: AMC-Millwork-Forms
```

There is no `Authorization` header.

Contact:

```json
{
  "form": "contact",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "",
  "message": "We need new casework for a school.",
  "to": "info@amcmillwork.com",
  "from": "AMC Millwork website <hello@johnluke.com>",
  "replyTo": "jane@example.com",
  "subject": "Website message from Jane Smith",
  "text": "Website message\nName: Jane Smith\nEmail: jane@example.com\n\nWe need new casework for a school.",
  "notifyVisitor": false,
  "resume": null
}
```

Careers uses `"form": "careers"`, `"subject": "Careers application from Jane Smith"`, and a text body that starts with `Careers application`. A phone number is included in `text` only when the visitor entered one. `phone` is still present, as `""` when empty. A resume is required:

```json
{
  "resume": {
    "filename": "Jane-Smith.pdf",
    "contentType": "application/pdf",
    "content": "<standard base64, no line breaks>"
  }
}
```

`contentType` is one of:

- `application/pdf`
- `application/msword`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

The file is at most 10,485,760 bytes before encoding. Base64 expands that to about 14 MB, so the JSON body can be a little larger than 14 MB.

## What the studio route sends

Send one email, and only after Resend accepts it:

- To: `info@amcmillwork.com`
- From: `hello@johnluke.com` (the display name `AMC Millwork website` matches `from`)
- Reply-To: the visitor address in `replyTo`
- Subject: `subject`
- Body: `text`
- Attachment: `resume.content` when `resume` is not null, with `filename` and `contentType`

`notifyVisitor` is always `false`. Do not send a copy or an automatic reply to the visitor.

Pin the recipient and the sender in the studio route. A caller of the public URL should not be able to change who the message is sent to or who it is sent from. The AMC handler always sends the addresses above.

Map `resume` to the Resend attachment `{ filename, content, contentType }`. `content` is already base64.

## Response the AMC handler treats as success

HTTP 200–299 and a JSON object whose `ok` property is the boolean `true`:

```json
{ "ok": true }
```

Any other status, a non-JSON body, or `"ok": false` is a failure. The visitor then sees HTTP 502 and `We couldn't send that. Please try again, or email info@amcmillwork.com.` The studio response body is not shown to the visitor.

## Body size

A 10 MB resume is within the AMC form rules and within Resend's 40 MB attachment limit. It does not fit in the 4.5 MB request body Vercel allows for a serverless function. If this route runs on Vercel as a normal function, careers submissions near that limit will be rejected by the platform before Resend sees them. The route has to accept a JSON body of about 14 MB, or those applications will fail after this handler is deployed.
