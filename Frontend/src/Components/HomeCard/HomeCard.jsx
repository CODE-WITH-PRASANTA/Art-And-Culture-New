import React from 'react';
import './HomeCard.css';

// React Icons
import { LiaHandPaper } from 'react-icons/lia';
import { FiCheckCircle, FiTruck } from 'react-icons/fi';
import { PiUsersThreeLight } from 'react-icons/pi';

const HomeCard = () => {
  const features = [
    {
      id: 1,
      icon: <LiaHandPaper className="HomeCard-icon" />,
      title: 'CRAFTED WITH LOVE',
    },
    {
      id: 2,
      icon: <FiCheckCircle className="HomeCard-icon" />,
      title: 'QUALITY ASSURED',
    },
    {
      id: 3,
      icon: <FiTruck className="HomeCard-icon" />,
      title: 'SAME-DAY DISPATCH',
    },
    {
      id: 4,
      icon: <PiUsersThreeLight className="HomeCard-icon" />,
      title: 'CREATIVE COMMUNITY',
    },
  ];

  return (
    <section
      className="HomeCard"
      aria-label="Art & Cultures Introduction"
    >
      <div className="HomeCard-container">

        <div className="HomeCard-flourish">
          <svg
            width="140"
            height="20"
            viewBox="0 0 140 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 12C45 12 55 17 70 17C85 17 95 12 130 12"
              stroke="#D4B06A"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle
              cx="70"
              cy="11"
              r="2.5"
              stroke="#D4B06A"
              strokeWidth="1"
              fill="#FAF7F2"
            />
            <path
              d="M122 6C126 4 130 4 134 7"
              stroke="#D4B06A"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <span className="HomeCard-tagline">
          CREATIVITY, MADE TO BE EXPERIENCED
        </span>

        <h2 className="HomeCard-title">
          Where creativity comes alive <span>and culture finds expression.</span>
        </h2>

        <div className="HomeCard-descriptionWrapper">
          <p className="HomeCard-description">
            At Art &amp; Cultures, we bring this spirit into contemporary experiences — from DIY art kits and traditional art-inspired creations to hands-on activities that encourage people of all ages to explore their imagination. We believe every individual has an artist within, and every handmade creation is an opportunity to learn, express, connect, and share.
          </p>
          <p className="HomeCard-description">
            Our endeavor is to bring traditional inspiration and modern creativity closer together, making art an experience that families can enjoy, children can learn from, and communities can celebrate.
          </p>
        </div>

        <div className="HomeCard-featuresGrid">
          {features.map((item) => (
            <div key={item.id} className="HomeCard-featureCard">
              <div className="HomeCard-iconCircle">
                {item.icon}
              </div>
              <h3 className="HomeCard-featureTitle">
                {item.title}
              </h3>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HomeCard;