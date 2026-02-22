/**
 * Middleware for request validation
 */

const validateCreateUser = (req, res, next) => {
  const { name, email } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'name is required and must be at least 2 characters.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

const validateCreateEvent = (req, res, next) => {
  const { name, date, totalSeats, venue } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Event name is required (min 2 characters).' });
  }

  if (!date) {
    return res.status(400).json({ error: 'Event date is required.' });
  }

  const eventDate = new Date(date);
  if (isNaN(eventDate.getTime())) {
    return res.status(400).json({ error: 'Event date must be a valid ISO date string.' });
  }

  if (eventDate <= new Date()) {
    return res.status(400).json({ error: 'Event date must be in the future.' });
  }

  if (!totalSeats || !Number.isInteger(totalSeats) || totalSeats < 1) {
    return res.status(400).json({ error: 'totalSeats must be a positive integer.' });
  }

  if (!venue || typeof venue !== 'string' || venue.trim().length < 2) {
    return res.status(400).json({ error: 'venue is required (min 2 characters).' });
  }

  req.body.name = name.trim();
  req.body.venue = venue.trim();
  next();
};

const validateUpdateEvent = (req, res, next) => {
  const { name, date, venue, totalSeats } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Event name must be at least 2 characters.' });
    }
    req.body.name = name.trim();
  }

  if (date !== undefined) {
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: 'Event date must be a valid ISO date string.' });
    }
    if (eventDate <= new Date()) {
      return res.status(400).json({ error: 'Event date must be in the future.' });
    }
  }

  if (venue !== undefined) {
    if (typeof venue !== 'string' || venue.trim().length < 2) {
      return res.status(400).json({ error: 'venue must be at least 2 characters.' });
    }
    req.body.venue = venue.trim();
  }

  if (totalSeats !== undefined) {
    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      return res.status(400).json({ error: 'totalSeats must be a positive integer.' });
    }
  }

  next();
};

const validateCreateBooking = (req, res, next) => {
  const { userId, eventId, seatsRequested } = req.body;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ error: 'userId is required.' });
  }

  if (!eventId || typeof eventId !== 'string') {
    return res.status(400).json({ error: 'eventId is required.' });
  }

  const seats = seatsRequested ?? 1;
  if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
    return res.status(400).json({ error: 'seatsRequested must be an integer between 1 and 10.' });
  }

  req.body.seatsRequested = seats;
  next();
};

module.exports = {
  validateCreateUser,
  validateCreateEvent,
  validateUpdateEvent,
  validateCreateBooking,
};