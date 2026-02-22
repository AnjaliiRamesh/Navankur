const express = require('express');
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
  cancelBooking,
} = require('../controllers/bookingController');
const { validateCreateBooking } = require('../middlewares/validators');

router.post('/', validateCreateBooking, createBooking);
router.get('/', getAllBookings);
router.get('/:id', getBookingById);
router.delete('/:id', cancelBooking);

module.exports = router;