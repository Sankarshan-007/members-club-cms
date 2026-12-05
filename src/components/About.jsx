import { useEffect, useState } from "react";
import axios from "axios";
import "../assets/css/about.css";

const PAGE_API = "http://localhost:3000/pages";

const defaultAboutContent = {
  slug: "about",

  heroTag: "WELCOME TO MEMBERCLUB",
  heroTitle: "Where The Night",
  heroHighlight: " Comes Alive.",
  heroDescription:
    "More than just a club. It's a community where music, energy and unforgettable experiences come together.",
  heroButtonText: "Discover Our Story",
  heroButtonLink: "#about-story",
  heroImage:
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3",
  heroImageTag: "FEEL THE ENERGY",
  heroImageTitle: "Make Every Night Count.",

  storyImage:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819",
  storyTag: "WHO WE ARE",
  storyTitle: "Not Just A Club. It's A",
  storyHighlight: " Feeling.",
  storyDescription:
    "MemberClub is built for people who love music, nightlife and connecting with others. We bring people together through exciting events, exclusive experiences and unforgettable memories.",
  storySecondDescription:
    "From energetic DJ nights to special member events, there's always something happening at MemberClub.",

  featureTag: "THE MEMBERCLUB EXPERIENCE",
  featureTitle: "More Than You",
  featureHighlight: " Expect.",
  features: [
    {
      number: "01",
      title: "Exclusive Events",
      description:
        "Enjoy special parties, live performances and member-only events.",
    },
    {
      number: "02",
      title: "Great Music",
      description:
        "Experience unforgettable nights with amazing music and DJs.",
    },
    {
      number: "03",
      title: "Our Community",
      description:
        "Connect with people, make friends and become part of something special.",
    },
  ],

  ctaTitle: "Ready To Join The",
  ctaHighlight: " Experience?",
  ctaDescription: "Your next unforgettable night starts here.",
  ctaButtonText: "Become A Member",
  ctaButtonLink: "/register",
};

const About = () => {
  const [aboutContent, setAboutContent] = useState(defaultAboutContent);

  useEffect(() => {
    const fetchAboutContent = async () => {
      try {
        const response = await axios.get(`${PAGE_API}?slug=about`);

        if (response.data.length > 0) {
          setAboutContent({
            ...defaultAboutContent,
            ...response.data[0],
          });
        }
      } catch (error) {
        console.error("Unable to load About page content:", error);
      }
    };

    fetchAboutContent();
  }, []);

  return (
    <main className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">
            {aboutContent.heroTag}
          </span>

          <h1>
            {aboutContent.heroTitle}
            <span>{aboutContent.heroHighlight}</span>
          </h1>

          <p>{aboutContent.heroDescription}</p>

          <a href={aboutContent.heroButtonLink} className="about-btn">
            {aboutContent.heroButtonText}
          </a>
        </div>

        <div className="about-hero-image">
          <img
            src={aboutContent.heroImage}
            alt="DJ performing at a nightclub"
          />

          <div className="image-overlay"></div>

          <div className="image-caption">
            <span>{aboutContent.heroImageTag}</span>
            <h3>{aboutContent.heroImageTitle}</h3>
          </div>
        </div>
      </section>

      {/* About Story */}
      <section className="about-story" id="about-story">
        <div className="story-image">
          <img
            src={aboutContent.storyImage}
            alt="People enjoying a live music event"
          />
        </div>

        <div className="story-content">
          <span className="section-label">
            {aboutContent.storyTag}
          </span>

          <h2>
            {aboutContent.storyTitle}
            <span>{aboutContent.storyHighlight}</span>
          </h2>

          <p>{aboutContent.storyDescription}</p>

          <p>{aboutContent.storySecondDescription}</p>
        </div>
      </section>

      {/* Features */}
      <section className="about-features">
        <div className="feature-heading">
          <span className="section-label">
            {aboutContent.featureTag}
          </span>

          <h2>
            {aboutContent.featureTitle}
            <span>{aboutContent.featureHighlight}</span>
          </h2>
        </div>

        <div className="feature-grid">
          {(aboutContent.features || []).map((feature, index) => (
            <div className="feature-card" key={index}>
              <span className="feature-number">
                {feature.number}
              </span>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <h2>
          {aboutContent.ctaTitle}
          <span>{aboutContent.ctaHighlight}</span>
        </h2>

        <p>{aboutContent.ctaDescription}</p>

        <a href={aboutContent.ctaButtonLink} className="about-btn">
          {aboutContent.ctaButtonText}
        </a>
      </section>
    </main>
  );
};

export default About;