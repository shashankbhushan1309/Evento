import sql from "@/app/api/utils/sql";
import Stripe from "stripe";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      event_id,
      user_name,
      user_email,
      user_phone,
      seat_ids,
      section_bookings,
      redirect_url,
    } = body;

    if (
      !event_id ||
      !user_name ||
      !user_email ||
      !user_phone ||
      !redirect_url
    ) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get event details
    const eventResult = await sql`
      SELECT * FROM events_booking WHERE id = ${event_id} AND status = 'active'
    `;

    if (eventResult.length === 0) {
      return Response.json({ error: "Event not found" }, { status: 404 });
    }

    const event = eventResult[0];

    // Calculate total tickets and amount
    let total_tickets = 0;
    let booking_type = event.event_type;

    if (event.event_type === "seated" && seat_ids && seat_ids.length > 0) {
      total_tickets = seat_ids.length;

      // Check if seats are available
      const seats = await sql`
        SELECT id, status FROM event_seats 
        WHERE id = ANY(${seat_ids}) AND event_id = ${event_id}
      `;

      if (seats.length !== seat_ids.length) {
        return Response.json(
          { error: "Some seats are invalid" },
          { status: 400 },
        );
      }

      const unavailableSeats = seats.filter((s) => s.status !== "available");
      if (unavailableSeats.length > 0) {
        return Response.json(
          { error: "Some seats are no longer available" },
          { status: 400 },
        );
      }
    } else if (
      event.event_type === "standing" &&
      section_bookings &&
      section_bookings.length > 0
    ) {
      total_tickets = section_bookings.reduce(
        (sum, sb) => sum + sb.quantity,
        0,
      );

      // Check section availability
      for (const sb of section_bookings) {
        const sectionResult = await sql`
          SELECT available_capacity FROM event_sections 
          WHERE id = ${sb.section_id} AND event_id = ${event_id}
        `;

        if (sectionResult.length === 0) {
          return Response.json({ error: "Invalid section" }, { status: 400 });
        }

        if (sectionResult[0].available_capacity < sb.quantity) {
          return Response.json(
            { error: "Not enough capacity in section" },
            { status: 400 },
          );
        }
      }
    } else {
      return Response.json(
        { error: "No seats or sections selected" },
        { status: 400 },
      );
    }

    const total_amount = parseFloat(event.price_per_ticket) * total_tickets;

    // Generate booking reference
    const booking_reference =
      "BK" +
      Date.now() +
      Math.random().toString(36).substring(2, 9).toUpperCase();

    // Create booking
    const bookingResult = await sql`
      INSERT INTO bookings (
        event_id, user_name, user_email, user_phone, booking_type,
        total_tickets, total_amount, booking_reference, payment_status
      )
      VALUES (
        ${event_id}, ${user_name}, ${user_email}, ${user_phone}, ${booking_type},
        ${total_tickets}, ${total_amount}, ${booking_reference}, 'pending'
      )
      RETURNING *
    `;

    const booking = bookingResult[0];

    // Lock seats or update section capacity
    if (event.event_type === "seated") {
      // Lock seats temporarily
      await sql`
        UPDATE event_seats 
        SET status = 'locked'
        WHERE id = ANY(${seat_ids})
      `;

      // Create booking_seats records
      for (const seat_id of seat_ids) {
        await sql`
          INSERT INTO booking_seats (booking_id, seat_id)
          VALUES (${booking.id}, ${seat_id})
        `;
      }
    } else {
      // Update section capacity and create booking_sections records
      for (const sb of section_bookings) {
        await sql`
          UPDATE event_sections 
          SET available_capacity = available_capacity - ${sb.quantity}
          WHERE id = ${sb.section_id}
        `;

        await sql`
          INSERT INTO booking_sections (booking_id, section_id, quantity)
          VALUES (${booking.id}, ${sb.section_id}, ${sb.quantity})
        `;
      }
    }

    // Update event available capacity
    await sql`
      UPDATE events_booking 
      SET available_capacity = available_capacity - ${total_tickets}
      WHERE id = ${event_id}
    `;

    // Create Stripe checkout session
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.checkout.sessions.create({
      customer_email: user_email,
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${event.event_name} - ${total_tickets} ticket(s)`,
              description: `Booking Reference: ${booking_reference}`,
            },
            unit_amount: Math.round(total_amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${redirect_url}/booking-success?booking_id=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${redirect_url}/events-booking/${event_id}`,
      metadata: {
        booking_id: booking.id.toString(),
        booking_reference: booking_reference,
      },
    });

    // Update booking with payment intent
    await sql`
      UPDATE bookings 
      SET payment_intent_id = ${session.id}
      WHERE id = ${booking.id}
    `;

    return Response.json({
      booking,
      checkout_url: session.url,
    });
  } catch (error) {
    console.error("Error creating booking:", error);
    return Response.json(
      { error: "Failed to create booking" },
      { status: 500 },
    );
  }
}
// minor update 2025-07-23
