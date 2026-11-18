
import React from "react";
import "./Home.css";

import HeroSection from "../../Components/HeroSection/HeroSection";
import Collection from "../../Components/Collection/Collection";
import Essence from "../../Components/Essence/Essence";
import Artwork from "../../Components/Artwork/Artwork";
import Endeavor from "../../Components/Endeavor/Endeavor";
import ArtworkCategory from "../../Components/ArtworkCategory/ArtworkCategory";
import SpecialUs from "../../Components/SpecialUs/SpecialUs";
import Testimonial from "../../Components/Testimonial/Testimonial";
import CustomerFeedback from "../../Components/CustomerFeedback/CustomerFeedback";
import HomeBlog from "../../Components/HomeBlog/HomeBlog";
import HomeCard from "../../Components/HomeCard/HomeCard";

const Home = () => {
  return (
    <div className="home-page">
      <HeroSection />
      <Collection />
      <HomeCard/>
      <Essence />
      <Artwork />
      <Endeavor />
      <ArtworkCategory />
      <SpecialUs />
      <Testimonial />
      <CustomerFeedback />
      <HomeBlog />
    </div>
  );
};

export default Home;
