'use client';

import { useState } from 'react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail('');
    }
  };

  return (
    <section className="py-14 bg-gray-50 border-t border-gray-100">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Stay in the Loop</h2>
        <p className="text-gray-500 mb-6 text-sm md:text-base">Subscribe for exclusive deals, new arrivals, and tech news.</p>
        {submitted ? (
          <p className="text-green-600 font-semibold">Thanks for subscribing!</p>
        ) : (
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>
        )}
        <p className="text-gray-400 text-xs mt-3">No spam. Unsubscribe anytime.</p>
      </div>
    </section>
  );
}
