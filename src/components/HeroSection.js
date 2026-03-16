import Link from 'next/link';
import Image from 'next/image';

export default function HeroSection() {
  return (
    <section className="relative min-h-[560px] md:min-h-[640px] overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center">
      {/* Background Image with overlay */}
      <div className="absolute inset-0">
        <Image
          src="https://picsum.photos/seed/hero-electronics/1600/900"
          alt="Electronics store banner"
          fill
          className="object-cover opacity-20"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/90 via-primary-800/70 to-transparent" />
      </div>

      {/* Decorative circles */}
      <div className="absolute top-10 right-10 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/3 w-48 h-48 bg-primary-400/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 w-full">
        <div className="max-w-2xl">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 bg-accent-400 rounded-full animate-pulse"></span>
            New Arrivals Available Now
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5 text-balance">
            Premium Tech &amp;{' '}
            <span className="text-accent-400">Home Essentials</span>
            <br className="hidden sm:block" /> at Your Doorstep
          </h1>

          <p className="text-primary-100 text-base md:text-lg leading-relaxed mb-8 max-w-lg">
            Discover the latest electronics, smart home appliances, and kitchen gadgets. Top brands, best prices, and fast delivery across India.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-7 py-3.5 rounded-xl text-sm md:text-base transition-all duration-200 shadow-lg hover:shadow-accent-500/30 hover:-translate-y-0.5"
            >
              Shop All Products
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <Link
              href="/products?category=electronics"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold px-7 py-3.5 rounded-xl text-sm md:text-base transition-all duration-200 hover:-translate-y-0.5"
            >
              Explore Electronics
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-10 flex flex-wrap gap-6">
            {[
              { value: '500+', label: 'Products' },
              { value: '50K+', label: 'Happy Customers' },
              { value: '100%', label: 'Genuine Brands' },
            ].map((stat) => (
              <div key={stat.label} className="text-center sm:text-left">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-primary-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
