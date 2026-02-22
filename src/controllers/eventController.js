const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

// POST /events
const createEvent = (req, res) => {
  const { name, date, totalSeats, venue, description } = req.body;

  const event = {
    id: uuidv4(),
    name,
    date: new Date(date).toISOString(),
    venue,
    description: description || '',
    totalSeats,
    availableSeats: totalSeats,
    status: 'active', // active | cancelled
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.events.push(event);
  return res.status(201).json({ message: 'Event created successfully.', event });
};

// GET /events
const getAllEvents = (req, res) => {
  const { status } = req.query;
  let events = store.events;

  if (status) {
    if (!['active', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: "status query must be 'active' or 'cancelled'." });
    }
    events = events.filter((e) => e.status === status);
  }

  return res.json({ count: events.length, events });
};

// GET /events/:id
const getEventById = (req, res) => {
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });
  return res.json({ event });
};

// PUT /events/:id
const updateEvent = (req, res) => {
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  if (event.status === 'cancelled') {
    return res.status(400).json({ error: 'Cannot update a cancelled event.' });
  }

  const { name, date, venue, description, totalSeats } = req.body;

  if (name !== undefined) event.name = name;
  if (date !== undefined) event.date = new Date(date).toISOString();
  if (venue !== undefined) event.venue = venue;
  if (description !== undefined) event.description = description;

  if (totalSeats !== undefined) {
    const bookedSeats = event.totalSeats - event.availableSeats;
    if (totalSeats < bookedSeats) {
      return res.status(400).json({
        error: `Cannot reduce totalSeats below already booked seats (${bookedSeats}).`,
      });
    }
    event.availableSeats = totalSeats - bookedSeats;
    event.totalSeats = totalSeats;
  }

  event.updatedAt = new Date().toISOString();
  return res.json({ message: 'Event updated successfully.', event });
};

// DELETE /events/:id  (cancel event)
const cancelEvent = (req, res) => {
  const event = store.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  if (event.status === 'cancelled') {
    return res.status(400).json({ error: 'Event is already cancelled.' });
  }

  event.status = 'cancelled';
  event.updatedAt = new Date().toISOString();

  // Cancel all active bookings for this event
  const affected = store.bookings.filter(
    (b) => b.eventId === event.id && b.status === 'confirmed'
  );
  affected.forEach((b) => {
    b.status = 'cancelled';
    b.updatedAt = new Date().toISOString();
  });

  return res.json({
    message: `Event cancelled. ${affected.length} booking(s) were also cancelled.`,
    event,
  });
};

module.exports = { createEvent, getAllEvents, getEventById, updateEvent, cancelEvent };