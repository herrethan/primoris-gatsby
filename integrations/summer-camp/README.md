# Primoris Summer Exploration Program 2027 inquiry form

The website page is `/programs/summer-camp`. Its inquiry button uses the published
Google Form link in `content/summer-camp.json` (`inquiryFormUrl`). Keep this link
configured so visitors can submit inquiries.

To update the existing live form's wording, copy the latest `Code.gs` into the
same school Apps Script project and rerun **setupSummerCamp**. This reuses the
existing form and trigger, preserves responses, updates the title and confirmation,
and removes the contact details from the description. Saving the script also
updates the installed trigger's email wording; no web-app deployment is needed.

The updated setup also adds **How can we help?** (choose any):

- Request the registration form
- Help me schedule a call
- I have a question

It adds optional **Best times for a call** and keeps the existing optional
**Questions or anything you would like us to know** paragraph box. Existing
questions retain their IDs, and setup places the new fields before that questions
box. Families can ask questions without selecting a checkbox.

## Follow-up behavior

Each submission gets one email beginning with the thank-you message below, with
additional paragraphs only for the relevant requests:

- **Registration:** Until the registration link is available, acknowledge the
  request and say it will be emailed when available. When ready, add Script
  Property `REGISTRATION_FORM_URL` with the full HTTPS responder or PDF link.
  Future requests automatically receive that link. No setup rerun or website
  deployment is needed for this property change. Test that the link opens for
  families outside the school. A link is included in the email; the PDF is not
  attached. Earlier requests still need a separate manual follow-up from the
  saved form responses; adding the link does not send a backlog of emails.
- **Call:** Acknowledge the request and explain that the team will follow up by
  email to arrange a convenient time. Invite families to reply with a phone
  number or preferred times if they have not supplied them. Scheduling is manual;
  no booking link, calendar event, or appointment confirmation is generated.
- **Question:** Acknowledge a written question, even with no checkbox selection.
  If the family selects the question option but leaves the box blank, invite them
  to reply with their question.

Multiple selections combine into one reply. With no requests or question, the
email contains only the original thank-you message. Invalid configured links
fail before email delivery starts, rather than being sent to families.

In the school account's form, enable **Responses → More (⋮) → Get email
notifications for new responses**, so the team sees requests requiring manual
follow-up. Review the Responses tab for requested registration forms, calls, and
questions. Autoreplies do not contact staff separately or resolve these requests.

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
   CMS → Config → Summer Program → Google Forms inquiry link. Use the responder
   `/viewform` URL, not the editor `/edit` URL. Rebuild/deploy the website to
   activate its form button.

The form asks for parent/guardian name and email, the child's grade in fall 2027,
and optional phone, child's first name, weeks of interest, follow-up requests,
preferred call times, and questions. It uses
an email question with validation rather than Google-account email collection.
It is an inquiry form, not registration. Responses remain in the form's Responses
tab; optionally link a Google Sheet or enable new-response notifications there.

The on-screen confirmation and opening of every email are:

> Thank you for your inquiry. We look forward to being in touch about Primoris Summer Exploration Program.

Mail comes from the account that installs the trigger, with replies directed to
`summer@primorisacademy.org`. A display name does not change the sending address.
Google email quotas and delivery still apply. Check Apps Script's Executions and
trigger failure notices after setup. Failed email does not remove a saved inquiry.
There is no automatic retry: quota failures require a manual reply. A `sending`
Script Property indicates uncertain delivery; check Sent mail before sending again.
Successful responses have a `SUMMER_CAMP_REPLY_<response ID>` property set to `sent`
to prevent duplicate replies. Retain these markers for the program season.

## Validation

Run `npm run test:summer-camp` for mocked setup/migration, combined requests,
conditional registration delivery, manual call replies, free-text questions,
duplicate handling, validation, and delivery-failure checks. No real forms or
email are created by tests. After updating the live form, submit controlled tests
for registration without a link, call only, written question only, and combined
requests. Once the registration link is ready, test its delivery and confirm that
families who did not request it do not receive it.
Run `npm run build` for website validation. Google account permissions, public
responder access, and actual email delivery require the live test above.

References: [Form creation and settings](https://developers.google.com/apps-script/reference/forms/form),
[form submission triggers](https://developers.google.com/apps-script/reference/script/form-trigger-builder),
[MailApp](https://developers.google.com/apps-script/reference/mail/mail-app).
