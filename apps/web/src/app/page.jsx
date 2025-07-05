"use client";

import { useEffect, useState } from "react";
import {
  Heart,
  Package,
  Calendar,
  Users,
  MapPin,
  TrendingUp,
} from "lucide-react";

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error("Error loading stats:", err));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Heart
                className="text-orange-500"
                size={32}
                fill="currentColor"
              />
              <h1 className="text-2xl font-bold text-gray-900">
                CharityConnect
              </h1>
            </div>
            <nav className="flex gap-6">
              <a
                href="/donate"
                className="text-gray-700 hover:text-orange-500 font-medium"
              >
                Donate Items
              </a>
              <a
                href="/donations"
                className="text-gray-700 hover:text-orange-500 font-medium"
              >
                Browse Donations
              </a>
              <a
                href="/events"
                className="text-gray-700 hover:text-orange-500 font-medium"
              >
                Events
              </a>
              <a
                href="/events/create"
                className="text-gray-700 hover:text-orange-500 font-medium"
              >
                Post Event
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          Connect Kindness with Those in Need
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          A platform that bridges donors and NGOs. Donate items, discover
          events, and make a real difference in your community.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/donate"
            className="bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Donate Now
          </a>
          <a
            href="/donations"
            className="bg-white text-orange-500 border-2 border-orange-500 px-8 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
          >
            Browse Donations
          </a>
        </div>
      </section>

      {/* Stats Section */}
      {stats && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-md text-center">
              <Package className="mx-auto mb-3 text-orange-500" size={40} />
              <div className="text-3xl font-bold text-gray-900">
                {stats.availableDonations}
              </div>
              <div className="text-gray-600">Available Donations</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md text-center">
              <TrendingUp className="mx-auto mb-3 text-green-500" size={40} />
              <div className="text-3xl font-bold text-gray-900">
                {stats.collectedDonations}
              </div>
              <div className="text-gray-600">Items Collected</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md text-center">
              <MapPin className="mx-auto mb-3 text-blue-500" size={40} />
              <div className="text-3xl font-bold text-gray-900">
                {stats.areasServed}
              </div>
              <div className="text-gray-600">Areas Served</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md text-center">
              <Calendar className="mx-auto mb-3 text-purple-500" size={40} />
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalEvents}
              </div>
              <div className="text-gray-600">Upcoming Events</div>
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          How It Works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="text-orange-500" size={32} />
            </div>
            <h4 className="text-xl font-semibold mb-2">
              1. Post Your Donation
            </h4>
            <p className="text-gray-600">
              List items you want to donate with details like quantity,
              location, and pickup time.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="text-green-500" size={32} />
            </div>
            <h4 className="text-xl font-semibold mb-2">2. NGOs Connect</h4>
            <p className="text-gray-600">
              Nearby NGOs browse donations and claim items they need for their
              communities.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="text-blue-500" size={32} />
            </div>
            <h4 className="text-xl font-semibold mb-2">3. Make an Impact</h4>
            <p className="text-gray-600">
              Your donations reach those in need, and you can join NGO events to
              help further.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Platform Features
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <Package className="text-orange-500 mb-4" size={32} />
              <h4 className="text-xl font-semibold mb-2">
                Easy Donation Posting
              </h4>
              <p className="text-gray-600">
                Quickly post items you want to donate with photos, descriptions,
                and pickup details.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <MapPin className="text-blue-500 mb-4" size={32} />
              <h4 className="text-xl font-semibold mb-2">
                Location-Based Matching
              </h4>
              <p className="text-gray-600">
                NGOs can find donations in their area, making collection
                efficient and timely.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <Calendar className="text-purple-500 mb-4" size={32} />
              <h4 className="text-xl font-semibold mb-2">
                NGO Events & Visits
              </h4>
              <p className="text-gray-600">
                Discover events at old age homes, child care centers, and more.
                Join and volunteer!
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <Users className="text-green-500 mb-4" size={32} />
              <h4 className="text-xl font-semibold mb-2">Community Impact</h4>
              <p className="text-gray-600">
                Track your contributions and see the real-world impact of your
                generosity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h3 className="text-3xl font-bold text-gray-900 mb-4">
          Ready to Make a Difference?
        </h3>
        <p className="text-xl text-gray-600 mb-8">
          Join our community of donors and NGOs working together to help those
          in need.
        </p>
        <a
          href="/donate"
          className="bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors inline-block"
        >
          Start Donating Today
        </a>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart size={24} fill="currentColor" />
            <span className="text-xl font-semibold">CharityConnect</span>
          </div>
          <p className="text-gray-400">
            Connecting kindness with those in need
          </p>
        </div>
      </footer>
    </div>
  );
}
// minor update 2025-07-05
