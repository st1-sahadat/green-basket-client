import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";
import { ProductGridSkeleton } from "@/components/shop/ProductStates";

const ShopPage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopView />
    </Suspense>
  );
};

export default ShopPage;
