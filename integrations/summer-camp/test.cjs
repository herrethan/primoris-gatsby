const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cheerio = require('cheerio');

const reply = 'Thank you for reaching out about Primoris Summer Exploration Program. We look forward to being in touch.';
const expectedText = reply + '\n\nWarm regards,\nPrimoris Summer Exploration Program\nPrimoris Academy\n64 E. Midland Avenue, Paramus, NJ\nhttps://primorisacademy.org\nTolle Ingenium: Lift Up Your Talent';
const code = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
const existingFormId = '1SkTfNsoPGKbelw12GFhHSErnz7DQ-gjsHx9g8FHf7TU';

function harness(options = {}) {
  const properties = new Map([
    ['SUMMER_CAMP_FORM_ID', existingFormId], ['SUMMER_CAMP_EMAIL_ITEM_ID', '2'],
  ]);
  const fields = [
    { id: '9', title: 'What would you like to know?', type: 'PARAGRAPH_TEXT', required: false },
    { id: '2', title: 'Email for a reply (manually renamed)', type: 'TEXT', required: true },
    { id: '7', title: 'Your interests', type: 'CHECKBOX', choices: ['Ask a question', 'Request a call'] },
  ];
  const settings = {
    title: 'Manually reviewed program inquiry', description: 'School-approved copy',
    published: true, acceptingResponses: true, collectEmail: !!options.collectEmail,
    confirmation: 'Previous confirmation', responseCount: 3,
  };
  const mail = [];
  const logs = [];
  const triggers = [];
  const sheets = new Map();
  let destinationId = null;
  let destinationType = 'spreadsheet';
  let sheetCreates = 0;
  let linkCalls = 0;
  let locked = false;
  let failLink = false;
  let failMail = false;
  let quota = 10;

  function sheet(id) {
    const value = { getId: () => id, getUrl: () => 'https://docs.google.com/spreadsheets/d/' + id + '/edit' };
    sheets.set(id, value);
    return value;
  }
  function trigger(handler = 'sendSummerCampReply', source = existingFormId, type = 'submit') {
    return { getHandlerFunction: () => handler, getTriggerSourceId: () => source, getEventType: () => type };
  }
  const form = {
    getId: () => existingFormId,
    collectsEmail: () => settings.collectEmail,
    getItems: () => fields.map(field => ({
      getId: () => Number(field.id), getTitle: () => field.title, getType: () => field.type,
    })),
    setConfirmationMessage(value) { settings.confirmation = value; },
    getEditUrl: () => 'https://docs.google.com/forms/d/' + existingFormId + '/edit',
    getPublishedUrl: () => 'https://docs.google.com/forms/d/e/published-form/viewform',
    getDestinationId() {
      if (options.destinationError) throw new Error(options.destinationError);
      if (!destinationId && !options.emptyDestinationReturnsNull) {
        throw new Error('The form currently has no response destination.');
      }
      return destinationId;
    },
    getDestinationType: () => destinationType,
    setDestination(type, id) {
      linkCalls++;
      assert.equal(type, 'spreadsheet');
      if (failLink) throw new Error('Link interrupted');
      destinationId = id;
    },
  };
  // Deliberately omit all question/title/choice/publishing mutators and row writers.
  // Calling one would fail these tests instead of silently overwriting manual edits.
  const context = vm.createContext({
    console: { log: value => logs.push(String(value)) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => properties.get(key) || null,
      setProperty: (key, value) => properties.set(key, value),
    }) },
    LockService: { getScriptLock: () => ({
      waitLock() { assert.equal(locked, false); locked = true; },
      releaseLock() { assert.equal(locked, true); locked = false; },
    }) },
    FormApp: {
      ItemType: { TEXT: 'TEXT' }, DestinationType: { SPREADSHEET: 'spreadsheet' },
      openById(id) { assert.equal(id, existingFormId); return form; },
    },
    SpreadsheetApp: {
      create(title) {
        assert.equal(title, 'Primoris Summer Exploration Program 2027 — Inquiries');
        sheetCreates++;
        return sheet('created-' + sheetCreates);
      },
      openById(id) { if (!sheets.has(id)) throw new Error('Spreadsheet inaccessible'); return sheets.get(id); },
    },
    ScriptApp: {
      EventType: { ON_FORM_SUBMIT: 'submit' },
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: value => triggers.splice(triggers.indexOf(value), 1),
      newTrigger: handler => ({
        forForm(value) { assert.equal(value, form); return this; },
        onFormSubmit() { return this; },
        create() { triggers.push(trigger(handler)); },
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => quota,
      sendEmail(message) { if (failMail) throw new Error('Mail service failed'); mail.push(message); },
    },
  });
  vm.runInContext(code, context);
  function event(id = 'response-1', email = 'parent@example.com', extras = []) {
    const answers = [{ id: '2', value: email }, ...extras];
    return { source: form, response: {
      getId: () => id,
      getRespondentEmail: () => options.respondentEmail || '',
      getItemResponses: () => answers.map(answer => ({
        getItem: () => ({ getId: () => Number(answer.id) }), getResponse: () => answer.value,
      })),
    } };
  }
  return { context, properties, fields, settings, mail, logs, triggers, event, sheet, trigger,
    snapshot: () => JSON.stringify({ fields, ...settings, confirmation: undefined }),
    get locked() { return locked; }, get sheetCreates() { return sheetCreates; },
    get linkCalls() { return linkCalls; }, get destinationId() { return destinationId; },
    setDestination: id => { destinationId = id; },
    setDestinationType: type => { destinationType = type; },
    setFailLink: value => { failLink = value; }, setFailMail: value => { failMail = value; },
    setQuota: value => { quota = value; },
  };
}

const h = harness();
const before = h.snapshot();
assert.match(h.context.configureSummerCampReply(), /viewform$/);
h.context.setupSummerCamp();
assert.equal(h.snapshot(), before, 'Keep manual titles, descriptions, questions, choices, order, access and responses.');
assert.equal(h.settings.confirmation, reply);
assert.equal(h.triggers.length, 1);
assert.equal(h.sheetCreates, 0, 'Reply setup does not create a spreadsheet.');
assert(h.logs.some(line => line.includes('Email for a reply (manually renamed)')));

h.triggers.push(h.trigger(), h.trigger('otherJob'), h.trigger('sendSummerCampReply', 'another-form'));
h.context.configureSummerCampReply();
assert.equal(h.triggers.length, 3, 'Remove only duplicate reply triggers for this form.');
const inspectBefore = h.snapshot();
const metadata = h.context.inspectSummerCampForm();
assert.equal(metadata.length, 3);
assert.equal(h.snapshot(), inspectBefore);
assert(!h.logs.join('\n').includes('parent@example.com'));

const stale = harness();
stale.properties.set('SUMMER_CAMP_EMAIL_ITEM_ID', 'missing');
stale.fields[1].title = 'Parent/guardian email';
stale.context.configureSummerCampReply();
assert.equal(stale.properties.get('SUMMER_CAMP_EMAIL_ITEM_ID'), '2');
const missing = harness();
missing.properties.delete('SUMMER_CAMP_EMAIL_ITEM_ID');
const missingBefore = missing.snapshot();
assert.throws(() => missing.context.configureSummerCampReply(), /inspectSummerCampForm/);
assert.equal(missing.snapshot(), missingBefore);
assert.equal(missing.settings.confirmation, 'Previous confirmation');
assert.equal(missing.triggers.length, 0);
assert.equal(missing.locked, false);
const ambiguous = harness();
ambiguous.properties.delete('SUMMER_CAMP_EMAIL_ITEM_ID');
ambiguous.fields[1].title = 'Parent/guardian email';
ambiguous.fields.push({ id: '12', title: 'Parent/guardian email', type: 'TEXT' });
assert.throws(() => ambiguous.context.configureSummerCampReply(), /Email question not identified/);

h.properties.set('REGISTRATION_FORM_URL', 'javascript:old-unused-value');
h.properties.set('SUMMER_CAMP_REQUESTS_ITEM_ID', '7');
h.properties.set('SUMMER_CAMP_QUESTIONS_ITEM_ID', '9');
const selections = [[], ['Request the registration form'], ['Help me schedule a call'], ['I have a question'],
  ['Request the registration form', 'Help me schedule a call', 'I have a question']];
selections.forEach((choices, index) => {
  h.context.sendSummerCampReply(h.event('choice-' + index, ' parent@example.com ', [
    { id: '7', value: choices }, { id: '9', value: 'Do you offer art?' },
  ]));
});
assert.equal(h.mail.length, selections.length);
for (const message of h.mail) {
  assert.equal(message.body, expectedText, 'Every selection gets the same thank-you and signature.');
  assert.equal(message.to, 'parent@example.com');
  assert.equal(message.replyTo, 'summer@primorisacademy.org');
  assert.equal(message.name, 'Primoris Summer Exploration Program');
  const html = cheerio.load(message.htmlBody);
  assert.equal(html('h1').text(), 'Thank you for reaching out');
  assert.equal(html('p').filter((index, element) => html(element).text() === reply).length, 1);
  assert(html('body').text().includes('Warm regards,'));
  assert(html('body').text().includes('Primoris Summer Exploration Program'));
  assert(html('body').text().includes('64 E. Midland Avenue, Paramus, NJ'));
  assert(html('body').text().includes('Tolle Ingenium: Lift Up Your Talent'));
  assert.equal(html('a').attr('href'), 'https://primorisacademy.org');
  assert.equal(html('img').attr('src'), 'https://primorisacademy.org/img/admissions-email/primoris-logo.jpg');
  assert(html('img').attr('alt'));
  assert(fs.existsSync(path.resolve(__dirname, '../../static/img/admissions-email/primoris-logo.jpg')));
  assert(message.htmlBody.includes('max-width:600px'));
  assert(message.htmlBody.includes('font-size:16px'));
  assert(message.htmlBody.includes('<!--[if mso]>'));
  assert(!message.htmlBody.includes('min-width:'));
  assert(!/registration|schedule|admissions@|Kate|tel:/i.test(message.htmlBody + message.body));
}
assert(h.mail.every(message => message.htmlBody === h.mail[0].htmlBody), 'Selections never change the styled reply.');
h.context.sendSummerCampReply(h.event('choice-0'));
assert.equal(h.mail.length, selections.length);
assert.throws(() => h.context.sendSummerCampReply(), /submission trigger/);
assert.throws(() => h.context.sendSummerCampReply({ ...h.event(), source: { getId: () => 'wrong-form' } }), /submission trigger/);
assert.throws(() => h.context.sendSummerCampReply(h.event('')), /response ID/);
assert.throws(() => h.context.sendSummerCampReply(h.event('invalid', 'one@example.com,two@example.com')), /valid parent/);
h.setQuota(0);
assert.throws(() => h.context.sendSummerCampReply(h.event('quota')), /quota/);
assert.equal(h.properties.has('SUMMER_CAMP_REPLY_quota'), false);
h.setQuota(10);
h.setFailMail(true);
assert.throws(() => h.context.sendSummerCampReply(h.event('uncertain')), /Mail service failed/);
assert.equal(h.properties.get('SUMMER_CAMP_REPLY_uncertain'), 'sending');
h.setFailMail(false);
assert.throws(() => h.context.sendSummerCampReply(h.event('uncertain')), /needs review/);
assert.equal(h.locked, false);

const native = harness({ collectEmail: true, respondentEmail: 'collected@example.com' });
native.fields.length = 0;
native.properties.delete('SUMMER_CAMP_EMAIL_ITEM_ID');
native.properties.delete('SUMMER_CAMP_FORM_ID');
native.context.configureSummerCampReply();
assert.equal(native.properties.get('SUMMER_CAMP_FORM_ID'), existingFormId);
native.context.sendSummerCampReply(native.event('native', 'ignored@example.com'));
assert.equal(native.mail[0].to, 'collected@example.com');
assert.equal(native.mail[0].body, expectedText);

const storage = harness();
const storageBefore = storage.snapshot();
assert.match(storage.context.connectSummerCampSheet(), /created-1/);
storage.context.connectSummerCampSheet();
assert.equal(storage.sheetCreates, 1);
assert.equal(storage.linkCalls, 1);
assert.equal(storage.destinationId, 'created-1');
assert.equal(storage.snapshot(), storageBefore);
assert.equal(storage.mail.length, 0);
const emptyDestination = harness({ emptyDestinationReturnsNull: true });
emptyDestination.context.connectSummerCampSheet();
assert.equal(emptyDestination.sheetCreates, 1);
assert.equal(emptyDestination.destinationId, 'created-1');
for (const message of ['You do not have permission to access this form.', 'Service invoked too many times.']) {
  const failedLookup = harness({ destinationError: message });
  assert.throws(() => failedLookup.context.connectSummerCampSheet(), error => error.message === message);
  assert.equal(failedLookup.sheetCreates, 0, 'An unrelated API failure must not create a replacement Sheet.');
  assert.equal(failedLookup.linkCalls, 0);
  assert.equal(failedLookup.properties.has('SUMMER_CAMP_SHEET_ID'), false);
  assert.equal(failedLookup.locked, false);
}
const linked = harness();
linked.sheet('school-sheet');
linked.setDestination('school-sheet');
linked.properties.set('SUMMER_CAMP_SHEET_ID', 'stale-sheet');
assert.match(linked.context.connectSummerCampSheet(), /school-sheet/);
assert.equal(linked.sheetCreates, 0);
assert.equal(linked.linkCalls, 0);
assert.equal(linked.properties.get('SUMMER_CAMP_SHEET_ID'), 'school-sheet');
const interrupted = harness();
interrupted.setFailLink(true);
assert.throws(() => interrupted.context.connectSummerCampSheet(), /Link interrupted/);
assert.equal(interrupted.sheetCreates, 1);
assert.equal(interrupted.properties.get('SUMMER_CAMP_SHEET_ID'), 'created-1');
assert.equal(interrupted.locked, false);
interrupted.setFailLink(false);
interrupted.context.connectSummerCampSheet();
assert.equal(interrupted.sheetCreates, 1, 'Retry links the already-created spreadsheet.');
assert.equal(interrupted.destinationId, 'created-1');
const inaccessible = harness();
inaccessible.properties.set('SUMMER_CAMP_SHEET_ID', 'missing-school-sheet');
assert.throws(() => inaccessible.context.connectSummerCampSheet(), /Spreadsheet inaccessible/);
assert.equal(inaccessible.sheetCreates, 0);
assert.equal(inaccessible.locked, false);
const otherDestination = harness();
otherDestination.setDestination('existing-destination');
otherDestination.setDestinationType('other');
assert.throws(() => otherDestination.context.connectSummerCampSheet(), /preserved/);
assert.equal(otherDestination.sheetCreates, 0);
assert.equal(otherDestination.destinationId, 'existing-destination');

console.log('Passed: manual form preservation, stable email binding, branded HTML/plain-text thank-you replies, validation/deduplication, quota and uncertain-delivery handling, and Sheet linking/reuse/interruption recovery.');
