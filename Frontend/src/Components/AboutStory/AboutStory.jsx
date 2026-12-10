import React, { useEffect, useRef, useState } from "react";
import "./AboutStory.css";

/* Order matters: the timeline snakes
   01 → 02 ↓ 03  (connector = arrow that leaves each card) */
const milestones = [
  {
    badge: "08 • COMMUNITY",
    title: "Creativity, Culture, and Community",
    paragraphs: [
      "We believe creativity becomes more meaningful when it brings people together.",
      "As Art & Cultures grows, we aspire to collaborate with local artists, artisans, craft makers, educators, schools, and women-led businesses. These partnerships can help us explore new ideas, celebrate diverse artistic traditions, and create opportunities for creative participation.",
      "We also aim to develop festive collections and themed activities inspired by Indian festivals, family celebrations, nature, and important occasions throughout the year.",
    ],
    note: "Our long-term ambition is to build a community where people can discover art, share ideas, learn new techniques, and inspire one another.",
    side: "Left",
    connector: "Right",
  },
  {
    badge: "09 • COMMITMENT",
    title: "Our Commitment",
    paragraphs: [
      "We are committed to building a thoughtful and enjoyable creative experience for our customers. Our priorities include:",
    ],
    bullets: [
      {
        label: "Thoughtfully selected materials",
        detail:
          "Choosing materials appropriate for the intended project and age group.",
      },
      {
        label: "Clear instructions",
        detail:
          "Helping customers understand what is included and how to use the kit.",
      },
      {
        label: "Age-appropriate experiences",
        detail:
          "Providing suitable guidance and safety information for each product.",
      },
      {
        label: "Quality and usability",
        detail:
          "Working to make our kits practical, engaging, and enjoyable to use.",
      },
      {
        label: "Creative freedom",
        detail:
          "Encouraging customers to personalize their creations rather than follow a single prescribed result.",
      },
      {
        label: "Customer feedback",
        detail:
          "Listening to our community and using feedback to improve our products and services.",
      },
    ],
    note: "Safety information will be provided according to the materials used in each kit, including relevant precautions for paints, adhesives, small decorative pieces, and MDF dust. Any claims about non-toxic, eco-friendly, or child-safe materials will be made only where supported by the appropriate product specifications or testing.",
    side: "Right",
    connector: "Down",
  },
  {
    badge: "10 • FUTURE PLANS",
    title: "Our Future Plans",
    paragraphs: [
      "Art & Cultures is a growing creative journey. We aim to expand our offerings and experiences through:",
    ],
    bullets: [
      {
        detail:
          "New DIY art and craft collections for different ages and interests.",
      },
      {
        detail: "Festival-themed and seasonal creative kits.",
      },
      {
        detail:
          "Personalized gifts, room décor, and decorative art projects.",
      },
      {
        detail:
          "Art workshops, school activities, and summer camps.",
      },
      {
        detail:
          "Customized kits for birthdays, celebrations, and corporate gifting.",
      },
      {
        detail:
          "Collaborations with artists, artisans, educators, and community partners.",
      },
      {
        detail:
          "Creative experiences that celebrate Indian art, traditions, and contemporary design.",
      },
    ],
    note: "As we grow, our focus will remain on making creativity engaging, accessible, and meaningful.",
    side: "Right",
    connector: null,
  },
];

/* Adds `true` once the element has scrolled into view */
const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

const AboutStoryCard = ({ item, index }) => {
  const [ref, inView] = useInView(0.15);

  return (
    <article
      ref={ref}
      className={[
        "AboutStory-card",
        `AboutStory-pos${index + 1}`,
        `AboutStory-from${item.side}`,
        inView ? "AboutStory-cardVisible" : "",
      ].join(" ")}
    >
      <span className="AboutStory-year">{item.badge}</span>

      <div className="AboutStory-cardBody">
        <h3 className="AboutStory-cardTitle">{item.title}</h3>

        {item.paragraphs?.map((para, pIdx) => (
          <p className="AboutStory-cardText" key={pIdx}>
            {para}
          </p>
        ))}

        {item.bullets && (
          <ul className="AboutStory-cardList">
            {item.bullets.map((bullet, bIdx) => (
              <li className="AboutStory-cardListItem" key={bIdx}>
                <span className="AboutStory-bulletDot" aria-hidden="true">
                  ✓
                </span>
                <span>
                  {bullet.label && <strong>{bullet.label}: </strong>}
                  {bullet.detail}
                </span>
              </li>
            ))}
          </ul>
        )}

        {item.note && <p className="AboutStory-cardNote">{item.note}</p>}
      </div>

      {item.connector && (
        <span
          className={`AboutStory-connector AboutStory-connector${item.connector}`}
          aria-hidden="true"
        />
      )}
    </article>
  );
};

const AboutStory = ({ data }) => {
  const activeMilestones = Array.isArray(data?.milestones) && data.milestones.length > 0 ? data.milestones : milestones;
  const [headRef, headInView] = useInView(0.25);

  return (
    <section className="AboutStory" aria-labelledby="AboutStory-heading">
      <div className="AboutStory-container">
        <header
          ref={headRef}
          className={`AboutStory-header ${
            headInView ? "AboutStory-headerVisible" : ""
          }`}
        >
          <h2 id="AboutStory-heading" className="AboutStory-title">
            Our Vision, Values &amp; Journey Ahead
          </h2>
          <span className="AboutStory-titleLine" aria-hidden="true" />
          <p className="AboutStory-intro">
            Bringing people together through Indian art, thoughtful craft
            experiences, and meaningful creative traditions.
          </p>
        </header>

        <div className="AboutStory-timeline">
          {activeMilestones.map((item, index) => (
            <AboutStoryCard key={item.badge} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutStory;