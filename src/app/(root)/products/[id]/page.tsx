import { auth } from '@/lib/auth';
import { getProductById } from '@/lib/dataFatch';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import React from 'react';

const DetailsPage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
  const product = await getProductById(id);
  // If the service does not exist, show the "not found" page.
  if (!product) {
    notFound();
  }
  // Read the signed-in user on the server. "user" is undefined when nobody is signed in.
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  console.log(product);
  
    return (
        <div>

        </div>
    );
};

export default DetailsPage