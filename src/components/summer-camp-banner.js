import React from "react";
import { Link } from "gatsby";

const SummerCampBanner = () => (
  <section className="summer-banner" aria-labelledby="summer-banner-title">
    <div className="content summer-banner-inner">
      <img
        src="/img/summer-camp/IMG_1474.jpg"
        alt="Two students measuring and pouring liquid during a science experiment"
        width="1200"
        height="900"
        loading="lazy"
      />
      <div>
        <p className="summer-eyebrow">Primoris Academy · Grades K–6</p>
        <h2 id="summer-banner-title">Primoris Summer Exploration Program 2027</h2>
        <p>Hands-on exploration in STEM, Humanities, the Arts, and more.</p>
        <p>July 5–August 6 · Monday–Friday, 9am–3pm · Paramus, NJ</p>
        <Link to="/programs/summer-exploration" className="button primary">
          Explore Summer Program
        </Link>
      </div>
    </div>
  </section>
);

export default SummerCampBanner;
