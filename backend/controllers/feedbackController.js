const { query } = require('../db');

// POST /api/feedbacks
async function submitFeedback(req, res) {
  const { rating, comment } = req.body;
  const userId = req.user.id;

  if (rating === undefined || rating === null) {
    return res.status(400).json({ message: 'Rating is required' });
  }

  const numericRating = parseInt(rating, 10);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  try {
    const result = await query(
      'INSERT INTO feedbacks (user_id, rating, comment) VALUES ($1, $2, $3) RETURNING id, rating, comment, created_at',
      [userId, numericRating, comment || '']
    );

    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedback: result.rows[0],
    });
  } catch (err) {
    console.error('Submit feedback error:', err);
    res.status(500).json({ message: 'Database error occurred while submitting feedback' });
  }
}

// GET /api/feedbacks
async function getAllFeedbacks(req, res) {
  try {
    const result = await query(`
      SELECT f.id, f.rating, f.comment, f.created_at, u.name
      FROM feedbacks f
      JOIN users u ON f.user_id = u.id
      ORDER BY f.created_at DESC
    `);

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
