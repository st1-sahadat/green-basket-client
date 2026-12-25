"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import useProducts from "@/lib/dataFatch"
import { IProduct } from "@/lib/type"
import Image from "next/image"

const ProductCard = () => {
  const { products, loading, error } = useProducts()

  if (loading) return <p>Loading products...</p>
  if (error) return <p>{error}</p>

  return (
    <div className="container mx-auto grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        products.map((item: IProduct, index: number) => {

          return (
            <Card
              key={item._id || index}
              className="relative mx-auto w-full max-w-88 overflow-hidden pt-0 sm:max-w-sm"
            >
              <Image
                width={300}
                height={300}
                src={item.image}
                alt={item.name}
                unoptimized
                className="relative z-20 aspect-16/10 w-full object-cover sm:aspect-video"
              />
              <CardHeader className="gap-2 px-4 sm:px-6">
                <CardAction>
                  <Badge variant="secondary">{item.category}</Badge>
                </CardAction>
                <CardTitle className="text-lg sm:text-xl">{item.name}</CardTitle>
                {item.description && (
                  <CardDescription className="text-sm">
                    {item.description}
                  </CardDescription>
                )}
                <div className="grid grid-cols-2 gap-2 pt-2 text-sm sm:text-base">
                  <p className="rounded-md bg-muted px-2 py-1.5">
                    <span className="font-medium">Unit:</span>{" "}
                    {(item as IProduct & { unit?: string | number }).unit ?? "-"}
                  </p>
                  <p className="rounded-md bg-muted px-2 py-1.5">
                    <span className="font-medium">Price:</span>{" "}
                    {(item as IProduct & { price?: string | number }).price ?? "-"}
                  </p>
                  <p className="rounded-md bg-muted px-2 py-1.5">
                    <span className="font-medium">Discount:</span>{" "}
                    {(item as IProduct & { discount?: string | number }).discount ?? "-"}
                  </p>
                  <p className="rounded-md bg-muted px-2 py-1.5">
                    <span className="font-medium">Availability:</span>{" "}
                    {(item as IProduct & { availability?: string | boolean }).availability ?? "-"}
                  </p>
                </div>
              </CardHeader>
              <CardFooter className="px-4 pb-4 sm:px-6 sm:pb-6">
                <Button className="w-full">View Details</Button>
              </CardFooter>
            </Card>
          )
        })
      )}
    </div>
  )
}

export default ProductCard
