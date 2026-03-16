import Link from 'next/link';
import Image from 'next/image';

const categoryImages = {
  electronics: 'https://picsum.photos/seed/cat-electronics/600/400',
  'home-appliances': 'https://picsum.photos/seed/cat-appliances/600/400',
  kitchen: 'https://picsum.photos/seed/cat-kitchen/600/400',
};

const categoryGradients = {
  electronics: 'from-primary-900/80 to-primary-600/60',
  'home-appliances': 'from-green-900/80 to-green-600/60',
  kitchen: 'from-orange-900/80 to-orange-600/60',
};

export default function CategoryCard({ category }) {
  const image = categoryImages[category.id] || `https://picsum.photos/seed/${category.id}/600/400`;
  const gradient = categoryGradients[category.id] || 'from-gray-900/80 to-gray-600/60';

  return (
    <Link
      href={`/products?category=${category.id}`}
      className="group relative block overflow-hidden rounded-2xl aspect-[3/2] shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      {/* Background Image */}
      <Image
        src={image}
        alt={category.name}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-500"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />

      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} group-hover:opacity-90 transition-opacity duration-300`} />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center p-6">
        <div className="text-4xl mb-3 drop-shadow-lg transform group-hover:scale-110 transition-transform duration-300">
          {category.icon}
        </div>
        <h3 className="text-xl md:text-2xl font-bold mb-1 drop-shadow-md">{category.name}</h3>
        <p className="text-white/80 text-sm">{category.description}</p>
        <div className="mt-4 inline-flex items-center gap-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-colors">
          Shop Now
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
