const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper to generate access and refresh tokens
function generateTokens(user) {
  const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
  
  const accessToken = jwt.sign(
    payload,
    process.env.JWT_SECRET || 'smarttrip_jwt_secret_key_12345',
    { expiresIn: '15m' }
  );
  
  const refreshToken = jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET || 'smarttrip_jwt_refresh_secret_key_12345',
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
}

// Verify Google Token (with mock support for development environment)
async function verifyGoogleToken(token) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const isMock = !clientId || clientId.startsWith('your_google_client_id') || token.startsWith('mock_');

  if (isMock) {
    console.log('Using mock Google token verification...');
    // Decode token or return mock payload for development
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
        return {
          email: payload.email,
          name: payload.name || payload.email.split('@')[0],
          sub: payload.sub || 'mock_google_id_' + Date.now(),
        };
      }
    } catch (e) {
      // Ignored, proceed to default mock
    }
    
    // Default mock response if token is not a readable JWT
    return {
      email: 'google_user@smarttrip.com',
      name: 'Google Traveler',
      sub: 'mock_google_id_101010101',
    };
  }

  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: clientId,
  });
  return ticket.getPayload();
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    // Check if email already exists
    const checkEmail = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role, profile_image, created_at',
      [name, email, hashedPassword]
    );

    const user = result.rows[0];
    const { accessToken, refreshToken } = generateTokens(user);

    res.status(201).json({
      message: 'User registered successfully',
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Database error occurred during registration' });
  }
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    // Check for user
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = result.rows[0];

    // For accounts created via Google OAuth with no password set
    if (!user.password) {
      return res.status(400).json({ message: 'This account was created via Google Sign-In. Please sign in using Google.' });
    }

    // Verify password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    // Don't send password in user payload
    delete user.password;

    res.json({
      message: 'Login successful',
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Database error occurred during login' });
  }
}

// POST /api/auth/refresh
async function refreshToken(req, res) {
  const { refreshToken: token } = req.body;

  if (!token) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  try {
    jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'smarttrip_jwt_refresh_secret_key_12345', async (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid or expired refresh token' });
      }

      // Check user exists in database
      const result = await query('SELECT id, name, email FROM users WHERE id = $1', [decoded.id]);
      if (result.rows.length === 0) {
        return res.status(403).json({ message: 'User no longer exists' });
      }

      const user = result.rows[0];
      const { accessToken } = generateTokens(user);

      res.json({ accessToken });
    });
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(500).json({ message: 'Server error processing token refresh' });
  }
}

// POST /api/auth/google
async function googleLogin(req, res) {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ message: 'Google credential token required' });
  }

  try {
    const payload = await verifyGoogleToken(credential);
    const { email, name, sub: google_id } = payload;

    // Check if user exists by google_id
    let result = await query('SELECT * FROM users WHERE google_id = $1', [google_id]);
    let user;

    if (result.rows.length > 0) {
      user = result.rows[0];
    } else {
      // Check if user exists by email (created via regular registration)
      result = await query('SELECT * FROM users WHERE email = $1', [email]);
      
      if (result.rows.length > 0) {
        user = result.rows[0];
        // Link google_id
        await query('UPDATE users SET google_id = $1 WHERE id = $2', [google_id, user.id]);
        user.google_id = google_id;
      } else {
        // Create new account
        const newUserRes = await query(
          'INSERT INTO users (name, email, google_id) VALUES ($1, $2, $3) RETURNING *',
          [name, email, google_id]
        );
        user = newUserRes.rows[0];
      }
    }

    const { accessToken, refreshToken } = generateTokens(user);
    delete user.password;

    res.json({
      message: 'Google login successful',
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Google login error:', err);
    res.status(500).json({ message: 'Google authentication failed' });
  }
}

// GET /api/users/profile
async function getProfile(req, res) {
  try {
    const result = await query(
      'SELECT id, name, email, google_id, role, profile_image, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Database error fetching user profile' });
  }
}

// DELETE /api/auth/profile
async function deleteProfile(req, res) {
  try {
    const result = await query(
      'DELETE FROM users WHERE id = $1 RETURNING id, name, email',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    res.json({
      message: 'Profile deleted successfully',
      user: result.rows[0]
    });
  } catch (err) {
    console.error('Delete profile error:', err);
    res.status(500).json({ message: 'Database error deleting user profile' });
  }
}

// PUT /api/auth/profile
async function updateProfile(req, res) {
  const { name, email, password, profile_image } = req.body;
  const userId = req.user.id;

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required' });
  }

  try {
    // Check if email already exists for another user
    const checkEmail = await query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, userId]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email already in use by another account' });
    }

    let result;
    if (password && password.trim() !== '') {
      // Hash password if provided
      const hashedPassword = await bcrypt.hash(password, 10);
      result = await query(
        'UPDATE users SET name = $1, email = $2, password = $3, profile_image = $4 WHERE id = $5 RETURNING id, name, email, role, profile_image, created_at',
        [name, email, hashedPassword, profile_image, userId]
      );
    } else {
      result = await query(
        'UPDATE users SET name = $1, email = $2, profile_image = $3 WHERE id = $4 RETURNING id, name, email, role, profile_image, created_at',
        [name, email, profile_image, userId]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updatedUser = result.rows[0];
    const { accessToken, refreshToken } = generateTokens(updatedUser);

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Database error occurred while updating profile' });
  }
}

module.exports = {
  register,
  login,
  refreshToken,
  googleLogin,
  getProfile,
  deleteProfile,
  updateProfile,
};
