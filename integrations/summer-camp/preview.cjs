// Generate an offline preview of the real summer reply template. Never sends mail.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const out = process.argv[2] || '/private/tmp/primoris-summer-email-preview';
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8'), context);
const message = context.summerCampMessage_('sample@example.com');
const html = message.htmlBody.replaceAll(
  'https://primorisacademy.org/img/admissions-email/primoris-logo.jpg',
  'primoris-logo.jpg'
);
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.resolve(__dirname, '../../static/img/admissions-email/primoris-logo.jpg'), path.join(out, 'primoris-logo.jpg'));
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'summer-thank-you.html'), html);
fs.writeFileSync(path.join(out, 'summer-thank-you.txt'), message.body);
console.log('Summer email preview written to ' + path.join(out, 'summer-thank-you.html'));
