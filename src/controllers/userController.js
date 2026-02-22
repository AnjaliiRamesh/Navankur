const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

// POST /users
const createUser = (req, res) => {
  const { name, email } = req.body;

  const existing = store.users.find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }

  const user = {
    id: uuidv4(),
    name,
    email,
    createdAt: new Date().toISOString(),
  };

  store.users.push(user);
  return res.status(201).json({ message: 'User created successfully.', user });
};

// GET /users
const getAllUsers = (req, res) => {
  return res.json({ count: store.users.length, users: store.users });
};

// GET /users/:id
const getUserById = (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  // Attach bookings
  const bookings = store.bookings.filter((b) => b.userId === user.id);
  return res.json({ user, bookings });
};

module.exports = { createUser, getAllUsers, getUserById };