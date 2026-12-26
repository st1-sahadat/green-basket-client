import ShopView from "@/components/shop/ShopView";

const ShopPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) => {
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  return <ShopView category={rawCategory ?? null} />;
};

export default ShopPage;
