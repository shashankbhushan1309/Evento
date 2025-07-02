"use client";

import { useState, useEffect } from "react";
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle } from "lucide-react";

export default function EventDetailPage({ params }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [sectionQuantities, setSectionQuantities] = useState({});
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [params.id]);

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/event-bookings/${params.id}`);
      const data = await response.json();
      setEvent(data.event);

      if (data.event.event_type === "standing" && data.event.sections) {
        const initialQuantities = {};
        data.event.sections.forEach((section) => {
          initialQuantities[section.id] = 0;
        });
        setSectionQuantities(initialQuantities);
      }
    } catch (error) {
      console.error("Error fetching event:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seatId) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((id) => id !== seatId)
        : [...prev, seatId],
    );
  };

  const getSeatStatus = (seat) => {
    if (seat.status === "booked") return "booked";
    if (seat.status === "locked") return "locked";
    if (selectedSeats.includes(seat.id)) return "selected";
    return "available";
  };

  const getTotalTickets = () => {
    if (event.event_type === "seated") {
      return selectedSeats.length;
    } else {
      return Object.values(sectionQuantities).reduce(
        (sum, qty) => sum + qty,
        0,
      );
    }
  };

  const getTotalAmount = () => {
    return getTotalTickets() * parseFloat(event.price_per_ticket);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);

    try {
      const bookingData = {
        event_id: event.id,
        user_name: userData.name,
        user_email: userData.email,
        user_phone: userData.phone,
        redirect_url: window.location.origin,
      };

      if (event.event_type === "seated") {
        bookingData.seat_ids = selectedSeats;
      } else {
        bookingData.section_bookings = Object.entries(sectionQuantities)
          .filter(([_, qty]) => qty > 0)
          .map(([section_id, quantity]) => ({
            section_id: parseInt(section_id),
            quantity,
          }));
      }

      const response = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create booking");
      }

      const data = await response.json();

      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      alert(error.message || "Failed to create booking. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Event not found
          </h2>
          <a href="/events-booking" className="text-purple-600 hover:underline">
            Back to Events
          </a>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const organizeSeats = () => {
    if (!event.seats) return {};
    const organized = {};
    event.seats.forEach((seat) => {
      if (!organized[seat.row_label]) {
        organized[seat.row_label] = [];
      }
      organized[seat.row_label].push(seat);
    });
    return organized;
  };

  const seatsByRow = event.event_type === "seated" ? organizeSeats() : {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <a
            href="/events-booking"
            className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700"
          >
            <ArrowLeft size={20} />
            Back to Events
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
              {event.image_url && (
                <img
                  src={event.image_url}
                  alt={event.event_name}
                  className="w-full h-64 object-cover"
                />
              )}
              <div className="p-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                  {event.event_name}
                </h1>
                {event.event_description && (
                  <p className="text-gray-600 mb-6">
                    {event.event_description}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Calendar className="text-purple-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-500">Date & Time</p>
                      <p className="font-semibold">
                        {formatDate(event.event_date)}
                      </p>
                      <p className="text-sm">{event.event_time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="text-purple-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-500">Venue</p>
                      <p className="font-semibold">{event.venue}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="text-purple-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-500">Availability</p>
                      <p className="font-semibold">
                        {event.available_capacity} / {event.total_capacity}{" "}
                        tickets
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {event.event_type === "seated" && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Select Your Seats
                </h2>

                <div className="mb-6 bg-gray-100 rounded-lg p-4">
                  <div className="flex justify-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-300 rounded"></div>
                      <span className="text-sm">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-purple-600 rounded"></div>
                      <span className="text-sm">Selected</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-red-400 rounded"></div>
                      <span className="text-sm">Booked</span>
                    </div>
                  </div>
                </div>

                <div className="mb-6 text-center">
                  <div className="inline-block bg-gray-800 text-white px-8 py-2 rounded-t-lg">
                    SCREEN
                  </div>
                </div>

                <div className="space-y-4 overflow-x-auto">
                  {Object.entries(seatsByRow).map(([row, seats]) => (
                    <div key={row} className="flex items-center gap-2">
                      <div className="w-8 text-center font-bold text-gray-700">
                        {row}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {seats.map((seat) => {
                          const status = getSeatStatus(seat);
                          return (
                            <button
                              key={seat.id}
                              onClick={() => {
                                if (status === "available") {
                                  toggleSeat(seat.id);
                                }
                              }}
                              disabled={
                                status === "booked" || status === "locked"
                              }
                              className={`w-8 h-8 rounded text-xs font-semibold transition-all ${
                                status === "available"
                                  ? "bg-gray-300 hover:bg-gray-400"
                                  : status === "selected"
                                    ? "bg-purple-600 text-white"
                                    : "bg-red-400 text-white cursor-not-allowed"
                              }`}
                            >
                              {seat.seat_number}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.event_type === "standing" && event.sections && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Select Section & Quantity
                </h2>

                <div className="space-y-4">
                  {event.sections.map((section) => (
                    <div
                      key={section.id}
                      className="border-2 border-gray-200 rounded-lg p-6 hover:border-purple-300 transition-colors"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            {section.section_name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {section.available_capacity} / {section.capacity}{" "}
                            available
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className="text-sm font-medium text-gray-700">
                          Tickets:
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSectionQuantities({
                                ...sectionQuantities,
                                [section.id]: Math.max(
                                  0,
                                  (sectionQuantities[section.id] || 0) - 1,
                                ),
                              })
                            }
                            className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="0"
                            max={section.available_capacity}
                            value={sectionQuantities[section.id] || 0}
                            onChange={(e) =>
                              setSectionQuantities({
                                ...sectionQuantities,
                                [section.id]: Math.min(
                                  section.available_capacity,
                                  Math.max(0, parseInt(e.target.value) || 0),
                                ),
                              })
                            }
                            className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSectionQuantities({
                                ...sectionQuantities,
                                [section.id]: Math.min(
                                  section.available_capacity,
                                  (sectionQuantities[section.id] || 0) + 1,
                                ),
                              })
                            }
                            className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Booking Summary
              </h3>

              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tickets</span>
                  <span className="font-semibold">{getTotalTickets()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per ticket</span>
                  <span className="font-semibold">
                    ${parseFloat(event.price_per_ticket).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-purple-600">
                    ${getTotalAmount().toFixed(2)}
                  </span>
                </div>
              </div>

              {!showBookingForm && (
                <button
                  onClick={() => setShowBookingForm(true)}
                  disabled={getTotalTickets() === 0}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceed to Book
                </button>
              )}

              {showBookingForm && (
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={userData.name}
                      onChange={(e) =>
                        setUserData({ ...userData, name: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={userData.email}
                      onChange={(e) =>
                        setUserData({ ...userData, email: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={userData.phone}
                      onChange={(e) =>
                        setUserData({ ...userData, phone: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bookingLoading ? "Processing..." : "Confirm & Pay"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// minor update 2025-07-02
