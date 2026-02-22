const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

// POST /bookings
const createBooking = (req, res) => {
  const { userId, eventId, seatsRequested } = req.body;

  // Validate user exists
  const user = store.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  // Validate event exists and is active
  const event = store.events.find((e) => e.id === eventId);
  if (!event) return res.status(404).json({ error: 'Event not found.' });
  if (event.status === 'cancelled') {
    return res.status(400).json({ error: 'Cannot book tickets for a cancelled event.' });
  }

  // Check if event date has passed
  if (new Date(event.date) <= new Date()) {
    return res.status(400).json({ error: 'Cannot book tickets for a past event.' });
  }

  // Prevent duplicate booking: user already has an active booking for this event
  const duplicate = store.bookings.find(
    (b) => b.userId === userId && b.eventId === eventId && b.status === 'confirmed'
  );
  if (duplicate) {
    return res.status(409).json({
      error: 'User already has an active booking for this event.',
      existingBookingId: duplicate.id,
    });
  }

  // Check seat availability
  if (event.availableSeats < seatsRequested) {
    return res.status(400).json({
      error: `Not enough seats available. Requested: ${seatsRequested}, Available: ${event.availableSeats}.`,
    });
  }

  // Reserve seats atomically
  event.availableSeats -= seatsRequested;
  event.updatedAt = new Date().toISOString();

  const booking = {
    id: uuidv4(),
    userId,
    eventId,
    seatsBooked: seatsRequested,
    status: 'confirmed', // confirmed | cancelled
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.bookings.push(booking);

  return res.status(201).json({
    message: 'Booking confirmed.',
    booking,
    eventAvailableSeats: event.availableSeats,
  });
};

// GET /bookings
const getAllBookings = (req, res) => {
  const { userId, eventId, status } = req.query;
  let bookings = store.bookings;

  if (userId) bookings = bookings.filter((b) => b.userId === userId);
  if (eventId) bookings = bookings.filter((b) => b.eventId === eventId);
  if (status) {
    if (!['confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: "status must be 'confirmed' or 'cancelled'." });
    }
    bookings = bookings.filter((b) => b.status === status);
  }

  return res.json({ count: bookings.length, bookings });
};

// GET /bookings/:id
const getBookingById = (req, res) => {
  const booking = store.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  const user = store.users.find((u) => u.id === booking.userId);
  const event = store.events.find((e) => e.id === booking.eventId);

  return res.json({ booking, user, event });
};

// DELETE /bookings/:id  (cancel booking)
const cancelBooking = (req, res) => {
  const booking = store.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: 'Booking is already cancelled.' });
  }

  // Restore seats to the event
  const event = store.events.find((e) => e.id === booking.eventId);
  if (event && event.status !== 'cancelled') {
    event.availableSeats += booking.seatsBooked;
    event.updatedAt = new Date().toISOString();
  }

  booking.status = 'cancelled';
  booking.updatedAt = new Date().toISOString();

  return res.json({
    message: 'Booking cancelled successfully.',
    booking,
    eventAvailableSeats: event ? event.availableSeats : null,
  });
};

module.exports = { createBooking, getAllBookings, getBookingById, cancelBooking };