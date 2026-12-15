# Summer Camp 2027 inquiry form

The website page is `/programs/summer-camp`. Its inquiry button uses the published
Google Form link in `content/summer-camp.json` (`inquiryFormUrl`). Until that link is
set, the button opens an email to `summer@primorisacademy.org`.

`Code.gs` creates the Google Form and installs an email reply when run in the
school Google account. It is independent of the admissions integration.

## Activate in the school Google account

1. Open [Apps Script](https://script.google.com/) in the account that should own
   the form and send the replies. Create a **new standalone project** and paste
   this directory's `Code.gs` into its script editor.
2. Run **setupSummerCamp** and authorize Forms, email, and trigger access. It
   creates and publishes the form, configures its confirmation message, and
   installs a form submission trigger. Rerunning under the same account reuses
   the saved form and trigger. Use one account for setup; triggers belong to the
   account that installs them.
3. Open the logged **Form editor** link. Review the questions and confirm responder
   access is **anyone with the link**, including people outside the school.
   Workspace policy may require changing responder access in the editor.
4. Open the logged responder URL in a signed-out window. Submit one controlled
   inquiry using an inbox you can check. Confirm that the response is saved, the
   confirmation appears, and exactly one email arrives. Script/API-generated
   responses do not exercise the installable submission trigger.
5. Paste the logged **Website inquiryFormUrl** into `content/summer-camp.json`, or
   CMS → Config → Summer Camp → Google Forms inquiry link. Use the responder
   `/viewform` URL, not the editor `/edit` URL. Rebuild/deploy the website to
   activate its form button.

The form asks for parent/guardian name and email, the child's grade in fall 2027,
and optional phone, child's first name, weeks of interest, and questions. It uses
an email question with validation rather than Google-account email collection.
It is an inquiry form, not registration. Responses remain in the form's Responses
tab; optionally link a Google Sheet or enable new-response notifications there.

Both the on-screen confirmation and email body are exactly:

> Thank you for your inquiry. We look forward to being in touch about Primoris Exploration Summer Day Camp.

Mail comes from the account that installs the trigger, with replies directed to
`summer@primorisacademy.org`. A display name does not change the sending address.
Google email quotas and delivery still apply. Check Apps Script's Executions and
trigger failure notices after setup. Failed email does not remove a saved inquiry.
There is no automatic retry: quota failures require a manual reply. A `sending`
Script Property indicates uncertain delivery; check Sent mail before sending again.
Successful responses have a `SUMMER_CAMP_REPLY_<response ID>` property set to `sent`
to prevent duplicate replies. Retain these markers for the camp season.

## Validation

Run `npm run test:summer-camp` for mocked setup, trigger, exact reply, duplicate,
validation, and delivery-failure checks. No real forms or email are created by tests.
Run `npm run build` for website validation. Google account permissions, public
responder access, and actual email delivery require the live test above.

References: [Form creation and settings](https://developers.google.com/apps-script/reference/forms/form),
[form submission triggers](https://developers.google.com/apps-script/reference/script/form-trigger-builder),
[MailApp](https://developers.google.com/apps-script/reference/mail/mail-app).
