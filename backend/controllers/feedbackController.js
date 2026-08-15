const { query } = require('../db');

// POST /api/feedbacks
async function submitFeedback(req, res) {
  const { rating, comment, type, trip_id } = req.body;
  const userId = req.user.id;

  if (rating === undefined || rating === null) {
    return res.status(400).json({ message: 'Rating is required' });
  }

  const numericRating = parseInt(rating, 10);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  const feedbackType = (type === 'trip' && trip_id) ? 'trip' : 'website';
  const targetTripId = feedbackType === 'trip' ? parseInt(trip_id, 10) : null;

  try {
    const result = await query(
      `INSERT INTO feedbacks (user_id, rating, comment, type, trip_id) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, user_id, rating, comment, type, trip_id, created_at`,
      [userId, numericRating, comment || '', feedbackType, targetTripId]
    );

    const userRes = await query('SELECT name, profile_image FROM users WHERE id = $1', [userId]);
    const userObj = userRes.rows[0] || {};

    res.status(201).json({
      message: `${feedbackType === 'trip' ? 'Trip review' : 'Website feedback'} submitted successfully!`,
      feedback: {
        ...result.rows[0],
        name: userObj.name || 'Traveler',
        profile_image: userObj.profile_image
      },
    });
  } catch (err) {
    console.error('Submit feedback error:', err);
    res.status(500).json({ message: 'Database error occurred while submitting feedback' });
  }
}

// GET /api/feedbacks
async function getAllFeedbacks(req, res) {
  const { type, trip_id } = req.query;

  try {
    let sql = `
      SELECT f.id, f.rating, f.comment, f.type, f.trip_id, f.created_at, u.name, u.profile_image
      FROM feedbacks f
      JOIN users u ON f.user_id = u.id
    `;
    const params = [];
    let paramIdx = 1;

    if (type) {
      sql += ` WHERE f.type = $${paramIdx}`;
      params.push(type);
      paramIdx++;
    }

    if (trip_id) {
      sql += params.length === 0 ? ` WHERE f.trip_id = $${paramIdx}` : ` AND f.trip_id = $${paramIdx}`;
      params.push(parseInt(trip_id, 10));
      paramIdx++;
    }

    sql += ' ORDER BY f.created_at DESC';

    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get feedbacks error:', err);
    res.status(500).json({ message: 'Database error occurred while fetching feedbacks' });
  }
}

module.exports = {
  submitFeedback,
  getAllFeedbacks,
};
