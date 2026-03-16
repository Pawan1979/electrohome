import { notFound } from 'next/navigation';
import { getProductById, getRelatedProducts } from '@/lib/data';
import ProductDetailClient from './ProductDetailClient';

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(product.id, product.category);

  return <ProductDetailClient product={product} related={related} />;
}
