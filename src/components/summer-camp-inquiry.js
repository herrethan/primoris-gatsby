import React from "react";
import summerCamp from "../../content/summer-camp.json";

const SummerCampInquiry = () => (
  <section className="summer-inquiry" id="summer-inquiry" aria-labelledby="summer-inquiry-title">
    <div className="content">
      <p className="summer-eyebrow">Let’s explore together</p>
      <h2 id="summer-inquiry-title">Start your summer adventure</h2>
      <p>Contact Kate O’Brien, Program Director, to learn more about Primoris Exploration Summer Day Camp.</p>
      <a
        className="button primary"
        href={summerCamp.inquiryFormUrl || "mailto:summer@primorisacademy.org?subject=Summer%20Exploration%202027%20Inquiry"}
      >
        {summerCamp.inquiryFormUrl ? "Summer Camp Inquiry Form" : "Email about Summer Camp"}
      </a>
      <p className="summer-contact">
        <a href="mailto:summer@primorisacademy.org">summer@primorisacademy.org</a>
        <a href="tel:+12017221000">201-722-1000</a>
      </p>
    </div>
  </section>
);

export default SummerCampInquiry;
