import React from "react";
import summerCamp from "../../content/summer-camp.json";

const SummerCampInquiry = () => (
  <section className="summer-inquiry" id="summer-inquiry" aria-labelledby="summer-inquiry-title">
    <div className="content">
      <p className="summer-eyebrow">Let’s explore together</p>
      <h2 id="summer-inquiry-title">Start your summer adventure</h2>
      <p>Fill out our inquiry form to learn more about Primoris Exploration Summer Day Program.</p>
      <a
        className="button primary"
        href={summerCamp.inquiryFormUrl}
      >
        Summer Program Inquiry Form
      </a>
    </div>
  </section>
);

export default SummerCampInquiry;
