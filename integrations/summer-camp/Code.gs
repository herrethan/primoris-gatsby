// Keep this in the existing school-owned Apps Script project.
// The live Google Form is the source of truth for its manually edited questions.
const SUMMER_CAMP_EXISTING_FORM_ID = '1SkTfNsoPGKbelw12GFhHSErnz7DQ-gjsHx9g8FHf7TU';
const SUMMER_CAMP_REPLY = 'Thank you for reaching out about Primoris Summer Exploration Program. We look forward to being in touch.';

function summerCampForm_(properties) {
  return FormApp.openById(properties.getProperty('SUMMER_CAMP_FORM_ID') || SUMMER_CAMP_EXISTING_FORM_ID);
}

// Retain the original editor entry point, now safe for a manually edited form.
function setupSummerCamp() {
  return configureSummerCampReply();
}

function configureSummerCampReply() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const form = summerCampForm_(properties);
    let emailItem;
    if (!form.collectsEmail()) {
      const items = form.getItems();
      const savedId = properties.getProperty('SUMMER_CAMP_EMAIL_ITEM_ID');
      emailItem = items.find(function (item) {
        return String(item.getId()) === savedId && item.getType() === FormApp.ItemType.TEXT;
      });
      if (!emailItem) {
        const matches = items.filter(function (item) {
          return item.getType() === FormApp.ItemType.TEXT &&
            item.getTitle().trim().toLowerCase() === 'parent/guardian email';
        });
        if (matches.length === 1) emailItem = matches[0];
      }
      if (!emailItem) {
        throw new Error('Email question not identified. Run inspectSummerCampForm, then set SUMMER_CAMP_EMAIL_ITEM_ID to the parent email question ID in Script Properties. No questions have been changed.');
      }
    }

    properties.setProperty('SUMMER_CAMP_FORM_ID', form.getId());
    if (emailItem) {
      properties.setProperty('SUMMER_CAMP_EMAIL_ITEM_ID', String(emailItem.getId()));
      console.log('Thank-you email recipient field: ' + emailItem.getTitle());
    } else {
      console.log('Thank-you emails use the email address collected by Google Forms.');
    }

    const triggers = ScriptApp.getProjectTriggers().filter(function (trigger) {
      return trigger.getHandlerFunction() === 'sendSummerCampReply' &&
        trigger.getTriggerSourceId() === form.getId() &&
        trigger.getEventType() === ScriptApp.EventType.ON_FORM_SUBMIT;
    });
    if (!triggers.length) {
      ScriptApp.newTrigger('sendSummerCampReply').forForm(form).onFormSubmit().create();
    }
    triggers.slice(1).forEach(function (trigger) { ScriptApp.deleteTrigger(trigger); });

    // This is the only visible form content changed by reply configuration.
    form.setConfirmationMessage(SUMMER_CAMP_REPLY);
    console.log('Thank-you reply configured. Existing questions, choices, order, title, description, access, and responses are preserved.');
    console.log('Form editor: ' + form.getEditUrl());
    return form.getPublishedUrl();
  } finally {
    lock.releaseLock();
  }
}

// Read-only: logs question metadata, never submitted answers or email addresses.
function inspectSummerCampForm() {
  const form = summerCampForm_(PropertiesService.getScriptProperties());
  const fields = form.getItems().map(function (item) {
    return { id: String(item.getId()), title: item.getTitle(), type: String(item.getType()) };
  });
  console.log(JSON.stringify(fields));
  return fields;
}

// Run separately to create/link response storage; repeat runs reuse the same Sheet.
function connectSummerCampSheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const form = summerCampForm_(properties);
    let destinationId;
    try {
      destinationId = form.getDestinationId();
    } catch (error) {
      // Forms throws for an unlinked form instead of returning an empty ID.
      // Preserve permission, quota, and other failures rather than creating a Sheet.
      const message = String(error.message || error).trim();
      if (!/^(?:Exception:\s*)?The form currently has no response destination\.?$/i.test(message)) {
        throw error;
      }
      destinationId = null;
    }
    let sheet;
    if (destinationId) {
      if (form.getDestinationType() !== FormApp.DestinationType.SPREADSHEET) {
        throw new Error('The form already has a different response destination. It has been preserved.');
      }
      sheet = SpreadsheetApp.openById(destinationId);
    } else {
      const savedId = properties.getProperty('SUMMER_CAMP_SHEET_ID');
      sheet = savedId
        ? SpreadsheetApp.openById(savedId)
        : SpreadsheetApp.create('Primoris Summer Exploration Program 2027 — Inquiries');
      // Persist before linking so interrupted setup does not create another Sheet.
      properties.setProperty('SUMMER_CAMP_SHEET_ID', sheet.getId());
      form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
    }
    properties.setProperty('SUMMER_CAMP_SHEET_ID', sheet.getId());
    console.log('Response spreadsheet: ' + sheet.getUrl());
    return sheet.getUrl();
  } finally {
    lock.releaseLock();
  }
}

// Keep the summer reply brief, with the admissions email's colors and signature style.
function summerCampMessage_(email) {
  const signature = [
    'Warm regards,',
    'Primoris Summer Exploration Program',
    'Primoris Academy',
    '64 E. Midland Avenue, Paramus, NJ',
    'https://primorisacademy.org',
    'Tolle Ingenium: Lift Up Your Talent',
  ];
  const htmlBody = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="color-scheme" content="light"><title>Thank you for your Summer Program inquiry</title>' +
    '<style>@media only screen and (max-width:480px){.summer-email-pad{padding-left:20px!important;padding-right:20px!important}.summer-email-title{font-size:26px!important}}</style>' +
    '</head><body style="margin:0;padding:0;background-color:#f0f1f5;font-family:Arial,Helvetica,sans-serif;color:#202020;-webkit-text-size-adjust:100%">' +
    '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">We look forward to being in touch about Primoris Summer Exploration Program.</div>' +
    '<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#f0f1f5"><tr><td align="center" style="padding:28px 12px">' +
    '<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->' +
    '<table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="width:100%;max-width:600px;margin:0 auto;border-collapse:separate;border-spacing:0">' +
    '<tr><td bgcolor="#029651" height="6" style="height:6px;font-size:0;line-height:0">&nbsp;</td></tr>' +
    '<tr><td class="summer-email-pad" style="padding:28px 36px 24px;border-bottom:1px solid #e4eae6">' +
    '<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr>' +
    '<td width="72" valign="middle" style="width:72px;padding-right:16px">' +
    '<img src="https://primorisacademy.org/img/admissions-email/primoris-logo.jpg" width="56" height="56" alt="Primoris Academy crest" style="display:block;width:56px;height:56px;border:0;outline:none"></td>' +
    '<td valign="middle" style="font-size:20px;line-height:1.4;font-weight:bold;color:#17523b">Primoris Academy</td>' +
    '</tr></table></td></tr>' +
    '<tr><td class="summer-email-pad" style="padding:32px 36px 36px">' +
    '<p style="margin:0 0 12px;font-size:14px;line-height:1.5;font-weight:bold;letter-spacing:1px;color:#17523b">SUMMER EXPLORATION PROGRAM</p>' +
    '<h1 class="summer-email-title" style="margin:0 0 20px;font-size:30px;line-height:1.2;font-weight:bold;color:#17523b">Thank you for reaching out</h1>' +
    '<p style="margin:0 0 28px;font-size:16px;line-height:1.7;color:#202020">' + SUMMER_CAMP_REPLY + '</p>' +
    '<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="border-left:3px solid #029651;padding:0 0 0 16px;font-size:16px;line-height:1.7;color:#202020">' +
    'Warm regards,<br><strong style="color:#17523b">Primoris Summer Exploration Program</strong><br>Primoris Academy' +
    '</td></tr></table></td></tr>' +
    '<tr><td class="summer-email-pad" bgcolor="#17523b" align="center" style="padding:24px 36px;color:#ffffff;font-size:14px;line-height:1.8">' +
    '<strong style="font-size:16px">Primoris Academy</strong><br>64 E. Midland Avenue, Paramus, NJ<br>' +
    '<a href="https://primorisacademy.org" style="color:#ffffff;text-decoration:underline">Visit our website</a>' +
    '<p style="margin:14px 0 0;font-size:14px;font-style:italic">Tolle Ingenium: Lift Up Your Talent</p>' +
    '</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>';
  return {
    to: email,
    subject: 'Thank you for your Summer Program inquiry',
    body: SUMMER_CAMP_REPLY + '\n\n' + signature.join('\n'),
    htmlBody: htmlBody,
    name: 'Primoris Summer Exploration Program',
    replyTo: 'summer@primorisacademy.org',
  };
}

function sendSummerCampReply(event) {
  const properties = PropertiesService.getScriptProperties();
  const formId = properties.getProperty('SUMMER_CAMP_FORM_ID') || SUMMER_CAMP_EXISTING_FORM_ID;
  if (!event || !event.response || !event.source || event.source.getId() !== formId) {
    throw new Error('This function must run from the configured Google Form submission trigger.');
  }
  const responseId = event.response.getId();
  if (!responseId) throw new Error('Missing submitted response ID.');
  const emailItemId = properties.getProperty('SUMMER_CAMP_EMAIL_ITEM_ID');
  const emailAnswer = event.response.getItemResponses().find(function (answer) {
    return String(answer.getItem().getId()) === emailItemId;
  });
  const email = String(event.response.getRespondentEmail() ||
    (emailAnswer ? emailAnswer.getResponse() : '')).trim();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    throw new Error('A valid parent/guardian email is required.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const key = 'SUMMER_CAMP_REPLY_' + responseId;
    const status = properties.getProperty(key);
    if (status === 'sent') return;
    if (status) {
      throw new Error('Reply delivery needs review. Check the sending account before retrying this response.');
    }
    if (MailApp.getRemainingDailyQuota() < 1) {
      throw new Error('Daily email quota reached. The inquiry is saved in Google Forms; reply manually.');
    }
    const message = summerCampMessage_(email);
    // Keep this marker if sending fails: delivery may be uncertain; do not send twice.
    properties.setProperty(key, 'sending');
    MailApp.sendEmail(message);
    properties.setProperty(key, 'sent');
  } finally {
    lock.releaseLock();
  }
}
