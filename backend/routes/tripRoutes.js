const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const { authenticateToken } = require('../middleware/auth');

router.post('/generate', authenticateToken, tripController.generateItinerary);
router.post('/', authenticateToken, tripController.saveTrip);
router.get('/', authenticateToken, tripController.getUserTrips);
router.get('/:id', authenticateToken, tripController.getTripById);
router.put('/:id', authenticateToken, tripController.updateTrip);
router.delete('/:id', authenticateToken, tripController.deleteTrip);
router.post('/:id/duplicate', authenticateToken, tripController.duplicateTrip);

module.exports = router;
