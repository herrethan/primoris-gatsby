const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const reply = 'Thank you for your inquiry. We look forward to being in touch about Primoris Exploration Summer Day Camp.';
const code = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');

function harness() {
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
      setTitle(value) { this.title = value; return this; },
      setRequired(value) { this.required = value; return this; },
      setValidation(value) { this.validation = value; return this; },
      setChoiceValues(value) { this.choices = value; return this; },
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
  vm.runInContext(code, context);
  function event(id = 'response-1', email = 'parent@example.com') {
    return {
      source: form,
      response: {
        getId: () => id,
        getItemResponses: () => [{
          getItem: () => ({ getId: () => Number(properties.get('SUMMER_CAMP_EMAIL_ITEM_ID')) }),
          getResponse: () => email,
        }],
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
assert.equal(h.items.length, 7);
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
assert.equal(h.items.length, 7);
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

console.log('Summer camp setup, repeat setup, exact reply, duplicate handling, validation, quota, and uncertain-delivery checks passed.');
