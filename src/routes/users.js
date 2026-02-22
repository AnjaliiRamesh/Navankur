const express = require('express');
const router = express.Router();
const { createUser, getAllUsers, getUserById } = require('../controllers/userController');
const { validateCreateUser } = require('../middlewares/validators');

router.post('/', validateCreateUser, createUser);
router.get('/', getAllUsers);
router.get('/:id', getUserById);


module.exports = router;

