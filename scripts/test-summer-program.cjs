const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const babel = require('@babel/core');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const cheerio = require('cheerio');
const yaml = require('js-yaml');
const saved = require('../content/summer-program.json');
const { programState, formatSeason, validateSummerProgram, summerSearchRecord, SUMMARY_MARKER } = require('../src/utils/summer-program');
const { isSummerCmsPreview, cmsConfiguration } = require('../src/cms/summer-preview');

const compiled = new Map();
function loadComponent(name) {
  const filename = require.resolve(name);
  if (compiled.has(filename)) return compiled.get(filename).exports;
  const source = babel.transformFileSync(filename, {
    babelrc: false, configFile: false,
    presets: ['@babel/preset-react'], plugins: ['@babel/plugin-transform-modules-commonjs'],
  }).code;
  const component = new Module(filename, module);
  component.filename = filename;
  component.paths = Module._nodeModulePaths(path.dirname(filename));
  component.require = request => {
    const resolved = Module._resolveFilename(request, component);
    return resolved.startsWith(path.resolve('src/components') + path.sep)
      ? loadComponent(resolved) : require(resolved);
  };
  compiled.set(filename, component);
  component._compile(source, filename);
  return component.exports;
}

const { SummerProgramBody, SummerProgramSummary } = loadComponent('../src/components/summer-program');
const Banner = loadComponent('../src/components/summer-program-banner').default;
const Inquiry = loadComponent('../src/components/summer-program-inquiry').default;
const clone = () => JSON.parse(JSON.stringify(saved));
const render = (component, props) => cheerio.load(renderToStaticMarkup(React.createElement(component, props)));

assert.deepEqual(validateSummerProgram(saved), []);
assert(programState(saved).showBanner);
assert(programState(saved).canInquire);
const current = render(SummerProgramBody, { program: saved });
assert.equal(current('#summer-title').text(), 'Nurture your child’s spark');
assert.equal(current('.summer-gallery figure').length, 4);
assert.equal(current('.summer-gallery img').eq(1).attr('src'), '/img/summer-program/classroom-curiosity.jpg');
assert.equal(current('.summer-gallery img').eq(2).attr('style'), 'object-position:50% 32%');

const nextYear = clone();
Object.assign(nextYear.season, { year: 2028, startDate: '2028-07-03', endDate: '2028-08-04', startTime: '08:30', endTime: '14:00', grades: '1–5' });
assert.deepEqual(validateSummerProgram(nextYear), []);
for (const timezone of ['America/New_York', 'Pacific/Honolulu', 'Asia/Tokyo']) {
  process.env.TZ = timezone;
  assert.equal(formatSeason(nextYear.season).datesWithYear, 'July 3–August 4, 2028');
}
const banner = render(Banner, { settings: nextYear });
const page = render(SummerProgramBody, { program: nextYear });
const summary = render(SummerProgramSummary, { program: nextYear });
assert(banner('h2').text().includes('2028'));
assert(banner('section').text().includes('8:30am–2pm'));
assert(page('.summer-details').text().includes('July 3–August 4, 2028'));
assert(summary('div').text().includes('July 3–August 4, 2028'));
assert(page('.summer-hero p').text().includes('in grades 1–5'));
assert(!page('body').text().includes('2027'));
assert(summerSearchRecord(nextYear).excerpt.includes('2028'));

const hidden = clone();
hidden.showHomepageBanner = false;
assert.equal(renderToStaticMarkup(React.createElement(Banner, { settings: hidden })), '');
assert(render(SummerProgramBody, { program: hidden })('#summer-title').length);
assert(render(Inquiry, { program: hidden })('a.button').length);

for (const status of ['preparing', 'finished']) {
  const inactive = clone();
  inactive.season.status = status;
  assert.deepEqual(validateSummerProgram(inactive), []);
  assert.equal(renderToStaticMarkup(React.createElement(Banner, { settings: inactive })), '');
  const inactivePage = render(SummerProgramBody, { program: inactive });
  assert.equal(inactivePage('#summer-status-title').text(), status === 'preparing' ? 'Details coming soon' : 'Season finished');
  assert.equal(inactivePage('a[href="#summer-inquiry"]').length, 0);
  assert(!inactivePage('body').text().includes('July 5'));
  assert(!inactivePage('body').text().includes('2027'));
  assert.equal(renderToStaticMarkup(React.createElement(Inquiry, { program: inactive })), '');
  assert(!summerSearchRecord(inactive).excerpt.includes('July 5'));
  inactive.offseasonInquiriesEnabled = true;
  const inquiry = render(Inquiry, { program: inactive });
  assert.equal(inquiry('a.button').text(), 'General Program Inquiry Form');
  assert.equal(inquiry('a.button').attr('href'), saved.inquiryFormUrl);
}

const pending = clone();
pending.season.status = 'preparing';
pending.season.year = 2028;
pending.season.startDate = '';
pending.season.endDate = '';
pending.inquiryFormUrl = '';
assert.deepEqual(validateSummerProgram(pending), []);
for (const [modify, message] of [
  [p => { p.season.year = 2028; }, /match the program year/],
  [p => { p.season.startDate = '2027-02-30'; }, /valid date/],
  [p => { p.season.endDate = '2027-07-01'; }, /End date/],
  [p => { p.season.startTime = '25:00'; }, /HH:MM/],
  [p => { p.season.endTime = '08:00'; }, /End time/],
  [p => { p.inquiryFormUrl = 'javascript:alert(1)'; }, /HTTPS/],
  [p => { p.gallery.pop(); }, /exactly four/],
  [p => { p.heroPhoto.alt = ''; }, /image description/],
  [p => { p.bannerPhoto.focusY = 101; }, /vertical focus/],
]) {
  const invalid = clone();
  modify(invalid);
  assert(validateSummerProgram(invalid).some(error => message.test(error)));
}

const newPhotos = clone();
newPhotos.heroPhoto.image = '/img/replacement.jpg';
newPhotos.gallery[3].image = '/img/gallery-replacement.jpg';
newPhotos.gallery[3].caption = 'A new caption';
assert.equal(render(SummerProgramBody, { program: newPhotos })('.summer-hero img').attr('src'), '/img/replacement.jpg');
assert.equal(render(SummerProgramSummary, { program: newPhotos })('img').attr('src'), '/img/replacement.jpg');
assert.equal(render(SummerProgramBody, { program: newPhotos })('.summer-gallery figcaption').last().text(), 'A new caption');

const base = yaml.load(fs.readFileSync('static/admin/config.yml', 'utf8'));
const summer = base.collections.find(item => item.name === 'config').files.find(item => item.name === 'summer-program');
assert.equal(summer.media_folder, '/static/img/summer-program');
assert.equal(summer.public_folder, '/img/summer-program');
assert(summer.fields.some(field => field.name === 'season'));
assert(summer.fields.some(field => field.name === 'showHomepageBanner' && field.widget === 'boolean'));
assert(summer.fields.some(field => field.name === 'bannerPhoto'));
assert(summer.fields.some(field => field.name === 'heroPhoto'));
assert.equal(summer.fields.find(field => field.name === 'gallery').min, 4);
assert.equal(summer.fields.find(field => field.name === 'gallery').max, 4);
const configBefore = JSON.stringify(base);
assert(isSummerCmsPreview({ hostname: 'deploy-preview-45--primoris.netlify.app', search: '' }));
assert(isSummerCmsPreview({ hostname: '127.0.0.1', search: '?preview=summer-program' }));
assert(!isSummerCmsPreview({ hostname: 'primorisacademy.org', search: '' }));
assert(!isSummerCmsPreview({ hostname: 'deploy-preview-45--primoris.netlify.app.example.com', search: '' }));
const sandbox = cmsConfiguration(base, true);
assert.equal(sandbox.backend.name, 'test-repo');
assert.equal(sandbox.backend.login, false);
assert.equal(sandbox.load_config_file, false);
assert.equal(sandbox.collections.length, 1);
assert.equal(sandbox.collections[0].files.length, 1);
assert.equal(cmsConfiguration(base, false).backend.name, 'git-gateway');
assert.equal(cmsConfiguration(base, false).backend.branch, 'master');
assert.equal(JSON.stringify(base), configBefore);
assert.equal(fs.readFileSync('content/page/programs/index.md', 'utf8').split(SUMMARY_MARKER).length, 2);
console.log('Passed: annual rollover, banner/page independence, seasonal states, inquiry controls, photos/captions, validation, search copy, and isolated PR CMS previews.');
