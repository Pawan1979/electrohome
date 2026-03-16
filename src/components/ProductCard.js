import Image from 'next/image';
import Link from 'next/link';
import { formatPrice } from '@/lib/data';

const badgeColors = {
  'Best Seller': 'bg-green-100 text-green-700',
  'New Arrival': 'bg-blue-100 text-blue-700',
  'Top Rated': 'bg-purple-100 text-purple-700',
  'Hot Deal': 'bg-red-100 text-red-700',
  'Sale': 'bg-accent-100 text-accent-700',
  'Premium': 'bg-gray-100 text-gray-700',
  'Value Pick': 'bg-teal-100 text-teal-700',
  'Budget Pick': 'bg-yellow-100 text-yellow-700',
};

const categoryLabels = {
  electronics: 'Electronics',
  'home-appliances': 'Home Appliances',
  kitchen: 'Kitchen',
};

const categoryColors = {
  electronics: 'bg-primary-50 text-primary-700',
  'home-appliances': 'bg-green-50 text-green-700',
  kitchen: 'bg-orange-50 text-orange-700',
};

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? 'text-yellow-400' : star - 0.5 <= rating ? 'text-yellow-300' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductCard({ product }) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="card group overflow-hidden flex flex-col">
      {/* Image Container */}
      <div className="relative overflow-hidden bg-gray-100 aspect-[4/3]">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.badge && (
            <span className={`badge ${badgeColors[product.badge] || 'bg-gray-100 text-gray-700'}`}>
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="badge bg-red-500 text-white">-{discount}%</span>
          )}
        </div>
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 font-semibold text-sm px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category */}
        <span className={`badge ${categoryColors[product.category]} mb-2 self-start`}>
          {categoryLabels[product.category]}
        </span>

        {/* Name */}
        <h3 className="font-semibold text-gray-800 text-sm leading-snug mb-2 line-clamp-2 flex-1">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <StarRating rating={product.rating} />
          <span className="text-xs text-gray-500">({product.reviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        {/* CTA Button */}
        <Link
          href={`/products/${product.id}`}
          className={`block text-center text-sm font-semibold py-2.5 px-4 rounded-lg transition-all duration-200 ${
            product.inStock
              ? 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-md'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none'
          }`}
        >
          {product.inStock ? 'View Details' : 'Unavailable'}
        </Link>
      </div>
    </div>
  );
}
