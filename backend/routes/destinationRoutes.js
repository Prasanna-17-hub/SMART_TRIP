const express = require('express');
const router = express.Router();
const destinationController = require('../controllers/destinationController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/search', authenticateToken, destinationController.searchDestination);
router.get('/weather', authenticateToken, destinationController.getWeatherForecast);
router.get('/', authenticateToken, destinationController.getDestinations);
router.post('/', authenticateToken, requireAdmin, destinationController.createDestination);
router.delete('/:id', authenticateToken, requireAdmin, destinationController.deleteDestination);
router.get('/:id/attractions', authenticateToken, destinationController.getAttractionsByDestination);
router.post('/:id/attractions', authenticateToken, requireAdmin, destinationController.createAttraction);
router.delete('/:id/attractions/:attrId', authenticateToken, requireAdmin, destinationController.deleteAttraction);

module.exports = router;
