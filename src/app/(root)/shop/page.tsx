import ProductCard from '@/components/ShopPage/ProductCard';
import React from 'react';

const ShopPage = () => {
    return (
        <>
            {/* <AllProduct /> */}

            <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                    Shop Fresh &amp; Everyday Essentials
                </h1>
                <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
                    Explore fresh fruits, quality cosmetics, and daily monohori products at the best prices. Handpicked for your family, delivered with care from GreenBasket.
                </p>
            </div>

            <ProductCard />
        </>
    );
};

export default ShopPage;