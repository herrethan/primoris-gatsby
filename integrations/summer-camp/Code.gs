// Use a separate standalone Apps Script project owned by the school account.
const SUMMER_CAMP_TITLE = 'Primoris Exploration Summer Day Program — 2027 Inquiry';
const SUMMER_CAMP_REPLY = 'Thank you for your inquiry. We look forward to being in touch about Primoris Exploration Summer Day Program.';
const SUMMER_CAMP_REQUESTS = {
  registration: 'Request the registration form',
  call: 'Help me schedule a call',
  question: 'I have a question',
};

function setupSummerCamp() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    // Add the registration link in Script Properties when it becomes available.
    summerCampLink_(properties, 'REGISTRATION_FORM_URL');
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
      .setDescription('Nurture your child’s spark at Primoris Academy Summer Exploration! Hands-on academic enrichment for grades K–6 in Paramus, NJ. Five weekly sessions, July 5–August 6, 2027, Monday–Friday, 9:00am–3:00pm. This is an inquiry form, not registration. Please have a parent or guardian complete it.')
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
      ['How can we help?', 'CHECKBOX', false],
      ['Best times for a call', 'PARAGRAPH_TEXT', false],
      ['Questions or anything you would like us to know', 'PARAGRAPH_TEXT', false],
    ];
    questions.forEach(function (question, index) {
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
      // Keep added questions above the existing questions box on repeat setup.
      form.moveItem(item.getIndex(), index);
      if (title === 'Parent/guardian email') {
        item.setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
        properties.setProperty('SUMMER_CAMP_EMAIL_ITEM_ID', String(item.getId()));
      }
      if (type === 'LIST') {
        item.setChoiceValues(['Kindergarten', '1', '2', '3', '4', '5', '6']);
      }
      if (title === 'Weeks of interest') {
        item.setChoiceValues([
          'July 5–9', 'July 12–16', 'July 19–23', 'July 26–30', 'August 2–6', 'Not sure yet',
        ]);
      }
      if (title === 'How can we help?') {
        item.setChoiceValues([
          SUMMER_CAMP_REQUESTS.registration, SUMMER_CAMP_REQUESTS.call, SUMMER_CAMP_REQUESTS.question,
        ]).setHelpText('Choose any that apply. We’ll respond by email.');
        properties.setProperty('SUMMER_CAMP_REQUESTS_ITEM_ID', String(item.getId()));
      }
      if (title === 'Phone number') {
        item.setHelpText('Optional. Include the best number to reach you if you would like a call.');
      }
      if (title === 'Best times for a call') {
        item.setHelpText('Optional. If requesting a call, share a few convenient times and your time zone.');
      }
      if (title === 'Questions or anything you would like us to know') {
        item.setHelpText('Optional. Ask a question here, whether or not you selected an option above.');
        properties.setProperty('SUMMER_CAMP_QUESTIONS_ITEM_ID', String(item.getId()));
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

function summerCampLink_(properties, key) {
  const value = (properties.getProperty(key) || '').trim();
  if (value && !/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#][^\s<>"\\]*)?$/i.test(value)) {
    throw new Error(key + ' must be a complete HTTPS link.');
  }
  return value;
}

function summerCampReplyBody_(response, properties) {
  const answers = response.getItemResponses();
  function answerFor(property) {
    const itemId = properties.getProperty(property);
    const answer = answers.find(function (item) {
      return String(item.getItem().getId()) === itemId;
    });
    return answer ? answer.getResponse() : '';
  }
  const requested = answerFor('SUMMER_CAMP_REQUESTS_ITEM_ID');
  const selections = Array.isArray(requested) ? requested : (requested ? [requested] : []);
  const paragraphs = [SUMMER_CAMP_REPLY];
  if (selections.indexOf(SUMMER_CAMP_REQUESTS.registration) !== -1) {
    const registrationUrl = summerCampLink_(properties, 'REGISTRATION_FORM_URL');
    paragraphs.push(registrationUrl
      ? 'You requested the registration form. You can open it here:\n' + registrationUrl
      : 'Your request for the registration form has been received. We’ll email it to you when it’s available.');
  }
  if (selections.indexOf(SUMMER_CAMP_REQUESTS.call) !== -1) {
    paragraphs.push('We’ve received your request for a call. We’ll follow up by email to arrange a convenient time. If you haven’t shared a phone number or preferred times, you can reply to this email with those details.');
  }
  const question = String(answerFor('SUMMER_CAMP_QUESTIONS_ITEM_ID') || '').trim();
  if (question || selections.indexOf(SUMMER_CAMP_REQUESTS.question) !== -1) {
    paragraphs.push(question
      ? 'We’ve received your question and will follow up by email.'
      : 'Please reply to this email with your question, and we’ll be happy to help.');
  }
  return paragraphs.join('\n\n');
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
    // Build and validate requested links before marking delivery as started.
    const body = summerCampReplyBody_(event.response, properties);
    // Keep this marker if sending fails: delivery may be uncertain; do not send twice.
    properties.setProperty(key, 'sending');
    MailApp.sendEmail({
      to: email,
      subject: 'Thank you for your Summer Program inquiry',
      body: body,
      name: 'Primoris Academy Summer Exploration',
      replyTo: 'summer@primorisacademy.org',
    });
    properties.setProperty(key, 'sent');
  } finally {
    lock.releaseLock();
  }
}
