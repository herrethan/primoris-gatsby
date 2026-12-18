import React from 'react';
import { PROGRAM_NAME, PROGRAM_PATH, programState, formatSeason, programDescription } from '../utils/summer-program';

export const SummerProgramPhoto = ({ photo, resolveImage = image => image, eager = false }) => (
  <img src={resolveImage(photo.image)} alt={photo.alt} width="1200" height="900"
    style={{ objectPosition: `50% ${photo.focusY}%` }} loading={eager ? 'eager' : 'lazy'} />
);

export const SummerProgramBody = ({ program, resolveImage }) => {
  const { season, copy } = program;
  const state = programState(program);
  const schedule = formatSeason(season);
  return (
    <>
      <section className="summer-hero" aria-labelledby="summer-title">
        <div>
          <p className="summer-eyebrow">Primoris Academy{state.isOpen ? ' · Summer ' + season.year : ''}</p>
          <h1 id="summer-title">{copy.heroHeading}</h1>
          <p className="summer-lead">{PROGRAM_NAME}</p>
          <p>{programDescription(program)}</p>
          {state.canInquire && <a className="button primary" href="#summer-inquiry">{state.isOpen ? 'Inquire about Summer Program' : 'Ask about Summer Exploration'}</a>}
        </div>
        <SummerProgramPhoto photo={program.heroPhoto} resolveImage={resolveImage} eager />
      </section>
      {!state.isOpen && <section className="summer-status" aria-labelledby="summer-status-title">
        <h2 id="summer-status-title">{state.statusLabel}</h2>
        <p>{state.statusMessage}</p>
      </section>}
      <dl className="summer-details" aria-label="Program at a glance">
        <div><dt>Who</dt><dd>Grades {season.grades}</dd></div>
        {state.isOpen && <div><dt>When</dt><dd>{schedule.datesWithYear}<span>{schedule.sessions}</span></dd></div>}
        {state.isOpen && <div><dt>Hours</dt><dd>{schedule.hours}<span>{season.weekdays}</span></dd></div>}
        <div><dt>Where</dt><dd>{season.location}<span>Primoris Academy</span></dd></div>
      </dl>
      <section className="summer-intro" aria-labelledby="summer-discover">
        <h2 id="summer-discover">{copy.introHeading}</h2>
        <p>{copy.introText}</p><p>{copy.topicsText}</p>
      </section>
      <div className="summer-gallery">
        {program.gallery.map((photo, index) => <figure key={index}>
          <SummerProgramPhoto photo={photo} resolveImage={resolveImage} />
          <figcaption>{photo.caption}</figcaption>
        </figure>)}
      </div>
      <section className="summer-about" aria-labelledby="summer-school">
        <h2 id="summer-school">{copy.aboutHeading}</h2><p>{copy.aboutText}</p>
      </section>
    </>
  );
};

export const SummerProgramSummary = ({ program }) => {
  const state = programState(program);
  const schedule = formatSeason(program.season);
  return <div className="row summer-summary">
    <div className="column medium-6">
      <h3>Summer Program{state.isOpen ? ' ' + program.season.year : ''}</h3>
      <p>{programDescription(program)}</p>
      <p>{state.isOpen ? `${schedule.sessions}, ${schedule.datesWithYear}, in ${program.season.location}. ${program.season.weekdays}, ${schedule.hours}.` : state.statusMessage}</p>
      <a href={PROGRAM_PATH} className="button primary">Explore Summer Program</a>
    </div>
    <div className="column medium-6"><SummerProgramPhoto photo={program.heroPhoto} /></div>
  </div>;
};
