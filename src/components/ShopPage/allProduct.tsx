// 'use client'
// import { IProduct } from '@/lib/type';
// import Image from 'next/image';
// import { useEffect, useState } from 'react';


// const AllProduct = () => {
//     const [products, setProducts] = useState<IProduct[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState('');

//     useEffect(() => {
//         const fetchProducts = async () => {
//             try {
//                 const response = await fetch('http://localhost:5000/api/v1/products');

//                 if (!response.ok) {
//                     throw new Error(`Failed to fetch products (${response.status})`);
//                 }

//                 const result = await response.json();
//                 const productList = Array.isArray(result)
//                     ? result
//                     : Array.isArray(result?.data)
//                         ? result.data
//                         : Array.isArray(result?.data?.products)
//                             ? result.data.products
//                             : Array.isArray(result?.products)
//                                 ? result.products
//                                 : [];

//                 setProducts(productList);
//             } catch (err) {
//                 setError(err instanceof Error ? err.message : 'Something went wrong');
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchProducts();
//     }, []);

//     if (loading) return <p>Loading products...</p>;
//     if (error) return <p>{error}</p>;

//     return (
//         <div>
//             {products.length === 0 ? (
//                 <p>No products found.</p>
//             ) : (
//                 products.map((product, index) => {
//                     const productImage = product.image || product.imageUrl;

//                     return (
//                         <div key={product._id ?? product.id ?? index}>
//                             {productImage && (
//                                 <Image
//                                     src={productImage}
//                                     alt={product.name || product.title || 'Product'}
//                                     style={{ width: '150px', height: '150px', objectFit: 'cover' }}
//                                     width={300}
//                                     height={300}
//                                 />
//                             )}
//                             <h3>{product.name || product.title || 'Unnamed Product'}</h3>
//                             {product.category && <p>{product.category}</p>}
//                             {product.price !== undefined && <p>${product.price}</p>}
//                         </div>
//                     );
//                 })
//             )}
//         </div>
//     );
// };

// export default AllProduct;