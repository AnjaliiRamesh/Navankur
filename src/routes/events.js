const express = require('express');
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  cancelEvent,
} = require('../controllers/eventController');
const { validateCreateEvent, validateUpdateEvent } = require('../middlewares/validators');

router.post('/', validateCreateEvent, createEvent);
router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.put('/:id', validateUpdateEvent, updateEvent);
router.delete('/:id', cancelEvent);

module.exports = router;