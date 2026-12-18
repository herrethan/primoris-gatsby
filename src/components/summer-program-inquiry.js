import React from "react";
import savedProgram from "../../content/summer-program.json";
import { programState } from '../utils/summer-program';

const SummerProgramInquiry = ({ program = savedProgram }) => {
  const state = programState(program);
  if (!state.canInquire) return null;
  return (
  <section className="summer-inquiry" id="summer-inquiry" aria-labelledby="summer-inquiry-title">
    <div className="content">
      <p className="summer-eyebrow">{program.copy.inquiryEyebrow}</p>
      <h2 id="summer-inquiry-title">{program.copy.inquiryHeading}</h2>
      <p>{program.copy.inquiryText}</p>
      <a
        className="button primary"
        href={program.inquiryFormUrl}
      >
        {state.isOpen ? 'Summer Program Inquiry Form' : 'General Program Inquiry Form'}
      </a>
    </div>
  </section>
  );
};

export default SummerProgramInquiry;
