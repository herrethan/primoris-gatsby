# Primoris Summer Exploration Program 2027 inquiries

The **existing live Google Form is the source of truth for its manual edits**.
This integration no longer creates a form, builds questions, changes choices,
reorders fields, or changes titles, descriptions, access, and publishing settings.
It sends the same thank-you email for every submission, regardless of selections.
Registration links and conditional call/question replies have been removed.

The website's existing form link is in `content/summer-program.json`. Updating Apps
Script does not require changing or deploying the website.

## Update the existing form's reply

1. Sign into the school account and open the **existing Apps Script project** used
   for this form. Replace its `Code.gs` with this directory's complete file and
   save. Keep existing Script Properties; they identify the form, email question,
   and previously sent replies. No new project or web-app deployment is needed.
2. Run **configureSummerCampReply** and authorize any requested access. The old
   **setupSummerCamp** entry point now calls the same question-preserving helper.
   It changes only the on-screen confirmation message and the reply configuration.
   Check the logged recipient-field title: it must be the parent/guardian's email.
3. The existing stored email-question ID continues to work if its title was
   manually changed. If that question was deleted/recreated, the helper can find
   a unique text question named **Parent/guardian email**. Otherwise it stops
   without changing questions. Run **inspectSummerCampForm**, find the parent
   email question, set its ID as Script Property `SUMMER_CAMP_EMAIL_ITEM_ID`, then
   rerun configuration. The inspector logs only question IDs/titles/types, not
   submitted responses. If the form already collects email addresses natively,
   the reply uses the collected respondent email instead. Email collection and
   sign-in settings are not changed by this script.
4. In Apps Script → Triggers, confirm the school account has one
   **sendSummerCampReply** trigger for this form's submission event. Unrelated
   triggers are preserved. Google exposes only the current account's triggers;
   don't install a second copy under another account.

The on-screen confirmation and email message are:

> Thank you for reaching out about Primoris Summer Exploration Program. We look forward to being in touch.

The email includes the school crest, admissions-style green accents, a white
message panel, and a sign-off from **Primoris Summer Exploration Program**. Its
footer includes Primoris Academy's address, website, and school motto. It uses the
same existing school-logo asset as the admissions integration. Email formatting
uses tables, inline styles, a 600px maximum width, and mobile padding. The plain-text
fallback contains the same message and signature. The form confirmation stays
plain text. No registration, call, or question-specific paragraphs are added.

To apply this visual update, replace and save the complete `Code.gs` in the
**existing** school Apps Script project. The installed form trigger uses the saved
code; no setup rerun, new trigger, Sheet change, or web-app deployment is needed
for the email styling. Submit one new controlled inquiry to check the email in a
real inbox; an old response already marked `sent` is not sent again.

Run `npm run preview:summer-camp` for a local HTML/plain-text preview in
`/private/tmp/primoris-summer-email-preview`. Previews use the checked-out logo
without sending mail. Production uses
`https://primorisacademy.org/img/admissions-email/primoris-logo.jpg`; its HTTP 200
image response was checked while implementing this update. Browser previews do
not verify actual Gmail/Outlook rendering, so review one delivered test email.

Emails use the subject **Thank you for your Summer Program inquiry**, the sender
name **Primoris Summer Exploration Program**, and reply-to
`summer@primorisacademy.org`. The actual sending address is the account that
installed the trigger. Existing manually edited form options can stay for staff
follow-up; they never change the automatic email. Old registration/request-related
Script Properties are ignored and can be left in place.

## Link Google Sheets response storage

Use either option once, from the school account:

- **In Apps Script:** Run **connectSummerCampSheet**. It reuses an already linked
  response spreadsheet, or creates and links **Primoris Summer Exploration
  Program 2027 — Inquiries**. Open the spreadsheet URL printed in the execution
  log. Repeat runs reuse the same spreadsheet, including after an interrupted
  link operation; an inaccessible saved spreadsheet produces an error instead of
  silently creating a replacement. It does not rename, erase, reformat, or share
  an existing spreadsheet.
- **In Google Forms:** Open the existing form → **Responses → More (⋮) → Select
  destination for responses → Create a new spreadsheet** (or select an existing
  one). Google documents this flow in its
  [response-storage guide](https://support.google.com/docs/answer/2917686?hl=en).

Google Forms maintains the response columns and saves submissions to the linked
Sheet. The thank-you script never appends rows, so email failures do not block
Google's response storage. Inspect the linked sheet after setup to verify existing
responses and a new test submission. If linked through Forms, verify the Sheet's
actual title rather than assuming it has the script's suggested name.

If an earlier copy stopped with **The form currently has no response destination**,
replace the script with this updated file and rerun **connectSummerCampSheet**.
The helper now handles that specific unlinked-form exception; permission, quota,
and other lookup failures still stop without creating a replacement spreadsheet.

Share the response Sheet with the school staff who will handle inquiries. Review
form and Sheet collaborator access separately. Turn on **Responses → More (⋮) →
Get email notifications for new responses** for the school account that monitors
inquiries. Calls and questions are handled manually.

## Final live check

Open the published form as a family would, including outside the school account,
and submit a controlled inquiry using an inbox you can check. Confirm:

1. The manually edited questions/choices and public responder access are correct.
2. The response appears in the form and linked Sheet.
3. The on-screen thank-you and exactly one email contain the standard message.
4. The school account receives its enabled new-response notification.

Repeat with different option selections to confirm that the reply stays identical.
Submitting a response through the Script/API does not exercise the installed
submission trigger. These live checks have not been performed by the local tests.

## Validation and recovery

Run `npm run test:summer-camp` for mocked checks of manual-edit preservation,
email-question binding, constant HTML/plain-text replies and signature, duplicate handling, quota/failure
behavior, and spreadsheet linking/reuse/recovery. Tests create no real Google
files and send no email. Website builds are unnecessary for script-only updates.

Google email quotas and delivery still apply. Check Apps Script's Executions and
trigger failure notices. There is no automatic retry: a quota failure leaves the
inquiry saved for manual follow-up. A `SUMMER_CAMP_REPLY_<response ID>` property of
`sending` means delivery is uncertain; inspect Sent mail before retrying. A `sent`
marker prevents duplicate replies. Keep these markers for the program season.

References: [Form settings and response destination](https://developers.google.com/apps-script/reference/forms/form),
[form submission triggers](https://developers.google.com/apps-script/reference/script/form-trigger-builder),
[MailApp](https://developers.google.com/apps-script/reference/mail/mail-app).
