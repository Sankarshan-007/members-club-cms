import React from "react";
import "../assets/css/about.css";

const About = () => {
  return (
    <main className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">WELCOME TO MEMBERCLUB</span>

          <h1>
            Where The Night
            <span> Comes Alive.</span>
          </h1>

          <p>
            More than just a club. It's a community where music,
            energy and unforgettable experiences come together.
          </p>

          <a href="#about-story" className="about-btn">
            Discover Our Story
          </a>
        </div>

        <div className="about-hero-image">
          <img
            src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3"
            alt="DJ performing at a nightclub"
          />
          <div className="image-overlay"></div>
          <div className="image-caption">
            <span>FEEL THE ENERGY</span>
            <h3>Make Every Night Count.</h3>
          </div>
        </div>
      </section>

      {/* About Story */}
      <section className="about-story" id="about-story">
        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819"
            alt="People enjoying a live music event"
          />
        </div>

        <div className="story-content">
          <span className="section-label">WHO WE ARE</span>
          <h2>Not Just A Club. It's A <span>Feeling.</span></h2>

          <p>
            MemberClub is built for people who love music, nightlife
            and connecting with others. We bring people together
            through exciting events, exclusive experiences and
            unforgettable memories.
          </p>

          <p>
            From energetic DJ nights to special member events,
            there's always something happening at MemberClub.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="about-features">
        <div className="feature-heading">
          <span className="section-label">THE MEMBERCLUB EXPERIENCE</span>
          <h2>More Than You <span>Expect.</span></h2>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <span className="feature-number">01</span>
            <h3>Exclusive Events</h3>
            <p>Enjoy special parties, live performances and member-only events.</p>
          </div>

          <div className="feature-card">
            <span className="feature-number">02</span>
            <h3>Great Music</h3>
            <p>Experience unforgettable nights with amazing music and DJs.</p>
          </div>

          <div className="feature-card">
            <span className="feature-number">03</span>
            <h3>Our Community</h3>
            <p>Connect with people, make friends and become part of something special.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <h2>Ready To Join The <span>Experience?</span></h2>
        <p>Your next unforgettable night starts here.</p>
        <a href="/register" className="about-btn">Become A Member</a>
      </section>

    </main>
  );
};

export default About;