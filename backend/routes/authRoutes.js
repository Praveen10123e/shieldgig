const express = require('express');
const { googleLogin, updateProfile, getProfile, register, login } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/google-login', googleLogin);
router.post('/register', register);
router.post('/login', login);
router.post('/update-profile', protect, updateProfile);
router.get('/profile', protect, getProfile);

module.exports = router;
