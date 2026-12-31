import ProductDetails from "@/components/shop/ProductDetails";

const DetailsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  return <ProductDetails productId={id} />;
};

export default DetailsPage;
