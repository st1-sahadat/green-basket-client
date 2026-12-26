"use client";

import { useProducts } from "@/lib/dataFatch/allProducts";
import FeaturedProducts from "./FeaturedProducts";
import SpecialOffers from "./SpecialOffers";
import WhyChooseGreenBasket from "./WhyChooseGreenBasket";
import ShopByCategory from "./ShopByCategory";
import HowItWorks from "./HowItWorks";

const HomeSections = () => {
  const { products, loading, error } = useProducts();

  return (
    <>
      <FeaturedProducts products={products} loading={loading} error={error} />
      <SpecialOffers products={products} loading={loading} error={error} />
      <WhyChooseGreenBasket />
      <ShopByCategory />
      <HowItWorks />
    </>
  );
};

export default HomeSections;
