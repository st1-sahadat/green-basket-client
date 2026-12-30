import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";
import { ProductGridSkeleton } from "@/components/shop/ProductStates";

type ShopPageProps = {
  params: Promise<Record<string, string | string[] | undefined>>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const getFirstValue = (
  value: string | string[] | undefined,
): string | undefined => (Array.isArray(value) ? value[0] : value);

const parsePage = (value: string | undefined): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

const ShopPage = async ({ params, searchParams }: ShopPageProps) => {
  const [, query] = await Promise.all([params, searchParams]);
  const initialPage = parsePage(getFirstValue(query.page));

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopView initialPage={initialPage} />
    </Suspense>
  );
};

export default ShopPage;
