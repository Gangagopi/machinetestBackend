const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Define an auth middleware if not present (simplified for now)
const mockAuth = (req, res, next) => {
    // Inject mock user for machine test since auth middleware isn't provided
    req.user = { _id: 'mockUserId123' }; 
    next();
};

router.get('/me', mockAuth, userController.getProfile);
router.put('/me', mockAuth, userController.updateProfile);

module.exports = router;
