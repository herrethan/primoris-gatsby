import React from 'react';
import CMS from 'netlify-cms-app';
import baseConfig from '../../static/admin/config.yml';
import savedProgram from '../../content/summer-program.json';
import { SummerProgramBody } from '../components/summer-program';
import SummerProgramBanner from '../components/summer-program-banner';
import SummerProgramInquiry from '../components/summer-program-inquiry';
import { validateSummerProgram, programState } from '../utils/summer-program';
import { isSummerCmsPreview, cmsConfiguration } from './summer-preview';
import '../styles/colors.css';
import '../styles/elements.css';
import '../styles/page.css';
import '../styles/buttons.css';
import '../styles/summer-program.css';
import './preview.css';

const SummerProgramPreview = ({ entry, getAsset }) => {
  const draft = entry.getIn(['data']).toJS();
  const program = {
    ...savedProgram, ...draft,
    season: { ...savedProgram.season, ...draft.season },
    copy: { ...savedProgram.copy, ...draft.copy },
    bannerPhoto: { ...savedProgram.bannerPhoto, ...draft.bannerPhoto },
    heroPhoto: { ...savedProgram.heroPhoto, ...draft.heroPhoto },
    gallery: (draft.gallery || savedProgram.gallery).map((photo, index) => ({ ...savedProgram.gallery[index % 4], ...photo })),
  };
  const problems = validateSummerProgram(program);
  const resolveImage = path => {
    try { return String(getAsset(path) || path); } catch (error) { return path; }
  };
  return <div className="summer-cms-preview">
    {problems.length > 0 && <aside className="summer-cms-notice"><strong>Before publishing</strong><ul>{problems.map(message => <li key={message}>{message}</li>)}</ul></aside>}
    <p className="summer-cms-label">Homepage banner</p>
    {programState(program).showBanner ? <SummerProgramBanner settings={program} resolveImage={resolveImage} /> : <p className="summer-cms-notice">The homepage banner is hidden with these settings.</p>}
    <p className="summer-cms-label">Program page</p>
    <main className="content"><SummerProgramBody program={program} resolveImage={resolveImage} /></main>
    <SummerProgramInquiry program={program} />
  </div>;
};

CMS.registerPreviewTemplate('summer-program', SummerProgramPreview);
CMS.registerEventListener({
  name: 'preSave',
  handler: ({ entry }) => {
    const data = entry.get('data');
    if (entry.get('path') === 'content/summer-program.json' || data.has('season')) {
      const errors = validateSummerProgram(data.toJS());
      if (errors.length) throw new Error('Please review the Summer Program settings:\n' + errors.join('\n'));
    }
    return data;
  },
});

function writePreviewFile(path, content) {
  const parts = path.split('/');
  let tree = window.repoFiles;
  parts.slice(0, -1).forEach(part => { tree[part] = tree[part] || {}; tree = tree[part]; });
  tree[parts[parts.length - 1]] = { path, content };
}

async function initializeCms() {
  const preview = isSummerCmsPreview(window.location);
  if (preview) {
    window.repoFiles = {};
    window.repoFilesUnpublished = [];
    writePreviewFile('content/summer-program.json', JSON.stringify(savedProgram, null, 2));
    const photos = [savedProgram.bannerPhoto, savedProgram.heroPhoto, ...savedProgram.gallery];
    await Promise.allSettled(photos.map(async photo => {
      const response = await fetch(photo.image);
      if (!response.ok) throw new Error('Could not load preview photo');
      const blob = await response.blob();
      const path = 'static' + photo.image;
      const fileObj = new File([blob], path.split('/').pop(), { type: blob.type });
      writePreviewFile(path, { path, fileObj, toString: () => photo.image });
    }));
    const notice = document.createElement('aside');
    notice.textContent = 'CMS preview: changes are temporary and will reset when you reload.';
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'position:fixed;bottom:12px;left:12px;max-width:300px;padding:12px 16px;background:#17523b;color:white;font:14px/1.5 Arial,sans-serif;border-radius:6px;z-index:99999;pointer-events:none';
    document.body.appendChild(notice);
  }
  CMS.init({ config: cmsConfiguration(baseConfig, preview) });
}

initializeCms();
