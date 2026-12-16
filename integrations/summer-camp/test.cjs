const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const reply = 'Thank you for your inquiry. We look forward to being in touch about Primoris Exploration Summer Day Program.';
const code = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');

function harness(legacy = false) {
  const properties = new Map();
  const items = [];
  const triggers = [];
  const mail = [];
  const settings = {};
  let creates = 0;
  let locked = false;
  let quota = 10;
  let failMail = false;

  function addItem(type) {
    const item = {
      id: items.length + 1, type,
      getId() { return this.id; },
      getTitle() { return this.title; },
      getType() { return this.type; },
      getIndex() { return items.indexOf(this); },
      setTitle(value) { this.title = value; return this; },
      setRequired(value) { this.required = value; return this; },
      setValidation(value) { this.validation = value; return this; },
      setChoiceValues(value) { this.choices = value; return this; },
      setHelpText(value) { this.helpText = value; return this; },
    };
    // Typed new items have no asTextItem/etc. Only generic getItems() items do.
    items.push(item);
    return item;
  }
  const form = {
    getId: () => 'camp-form',
    getItems: () => items.map(item => ({
      getTitle: () => item.title,
      getType: () => item.type,
      asTextItem: () => item, asListItem: () => item,
      asCheckboxItem: () => item, asParagraphTextItem: () => item,
    })),
    addTextItem: () => addItem('TEXT'),
    addListItem: () => addItem('LIST'),
    addCheckboxItem: () => addItem('CHECKBOX'),
    addParagraphTextItem: () => addItem('PARAGRAPH_TEXT'),
    moveItem(fromIndex, toIndex) {
      const item = items.splice(fromIndex, 1)[0];
      items.splice(toIndex, 0, item);
      return item;
    },
    supportsAdvancedResponderPermissions: () => true,
    getEditUrl: () => 'https://docs.google.com/forms/d/camp-form/edit',
    getPublishedUrl: () => 'https://docs.google.com/forms/d/e/camp-public/viewform',
  };
  ['Title', 'Description', 'ConfirmationMessage', 'CollectEmail',
    'LimitOneResponsePerUser', 'PublishingSummary', 'ShowLinkToRespondAgain',
    'Published', 'AcceptingResponses'].forEach(name => {
    form['set' + name] = value => { settings[name] = value; return form; };
  });
  const context = vm.createContext({
    console: { log() {} },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => properties.get(key) || null,
      setProperty: (key, value) => properties.set(key, value),
    }) },
    LockService: { getScriptLock: () => ({
      waitLock() { assert.equal(locked, false); locked = true; },
      releaseLock() { locked = false; },
    }) },
    FormApp: {
      ItemType: { TEXT: 'TEXT', LIST: 'LIST', CHECKBOX: 'CHECKBOX', PARAGRAPH_TEXT: 'PARAGRAPH_TEXT' },
      create(title, published) { creates++; assert.equal(published, false); return form; },
      openById(id) { assert.equal(id, 'camp-form'); return form; },
      createTextValidation: () => ({ requireTextIsEmail() { return this; }, build() { return 'email'; } }),
    },
    ScriptApp: {
      EventType: { ON_FORM_SUBMIT: 'submit' },
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: trigger => triggers.splice(triggers.indexOf(trigger), 1),
      newTrigger: handler => ({
        forForm(value) { assert.equal(value, form); return this; },
        onFormSubmit() { return this; },
        create() { triggers.push({
          getHandlerFunction: () => handler,
          getTriggerSourceId: () => 'camp-form',
          getEventType: () => 'submit',
        }); },
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => quota,
      sendEmail(message) { if (failMail) throw new Error('Mail service failed'); mail.push(message); },
    },
  });
  if (legacy) {
    const oldQuestions = [
      ['Parent/guardian name', 'TEXT'], ['Parent/guardian email', 'TEXT'],
      ['Phone number', 'TEXT'], ['Child’s first name', 'TEXT'],
      ['Child’s grade in fall 2027', 'LIST'], ['Weeks of interest', 'CHECKBOX'],
      ['Questions or anything you would like us to know', 'PARAGRAPH_TEXT'],
    ];
    oldQuestions.forEach(([title, type]) => addItem(type).setTitle(title));
    properties.set('SUMMER_CAMP_FORM_ID', 'camp-form');
    properties.set('SUMMER_CAMP_EMAIL_ITEM_ID', '2');
  }
  vm.runInContext(code, context);
  function event(id = 'response-1', email = 'parent@example.com', requests = [], question = '') {
    const answers = [
      ['SUMMER_CAMP_EMAIL_ITEM_ID', email],
      ['SUMMER_CAMP_REQUESTS_ITEM_ID', requests],
      ['SUMMER_CAMP_QUESTIONS_ITEM_ID', question],
    ].filter(([property]) => properties.has(property)).map(([property, value]) => ({
      getItem: () => ({ getId: () => Number(properties.get(property)) }),
      getResponse: () => value,
    }));
    return {
      source: form,
      response: {
        getId: () => id,
        getItemResponses: () => answers,
      },
    };
  }
  return { context, properties, items, triggers, mail, settings, event,
    get creates() { return creates; }, get locked() { return locked; },
    setQuota: value => { quota = value; }, setFailMail: value => { failMail = value; },
  };
}

const h = harness();
assert.match(h.context.setupSummerCamp(), /\/viewform$/);
assert.equal(h.creates, 1);
assert.equal(h.items.length, 9);
assert.equal(h.triggers.length, 1);
assert.equal(h.settings.ConfirmationMessage, reply);
assert.equal(h.settings.Published, true);
assert.equal(h.settings.PublishingSummary, false);
assert.equal(h.settings.CollectEmail, false);
assert.equal(h.items.find(item => item.title === 'Parent/guardian email').validation, 'email');
assert.deepEqual(h.items.filter(item => item.required).map(item => item.title),
  ['Parent/guardian name', 'Parent/guardian email', 'Child’s grade in fall 2027']);
h.context.setupSummerCamp();
assert.equal(h.creates, 1);
assert.equal(h.items.length, 9);
assert.equal(h.triggers.length, 1);

h.context.sendSummerCampReply(h.event('response-1', ' parent@example.com '));
assert.equal(h.mail.length, 1);
assert.equal(h.mail[0].body, reply);
assert.equal(h.mail[0].to, 'parent@example.com');
assert.equal(h.mail[0].replyTo, 'summer@primorisacademy.org');
h.context.sendSummerCampReply(h.event());
assert.equal(h.mail.length, 1);
assert.throws(() => h.context.sendSummerCampReply(), /submission trigger/);
assert.throws(() => h.context.sendSummerCampReply({ ...h.event(), source: { getId: () => 'other' } }), /submission trigger/);
assert.throws(() => h.context.sendSummerCampReply(h.event('bad', 'a@example.com,b@example.com')), /valid parent/);
assert.throws(() => h.context.sendSummerCampReply(h.event('')), /response ID/);
assert.equal(h.mail.length, 1);

h.setQuota(0);
assert.throws(() => h.context.sendSummerCampReply(h.event('quota')), /quota/);
assert.equal(h.properties.has('SUMMER_CAMP_REPLY_quota'), false);
assert.equal(h.locked, false);
h.setQuota(10);
h.setFailMail(true);
assert.throws(() => h.context.sendSummerCampReply(h.event('uncertain')), /Mail service failed/);
assert.equal(h.properties.get('SUMMER_CAMP_REPLY_uncertain'), 'sending');
h.setFailMail(false);
assert.throws(() => h.context.sendSummerCampReply(h.event('uncertain')), /needs review/);
assert.equal(h.mail.length, 1);
assert.equal(h.locked, false);

const updated = harness(true);
const originalIds = updated.items.map(item => [item.title, item.id]);
updated.context.setupSummerCamp();
updated.context.setupSummerCamp();
assert.equal(updated.creates, 0, 'Existing form must be reused.');
assert.equal(updated.items.length, 9);
assert.equal(updated.triggers.length, 1);
for (const [title, id] of originalIds) {
  assert.equal(updated.items.find(item => item.title === title).id, id, 'Preserve existing response field IDs.');
}
assert.equal(updated.items[8].title, 'Questions or anything you would like us to know');
assert.equal(updated.items[8].required, false);
assert.deepEqual(Array.from(updated.items.find(item => item.title === 'How can we help?').choices),
  ['Request the registration form', 'Help me schedule a call', 'I have a question']);

const registration = 'Request the registration form';
const call = 'Help me schedule a call';
const question = 'I have a question';
function send(id, requests = [], text = '') {
  updated.context.sendSummerCampReply(updated.event(id, 'parent@example.com', requests, text));
  return updated.mail[updated.mail.length - 1].body;
}
const pending = send('registration-pending', [registration]);
assert(pending.includes('We’ll email it to you when it’s available.'));
assert(!pending.includes('https://'));
updated.properties.set('REGISTRATION_FORM_URL', 'https://example.com/registration-2027.pdf');
assert.equal(send('no-selections'), reply, 'Do not send registration information unless requested.');
const registrationOnly = send('registration-ready', [registration]);
assert(registrationOnly.includes('https://example.com/registration-2027.pdf'));
assert(!registrationOnly.includes('request for a call'));
const callOnly = send('call', [call]);
assert(callOnly.includes('We’ll follow up by email to arrange a convenient time.'));
assert(!callOnly.includes('https://example.com/registration-2027.pdf'));
assert(send('question-selected', [question]).includes('Please reply to this email with your question'));
assert(send('question-written', [], 'Do you offer art?').includes('We’ve received your question'));
const combined = send('combined', [registration, call, question], 'Can siblings join?');
assert(combined.includes('registration-2027.pdf'));
assert(combined.includes('request for a call'));
assert(combined.includes('We’ve received your question'));
const beforeDuplicate = updated.mail.length;
send('combined', [registration, call, question], 'Can siblings join?');
assert.equal(updated.mail.length, beforeDuplicate, 'Send one combined reply, not one email per choice.');
updated.properties.set('REGISTRATION_FORM_URL', 'javascript:alert(1)');
assert.throws(() => updated.context.setupSummerCamp(), /HTTPS link/);
assert.equal(updated.locked, false);
assert.throws(() => send('bad-link', [registration]), /HTTPS link/);
assert.equal(updated.properties.has('SUMMER_CAMP_REPLY_bad-link'), false);
assert.equal(updated.locked, false);
updated.properties.set('REGISTRATION_FORM_URL', 'https://example.com/registration.pdf\nBcc:other@example.com');
assert.throws(() => send('bad-link-newline', [registration]), /HTTPS link/);

console.log('Summer program setup, migration, multiple requests, conditional registration, manual call scheduling, free-text questions, duplicate handling, quotas, and delivery-failure checks passed.');
