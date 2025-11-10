import React from "react";
import Banner from "../components/home/Banner";
import Categories from "../components/home/Categories";
import Experiance from "../components/home/Experiance";
import Collection from "../components/home/Collections";

const Home = () => {
  return (
    <main className="-mt-1 sm:mt-0">
      <Banner />
      <Categories />
      <Collection />
      <Experiance />
    </main>
  );
};

export default Home;
