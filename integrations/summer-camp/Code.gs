// Use a separate standalone Apps Script project owned by the school account.
const SUMMER_CAMP_TITLE = 'Primoris Exploration Summer Day Camp — 2027 Inquiry';
const SUMMER_CAMP_REPLY = 'Thank you for your inquiry. We look forward to being in touch about Primoris Exploration Summer Day Camp.';

function setupSummerCamp() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    let formId = properties.getProperty('SUMMER_CAMP_FORM_ID');
    let form;
    if (formId) {
      form = FormApp.openById(formId);
    } else {
      form = FormApp.create(SUMMER_CAMP_TITLE, false);
      formId = form.getId();
      // Save immediately so rerunning setup resumes this form.
      properties.setProperty('SUMMER_CAMP_FORM_ID', formId);
    }

    form.setTitle(SUMMER_CAMP_TITLE)
      .setDescription('Nurture your child’s spark at Primoris Academy Summer Exploration! Hands-on academic enrichment for grades K–6 in Paramus, NJ. Five weekly sessions, July 5–August 6, 2027, Monday–Friday, 9:00am–3:00pm. Questions? summer@primorisacademy.org · 201-722-1000 · Kate O’Brien, Program Director. This is an inquiry form, not registration. Please have a parent or guardian complete it.')
      .setConfirmationMessage(SUMMER_CAMP_REPLY)
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setPublishingSummary(false)
      .setShowLinkToRespondAgain(false);

    // An explicit email field avoids requiring a Google sign-in for email collection.
    const questions = [
      ['Parent/guardian name', 'TEXT', true],
      ['Parent/guardian email', 'TEXT', true],
      ['Phone number', 'TEXT', false],
      ['Child’s first name', 'TEXT', false],
      ['Child’s grade in fall 2027', 'LIST', true],
      ['Weeks of interest', 'CHECKBOX', false],
      ['Questions or anything you would like us to know', 'PARAGRAPH_TEXT', false],
    ];
    questions.forEach(function (question) {
      const title = question[0];
      const type = question[1];
      let item = form.getItems().find(function (existing) {
        return existing.getTitle() === title;
      });
      if (item && item.getType() !== FormApp.ItemType[type]) {
        throw new Error('Unexpected question type: ' + title);
      }
      if (!item) {
        if (type === 'TEXT') item = form.addTextItem();
        if (type === 'LIST') item = form.addListItem();
        if (type === 'CHECKBOX') item = form.addCheckboxItem();
        if (type === 'PARAGRAPH_TEXT') item = form.addParagraphTextItem();
      } else {
        if (type === 'TEXT') item = item.asTextItem();
        if (type === 'LIST') item = item.asListItem();
        if (type === 'CHECKBOX') item = item.asCheckboxItem();
        if (type === 'PARAGRAPH_TEXT') item = item.asParagraphTextItem();
      }
      item.setTitle(title).setRequired(question[2]);
      if (title === 'Parent/guardian email') {
        item.setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
        properties.setProperty('SUMMER_CAMP_EMAIL_ITEM_ID', String(item.getId()));
      }
      if (type === 'LIST') {
        item.setChoiceValues(['Kindergarten', '1', '2', '3', '4', '5', '6']);
      }
      if (type === 'CHECKBOX') {
        item.setChoiceValues([
          'July 5–9', 'July 12–16', 'July 19–23', 'July 26–30', 'August 2–6', 'Not sure yet',
        ]);
      }
    });

    const triggers = ScriptApp.getProjectTriggers().filter(function (trigger) {
      return trigger.getHandlerFunction() === 'sendSummerCampReply' &&
        trigger.getTriggerSourceId() === formId &&
        trigger.getEventType() === ScriptApp.EventType.ON_FORM_SUBMIT;
    });
    if (!triggers.length) {
      ScriptApp.newTrigger('sendSummerCampReply').forForm(form).onFormSubmit().create();
    }
    // Retain one trigger owned by the account running setup.
    triggers.slice(1).forEach(function (trigger) { ScriptApp.deleteTrigger(trigger); });

    if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);
    form.setAcceptingResponses(true);
    console.log('Form editor: ' + form.getEditUrl());
    console.log('Website inquiryFormUrl: ' + form.getPublishedUrl());
    return form.getPublishedUrl();
  } finally {
    lock.releaseLock();
  }
}

function sendSummerCampReply(event) {
  const properties = PropertiesService.getScriptProperties();
  if (!event || !event.response || !event.source ||
      event.source.getId() !== properties.getProperty('SUMMER_CAMP_FORM_ID')) {
    throw new Error('This function must run from the configured Google Form submission trigger.');
  }
  const responseId = event.response.getId();
  if (!responseId) throw new Error('Missing submitted response ID.');
  const emailItemId = properties.getProperty('SUMMER_CAMP_EMAIL_ITEM_ID');
  const emailAnswer = event.response.getItemResponses().find(function (answer) {
    return String(answer.getItem().getId()) === emailItemId;
  });
  const email = emailAnswer ? String(emailAnswer.getResponse()).trim() : '';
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
    // Keep this marker if sending fails: delivery may be uncertain; do not send twice.
    properties.setProperty(key, 'sending');
    MailApp.sendEmail({
      to: email,
      subject: 'Thank you for your Summer Camp inquiry',
      body: SUMMER_CAMP_REPLY,
      name: 'Primoris Academy Summer Exploration',
      replyTo: 'summer@primorisacademy.org',
    });
    properties.setProperty(key, 'sent');
  } finally {
    lock.releaseLock();
  }
}
