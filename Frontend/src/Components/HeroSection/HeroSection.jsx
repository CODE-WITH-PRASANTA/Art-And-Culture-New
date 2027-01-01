import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight
} from 'react-icons/fi';
import './HeroSection.css';

// Slider image URLs
const slide1Img =
  'https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Priyanka_Svastika_Banner.webp';
const slide2Img =
  'https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Ganesha_Banner_2.webp';
const slide3Img =
  'https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/mayur.webp';
const slide4Img =
  'https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Meenakari_Elephant_Banner.webp';

const SLIDE_DURATION = 6000;

const slidesData = [
  {
    id: '01',
    image: slide1Img,
    eyebrow: 'ART & CULTURES',
    tag: 'A CREATIVE PLATFORM FOR FAMILIES',
    headingMain: 'Where imagination',
    headingItalic: 'meets your hands.',
    description:
      'Art & Cultures is a creative platform dedicated to inspiring children, families, and art enthusiasts to explore their imagination through hands-on art and DIY experiences.',
    primaryBtnText: 'Shop DIY Art Kits',
    primaryBtnLink: '/shop',
    secondaryBtnText: 'Our Story',
    secondaryBtnLink: '/about-us',
  },
  {
    id: '02',
    image: slide2Img,
    eyebrow: 'STEP AWAY FROM SCREENS',
    tag: 'HANDS-ON CREATIVITY',
    headingMain: 'Create something',
    headingItalic: 'with your own hands.',
    description:
      'In today’s digital world, children need chances to experiment with colours and develop new skills. Our thoughtfully curated DIY art kits make creativity accessible, enjoyable, and meaningful for everyone.',
    primaryBtnText: 'Explore DIY Kits',
    primaryBtnLink: '/shop',
    secondaryBtnText: 'Training & Courses',
    secondaryBtnLink: '/training-and-course',
  },
  {
    id: '03',
    image: slide3Img,
    eyebrow: 'MANY WAYS TO CREATE',
    tag: 'DIY ART KITS',
    headingMain: 'From MDF crafts',
    headingItalic: 'to mosaic masterpieces.',
    description:
      'Colourful MDF craft projects, ceramic painting, canvas art, Lippon art, Mandala designs and Mosaic creations — turning ordinary moments into memorable creative experiences.',
    primaryBtnText: 'Browse the Shop',
    primaryBtnLink: '/shop',
    secondaryBtnText: 'View Gallery',
    secondaryBtnLink: '/gallary',
  },
  {
    id: '04',
    image: slide4Img,
    eyebrow: 'OUR BELIEF',
    tag: 'MORE THAN A FINISHED PRODUCT',
    headingMain: 'Art is a journey,',
    headingItalic: 'not just a result.',
    description:
      'At Art & Cultures, we believe art is more than a finished product. It is a journey of imagination, discovery, learning, and self-expression.',
    primaryBtnText: 'Start Creating',
    primaryBtnLink: '/shop',
    secondaryBtnText: 'Read Our Blog',
    secondaryBtnLink: '/blog',
  },
];

const artForms = [
  'MDF Craft',
  'Ceramic Painting',
  'Canvas Art',
  'Lippon Art',
  'Mandala Art',
  'Mosaic Art',
];

const HeroSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalSlides = slidesData.length;

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalSlides);
  };

  const handlePrev = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + totalSlides) % totalSlides
    );
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % totalSlides);
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [currentIndex, totalSlides]);

  return (
    <section
      className="HeroSection"
      style={{
        '--slide-ms': `${SLIDE_DURATION}ms`,
      }}
      aria-roledescription="carousel"
      aria-label="Art & Cultures highlights"
    >
      {slidesData.map((slide, index) => {
        const isActive = index === currentIndex;

        return (
          <article
            key={slide.id}
            className={`HeroSection-slide ${isActive ? 'active' : ''}`}
            aria-hidden={!isActive}
          >
            {/* Slider Background Image */}
            <div
              className="HeroSection-bg"
              style={{ backgroundImage: `url(${slide.image})` }}
            />

            {/* Image Overlay */}
            <div className="HeroSection-overlay" />

            {/* Slide Content */}
            <div className="HeroSection-content">

              <div
                className="HeroSection-eyebrow HeroSection-reveal"
                style={{ '--i': 0 }}
              >
                <span className="HeroSection-eyebrowLine" />
                <span className="HeroSection-eyebrowText">
                  {slide.eyebrow}
                </span>
              </div>

              <h1 className="HeroSection-title">
                <span
                  className="HeroSection-titleMain HeroSection-reveal"
                  style={{ '--i': 1 }}
                >
                  {slide.headingMain}
                </span>

                <span
                  className="HeroSection-titleItalic HeroSection-reveal"
                  style={{ '--i': 2 }}
                >
                  {slide.headingItalic}
                </span>
              </h1>

              <span
                className="HeroSection-tag HeroSection-reveal"
                style={{ '--i': 3 }}
              >
                <span className="HeroSection-tagDot" />
                {slide.tag}
              </span>

              <p
                className="HeroSection-description HeroSection-reveal"
                style={{ '--i': 4 }}
              >
                {slide.description}
              </p>

              <div
                className="HeroSection-actions HeroSection-reveal"
                style={{ '--i': 5 }}
              >
                <Link
                  to={slide.primaryBtnLink}
                  className="HeroSection-btnPrimary"
                  tabIndex={isActive ? 0 : -1}
                >
                  <span>{slide.primaryBtnText}</span>

                  <span className="HeroSection-btnArrow">
                    <FiArrowRight />
                  </span>
                </Link>

                <Link
                  to={slide.secondaryBtnLink}
                  className="HeroSection-btnSecondary"
                  tabIndex={isActive ? 0 : -1}
                >
                  {slide.secondaryBtnText}
                </Link>
              </div>
            </div>
          </article>
        );
      })}

      {/* Slide Counter */}
      <div className="HeroSection-counter" aria-live="polite">
        <span className="HeroSection-counterCurrent">
          {slidesData[currentIndex].id}
        </span>

        <span className="HeroSection-counterTotal">
          / {String(totalSlides).padStart(2, '0')}
        </span>
      </div>

      {/* Art Forms */}
      <ul className="HeroSection-forms" aria-label="Art forms we offer">
        {artForms.map((form) => (
          <li key={form} className="HeroSection-formChip">
            {form}
          </li>
        ))}
      </ul>

      {/* Slider Controls */}
      <div className="HeroSection-controls">
        <button
          type="button"
          className="HeroSection-navBtn"
          onClick={handlePrev}
          aria-label="Previous slide"
        >
          <FiChevronLeft />
        </button>

        <div className="HeroSection-pagination">
          {slidesData.map((slide, index) => (
            <button
              type="button"
              key={slide.id}
              className={`HeroSection-dot ${
                index === currentIndex ? 'active' : ''
              }`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex}
            >
              <span className="HeroSection-dotFill" />
            </button>
          ))}
        </div>

        <button
          type="button"
          className="HeroSection-navBtn"
          onClick={handleNext}
          aria-label="Next slide"
        >
          <FiChevronRight />
        </button>
      </div>
    </section>
  );
};

export default HeroSection;