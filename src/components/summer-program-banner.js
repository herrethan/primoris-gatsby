import React from "react";
import program from '../../content/summer-program.json';
import { PROGRAM_NAME, PROGRAM_PATH, programState, formatSeason } from '../utils/summer-program';
import { SummerProgramPhoto } from './summer-program';

const SummerProgramBanner = ({ settings = program, resolveImage }) => {
  if (!programState(settings).showBanner) return null;
  const schedule = formatSeason(settings.season);
  return (
  <section className="summer-banner" aria-labelledby="summer-banner-title">
    <div className="content summer-banner-inner">
      <SummerProgramPhoto photo={settings.bannerPhoto} resolveImage={resolveImage} />
      <div>
        <p className="summer-eyebrow">Primoris Academy · Grades {settings.season.grades}</p>
        <h2 id="summer-banner-title">{PROGRAM_NAME} {settings.season.year}</h2>
        <p>{settings.copy.bannerDescription}</p>
        <p>{schedule.dates} · {settings.season.weekdays}, {schedule.compactHours} · {settings.season.location}</p>
        <a href={PROGRAM_PATH} className="button primary">
          Explore Summer Program
        </a>
      </div>
    </div>
  </section>
  );
};

export default SummerProgramBanner;
