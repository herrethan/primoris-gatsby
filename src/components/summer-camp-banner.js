import React from "react";
import { Link } from "gatsby";

const SummerCampBanner = () => (
  <section className="summer-banner" aria-labelledby="summer-banner-title">
    <div className="content summer-banner-inner">
      <img
        src="/img/summer-camp/painting-together.jpg"
        alt="Students exploring watercolor painting"
        width="640"
        height="480"
        loading="lazy"
      />
      <div>
        <p className="summer-eyebrow">Summer Camp 2027 · Grades K–6</p>
        <h2 id="summer-banner-title">A summer of curiosity starts here.</h2>
        <p>Hands-on exploration in STEM, Humanities, the Arts, and more.</p>
        <p>July 5–August 6 · Monday–Friday, 9am–3pm · Paramus, NJ</p>
        <Link to="/programs/summer-camp" className="button primary">
          Explore Summer Camp
        </Link>
      </div>
    </div>
  </section>
);

export default SummerCampBanner;
