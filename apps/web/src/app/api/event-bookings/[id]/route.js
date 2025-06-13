import sql from "@/app/api/utils/sql";

// Get event by ID
export async function GET(request, { params }) {
  try {
    const { id } = params;

    const eventResult = await sql`
      SELECT * FROM events_booking WHERE id = ${id}
    `;

    if (eventResult.length === 0) {
      return Response.json({ error: "Event not found" }, { status: 404 });
    }

    const event = eventResult[0];

    // Get sections if standing event
    if (event.event_type === "standing") {
      const sections = await sql`
        SELECT * FROM event_sections WHERE event_id = ${id}
      `;
      event.sections = sections;
    }

    // Get seats if seated event
    if (event.event_type === "seated") {
      const seats = await sql`
        SELECT * FROM event_seats WHERE event_id = ${id} ORDER BY row_label, seat_number
      `;
      event.seats = seats;
    }

    return Response.json({ event });
  } catch (error) {
    console.error("Error fetching event:", error);
    return Response.json({ error: "Failed to fetch event" }, { status: 500 });
  }
}

// Update event
export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status } = body;

    if (status) {
      await sql`
        UPDATE events_booking 
        SET status = ${status}
        WHERE id = ${id}
      `;
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error updating event:", error);
    return Response.json({ error: "Failed to update event" }, { status: 500 });
  }
}
// minor update 2025-06-13
