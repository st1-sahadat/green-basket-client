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
import { useProducts } from "@/lib/dataFatch"
import { IProduct } from "@/lib/type"
import Image from "next/image"
import Link from "next/link"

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
              <div className="relative">
                <Image
                  width={300}
                  height={300}
                  src={item.image}
                  alt={item.name}
                  unoptimized
                  className="relative z-20 aspect-16/10 w-full object-cover sm:aspect-video"
                />
                {item.discountPercent > 0 && (
                  <div
                    className="absolute top-3 left-3 z-30 rounded-full border-2 border-white/90 bg-emerald-700 px-3 py-2 text-center text-white shadow-[0_4px_14px_rgba(6,95,70,0.38)]"
                    aria-label={`${item.discountPercent}% discount`}
                  >
                    <span className="block text-base font-black leading-none">
                      {item.discountPercent}%
                    </span>
                    <span className="mt-1 block text-[9px] font-bold tracking-[0.18em] leading-none">
                      OFF
                    </span>
                  </div>
                )}
              </div>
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
                <div className="-mx-4 grid grid-cols-2 text-sm sm:-mx-6 sm:text-base">
                  <div className="inline-flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
                    <p className="text-xs font-medium text-muted-foreground">Unit</p>
                    <p className="font-semibold">{item.unit ?? "-"}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
                    <p className="text-xs font-medium text-muted-foreground">Price</p>
                    <p className="font-semibold">{item.price ?? "-"}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
                    <p className="text-xs font-medium text-muted-foreground">Discount Price</p>
                    <p className="font-semibold">
                      {item.discountPercent
                        ? (Number(item.price) - (Number(item.price) * Number(item.discountPercent)) / 100).toFixed(2)
                        : "-"}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 sm:px-6">
                    <p className="text-[12px] font-medium text-muted-foreground">Availability</p>
                    <p className="text-[12px] font-semibold">{item.availability ?? "-"}</p>
                  </div>
                </div>
              </CardHeader>
              <CardFooter className="flex flex-wrap gap-2 px-4 pb-4 sm:px-6 sm:pb-6">
                <Button variant="outline" className="flex-1">Add to Cart</Button>
                <Link
                  href={`${process.env.NEXT_PUBLIC_SERVER_URI}/products/${item._id}`}
                  className="inline-flex h-9 flex-1 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
                >
                  View Details
                </Link>
                <Button
                  variant="secondary"
                  className="w-full rounded-lg border border-emerald-600 bg-emerald-800 px-4 py-2.5 font-semibold text-white shadow-md transition-all duration-200 hover:border-emerald-800 hover:bg-emerald-800 hover:text-white hover:shadow-lg active:scale-[0.98]"
                >
                  Shop Now
                </Button>
              </CardFooter>
            </Card>
          )
        })
      )}
    </div>
  )
}

export default ProductCard
