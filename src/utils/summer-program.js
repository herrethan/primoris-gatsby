const PROGRAM_NAME = 'Primoris Summer Exploration Program';
const PROGRAM_PATH = '/programs/summer-exploration';
const SUMMARY_MARKER = '<!-- summer-program-summary -->';

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch (error) { return false; }
}

function programState(program) {
  const status = program.season.status;
  const isOpen = status === 'open';
  return {
    isOpen,
    showBanner: isOpen && program.showHomepageBanner === true,
    canInquire: isHttps(program.inquiryFormUrl) && (isOpen || program.offseasonInquiriesEnabled === true),
    statusLabel: status === 'preparing' ? 'Details coming soon' : 'Season finished',
    statusMessage: status === 'preparing' ? program.copy.preparingMessage : program.copy.finishedMessage,
  };
}

function formatTime(value, compact = false) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || '')) return 'Time to be confirmed';
  const [hour, minute] = value.split(':').map(Number);
  return (hour % 12 || 12) + (compact && minute === 0 ? '' : ':' + String(minute).padStart(2, '0')) + (hour < 12 ? 'am' : 'pm');
}

function formatSeason(season) {
  const day = value => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })
    .format(new Date(value + 'T12:00:00Z'));
  const dates = isDate(season.startDate) && isDate(season.endDate)
    ? day(season.startDate) + '–' + day(season.endDate) : 'Dates to be announced';
  return {
    dates,
    datesWithYear: dates + (isDate(season.startDate) && isDate(season.endDate) ? ', ' + season.year : ''),
    hours: formatTime(season.startTime) + '–' + formatTime(season.endTime),
    compactHours: formatTime(season.startTime, true) + '–' + formatTime(season.endTime, true),
    sessions: season.sessionCount + ' weekly ' + (Number(season.sessionCount) === 1 ? 'session' : 'sessions'),
  };
}

function programDescription(program) {
  return program.copy.heroIntroduction.replace(/[.\s]+$/, '') + ' in grades ' + program.season.grades + '. ' + program.copy.heroTopics;
}

function validateSummerProgram(program) {
  const errors = [];
  const season = program.season || {};
  const text = (value, label) => { if (typeof value !== 'string' || !value.trim()) errors.push(label + ' is required.'); };
  if (!['preparing', 'open', 'finished'].includes(season.status)) errors.push('Choose a valid program status.');
  if (!Number.isInteger(season.year) || season.year < 2000 || season.year > 2200) errors.push('Enter a valid program year.');
  ['grades', 'location', 'weekdays'].forEach(key => text(season[key], key));
  if (!Number.isInteger(season.sessionCount) || season.sessionCount < 1) errors.push('Session count must be a positive whole number.');
  ['startDate', 'endDate'].forEach(key => {
    if ((season.status === 'open' || season[key]) && !isDate(season[key])) errors.push(key + ' must be a valid date (YYYY-MM-DD).');
    if (season.status === 'open' && isDate(season[key]) && Number(season[key].slice(0, 4)) !== season.year) errors.push(key + ' must match the program year.');
  });
  if (isDate(season.startDate) && isDate(season.endDate) && season.endDate < season.startDate) errors.push('End date must be on or after start date.');
  ['startTime', 'endTime'].forEach(key => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(season[key] || '')) errors.push(key + ' must use HH:MM, such as 09:00.');
  });
  if (season.startTime && season.endTime && season.endTime <= season.startTime) errors.push('End time must be after start time.');
  ['showHomepageBanner', 'offseasonInquiriesEnabled'].forEach(key => {
    if (typeof program[key] !== 'boolean') errors.push(key + ' must be on or off.');
  });
  if (program.inquiryFormUrl && !isHttps(program.inquiryFormUrl)) errors.push('Inquiry form link must be a complete HTTPS URL.');
  if ((season.status === 'open' || program.offseasonInquiriesEnabled) && !isHttps(program.inquiryFormUrl)) errors.push('An inquiry form link is required when inquiries are enabled.');
  const photo = (item, label) => {
    const value = item || {};
    if (!(typeof value.image === 'string' && (/^\/img\/.+/.test(value.image) || isHttps(value.image)))) errors.push(label + ': choose an image.');
    text(value.alt, label + ' image description');
    if (!Number.isFinite(value.focusY) || value.focusY < 0 || value.focusY > 100) errors.push(label + ': vertical focus must be between 0 and 100.');
  };
  photo(program.bannerPhoto, 'Banner');
  photo(program.heroPhoto, 'Main program photo');
  if (!Array.isArray(program.gallery) || program.gallery.length !== 4) errors.push('Choose exactly four gallery photos.');
  (Array.isArray(program.gallery) ? program.gallery : []).forEach((item, index) => {
    photo(item, 'Gallery photo ' + (index + 1));
    text(item.caption, 'Gallery caption ' + (index + 1));
  });
  const copyKeys = ['bannerDescription', 'heroHeading', 'heroIntroduction', 'heroTopics', 'introHeading', 'introText', 'topicsText', 'aboutHeading', 'aboutText', 'inquiryEyebrow', 'inquiryHeading', 'inquiryText', 'preparingMessage', 'finishedMessage'];
  copyKeys.forEach(key => text((program.copy || {})[key], key));
  return errors;
}

function summerSearchRecord(program) {
  const state = programState(program);
  const schedule = formatSeason(program.season);
  const text = [programDescription(program), state.isOpen ? schedule.datesWithYear + '. ' + program.season.weekdays + ', ' + schedule.hours + '.' : state.statusMessage,
    program.season.location, program.copy.introText, program.copy.topicsText].join(' ');
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return { id: 'summer-exploration-program', slug: PROGRAM_PATH + '/', title: PROGRAM_NAME, excerpt: '<p>' + escaped + '</p>' };
}

module.exports = { PROGRAM_NAME, PROGRAM_PATH, SUMMARY_MARKER, programState, formatSeason, programDescription, validateSummerProgram, summerSearchRecord };
