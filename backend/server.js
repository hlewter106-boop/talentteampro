const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Ensure port is properly set
if (!PORT) {
  console.error('PORT environment variable is not set');
  process.exit(1);
}

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Only allow image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Middleware

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      FRONTEND_URL,
      'http://localhost:5173',
      'http://localhost:4173',
      'https://entertainment-manage-212r.bolt.host',
      // Add your production frontend URLs here
    ];
    
    // In development, allow any localhost origin
    if (NODE_ENV === 'development' && origin.includes('localhost')) {
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-User-Id', 'X-Session-Id'],
};

app.use(cors(corsOptions));
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Encryption utilities
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // GCM recommended IV length
const TAG_LENGTH = 16;

function encrypt(text) {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipherGCM(ALGORITHM, ENCRYPTION_KEY, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

function decrypt(text) {
  try {
    const textParts = text.split(':');
    if (textParts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }
    
    const iv = Buffer.from(textParts[0], 'hex');
    const authTag = Buffer.from(textParts[1], 'hex');
    const encryptedText = textParts[2];
    
    const decipher = crypto.createDecipherGCM(ALGORITHM, ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

// Store for active sessions (in production, use Redis or database)
const activeSessions = new Map();

// Admin Routes

// Check if user is admin
app.get('/api/admin/check/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // In a real implementation, you would check against your user database
    // For demo purposes, we'll use a simple check
    const adminUsers = process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [];
    const isAdmin = adminUsers.includes(userId) || userId === 'admin';
    
    res.json({
      success: true,
      isAdmin: isAdmin,
      role: isAdmin ? 'admin' : 'user'
    });
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check admin status'
    });
  }
});

// Upload company logo (admin only)
app.post('/api/admin/upload-logo', upload.single('logo'), async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    // Check if user is admin
    const adminUsers = process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [];
    const isAdmin = adminUsers.includes(userId) || userId === 'admin';
    
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }
    
    // Generate the URL for the uploaded file
    const logoUrl = `/uploads/${req.file.filename}`;
    
    // In a real implementation, you would save this to your database
    // For demo purposes, we'll store it in memory or environment
    process.env.COMPANY_LOGO = logoUrl;
    
    res.json({
      success: true,
      logoUrl: logoUrl,
      message: 'Logo uploaded successfully'
    });
    
  } catch (error) {
    console.error('Logo upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload logo'
    });
  }
});

// Get company settings
app.get('/api/admin/company-settings', async (req, res) => {
  try {
    const settings = {
      companyName: process.env.COMPANY_NAME || 'TalentTeam',
      companyLogo: process.env.COMPANY_LOGO || '/ChatGPT Image Aug 14, 2025, 05_25_49 PM.png',
      companyEmail: process.env.COMPANY_EMAIL || 'info@talentteam.com',
      companyPhone: process.env.COMPANY_PHONE || '+1 (555) 123-4567',
      companyAddress: process.env.COMPANY_ADDRESS || '123 Entertainment Blvd, Los Angeles, CA 90028'
    };
    
    res.json({
      success: true,
      settings: settings
    });
  } catch (error) {
    console.error('Settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch company settings'
    });
  }
});

// Update company settings (admin only)
app.put('/api/admin/company-settings', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    // Check if user is admin
    const adminUsers = process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [];
    const isAdmin = adminUsers.includes(userId) || userId === 'admin';
    
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }
    
    const { companyName, companyEmail, companyPhone, companyAddress } = req.body;
    
    // In a real implementation, you would save these to your database
    // For demo purposes, we'll update environment variables
    if (companyName) process.env.COMPANY_NAME = companyName;
    if (companyEmail) process.env.COMPANY_EMAIL = companyEmail;
    if (companyPhone) process.env.COMPANY_PHONE = companyPhone;
    if (companyAddress) process.env.COMPANY_ADDRESS = companyAddress;
    
    res.json({
      success: true,
      message: 'Company settings updated successfully'
    });
    
  } catch (error) {
    console.error('Settings update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update company settings'
    });
  }
});

// Get all users (admin only)
app.get('/api/admin/users', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    // Check if user is admin
    const adminUsers = process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [];
    const isAdmin = adminUsers.includes(userId) || userId === 'admin';
    
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }
    
    // In a real implementation, you would fetch users from your database
    // For demo purposes, return mock data
    const users = [
      {
        id: 'user1',
        email: 'user@example.com',
        role: 'user',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      },
      {
        id: 'admin',
        email: 'admin@example.com',
        role: 'admin',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      }
    ];
    
    res.json({
      success: true,
      users: users
    });
    
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

// Update user role (admin only)
app.put('/api/admin/users/:userId/role', async (req, res) => {
  try {
    const adminUserId = req.headers['x-user-id'];
    const { userId } = req.params;
    const { role } = req.body;
    
    // Check if user is admin
    const adminUsers = process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [];
    const isAdmin = adminUsers.includes(adminUserId) || adminUserId === 'admin';
    
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be "user" or "admin"'
      });
    }
    
    // In a real implementation, you would update the user role in your database
    console.log(`Admin ${adminUserId} updated user ${userId} role to ${role}`);
    
    res.json({
      success: true,
      message: `User role updated to ${role}`
    });
    
  } catch (error) {
    console.error('Role update error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user role'
    });
  }
});

// Breakdown Express API Integration
app.post('/api/platforms/breakdown-express/auth', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Breakdown Express authentication
    // Note: Replace with actual Breakdown Express API endpoints
    const authResponse = await axios.post('https://api.breakdownexpress.com/auth/login', {
      email,
      password,
      client_id: process.env.BREAKDOWN_EXPRESS_CLIENT_ID,
      client_secret: process.env.BREAKDOWN_EXPRESS_CLIENT_SECRET
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'TalentTeam/1.0.0'
      },
      timeout: 10000
    });

    if (authResponse.data.access_token) {
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Store session securely
      activeSessions.set(sessionId, {
        platform: 'breakdown-express',
        token: authResponse.data.access_token,
        refreshToken: authResponse.data.refresh_token,
        expiresAt,
        userEmail: email
      });

      res.json({
        success: true,
        token: sessionId,
        expiresAt: expiresAt.toISOString()
      });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
  } catch (error) {
    console.error('Breakdown Express auth error:', error);
    
    if (error.response?.status === 401) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password. Please check your Breakdown Express credentials.'
      });
    } else if (error.response?.status === 403) {
      res.status(403).json({
        success: false,
        error: 'Account does not have breakdown access. Please contact Breakdown Express support.'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Connection failed. Please try again later.'
      });
    }
  }
});

// Breakdown Express project import
app.post('/api/platforms/breakdown-express/projects', async (req, res) => {
  try {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    const session = activeSessions.get(sessionId);

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: 'Session expired. Please reconnect.'
      });
    }

    const { filters } = req.body;

    // Build query parameters based on filters
    const queryParams = new URLSearchParams();
    if (filters.projectTypes?.length) {
      queryParams.append('categories', filters.projectTypes.join(','));
    }
    if (filters.locations?.length) {
      queryParams.append('locations', filters.locations.join(','));
    }
    if (filters.dateRange?.start) {
      queryParams.append('deadline_start', filters.dateRange.start);
    }
    if (filters.dateRange?.end) {
      queryParams.append('deadline_end', filters.dateRange.end);
    }
    if (filters.keywords) {
      queryParams.append('search', filters.keywords);
    }

    // Fetch projects from Breakdown Express
    const projectsResponse = await axios.get(
      `https://api.breakdownexpress.com/breakdowns?${queryParams.toString()}`,
      {
        headers: {
          'Authorization': `Bearer ${session.token}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    res.json({
      success: true,
      projects: projectsResponse.data.breakdowns || [],
      totalCount: projectsResponse.data.total || 0
    });

  } catch (error) {
    console.error('Breakdown Express import error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to import projects. Please try again.'
    });
  }
});

// Spotlight API Integration
app.post('/api/platforms/spotlight/auth', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Spotlight authentication
    const authResponse = await axios.post('https://www.spotlight.com/api/login', {
      username,
      password
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'TalentTeam/1.0.0'
      }
    });

    if (authResponse.data.session_id) {
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12 hours

      activeSessions.set(sessionId, {
        platform: 'spotlight',
        sessionId: authResponse.data.session_id,
        expiresAt,
        username
      });

      res.json({
        success: true,
        sessionId: sessionId,
        expiresAt: expiresAt.toISOString()
      });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
  } catch (error) {
    console.error('Spotlight auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed. Please check your Spotlight credentials.'
    });
  }
});

// Spotlight castings import
app.post('/api/platforms/spotlight/castings', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'];
    const session = activeSessions.get(sessionId);

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: 'Session expired. Please reconnect.'
      });
    }

    const { filters } = req.body;

    const castingsResponse = await axios.get('https://www.spotlight.com/api/castings', {
      headers: {
        'Cookie': `session_id=${session.sessionId}`,
        'Content-Type': 'application/json'
      },
      params: {
        type: filters.projectTypes?.join(','),
        location: filters.locations?.join(','),
        deadline_from: filters.dateRange?.start,
        deadline_to: filters.dateRange?.end,
        search: filters.keywords
      }
    });

    res.json({
      success: true,
      castings: castingsResponse.data.castings || [],
      totalCount: castingsResponse.data.total || 0
    });

  } catch (error) {
    console.error('Spotlight import error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to import castings. Please try again.'
    });
  }
});

// Casting Networks API Integration
app.post('/api/platforms/casting-networks/auth', async (req, res) => {
  try {
    const { username, password } = req.body;

    const authResponse = await axios.post('https://home.castingnetworks.com/api/auth', {
      username,
      password,
      grant_type: 'password'
    });

    if (authResponse.data.access_token) {
      const sessionId = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours

      activeSessions.set(sessionId, {
        platform: 'casting-networks',
        accessToken: authResponse.data.access_token,
        expiresAt,
        username
      });

      res.json({
        success: true,
        accessToken: sessionId,
        expiresAt: expiresAt.toISOString()
      });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
  } catch (error) {
    console.error('Casting Networks auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed. Please check your Casting Networks credentials.'
    });
  }
});

// Casting Networks projects import
app.get('/api/platforms/casting-networks/projects', async (req, res) => {
  try {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    const session = activeSessions.get(sessionId);

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: 'Session expired. Please reconnect.'
      });
    }

    const projectsResponse = await axios.get('https://home.castingnetworks.com/api/projects', {
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    res.json({
      success: true,
      data: projectsResponse.data.projects || [],
      total: projectsResponse.data.total || 0
    });

  } catch (error) {
    console.error('Casting Networks import error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to import projects. Please try again.'
    });
  }
});

// Test connection endpoints
app.get('/api/platforms/:platform/test', async (req, res) => {
  try {
    const { platform } = req.params;
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    const session = activeSessions.get(sessionId);

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: 'Session expired'
      });
    }

    // Test the connection based on platform
    let testResult = false;
    switch (platform) {
      case 'breakdown-express':
        try {
          await axios.get('https://api.breakdownexpress.com/user/profile', {
            headers: { 'Authorization': `Bearer ${session.token}` }
          });
          testResult = true;
        } catch (error) {
          testResult = false;
        }
        break;
      case 'spotlight':
        try {
          await axios.get('https://www.spotlight.com/api/user', {
            headers: { 'Cookie': `session_id=${session.sessionId}` }
          });
          testResult = true;
        } catch (error) {
          testResult = false;
        }
        break;
      case 'casting-networks':
        try {
          await axios.get('https://home.castingnetworks.com/api/user', {
            headers: { 'Authorization': `Bearer ${session.accessToken}` }
          });
          testResult = true;
        } catch (error) {
          testResult = false;
        }
        break;
    }

    res.json({ success: testResult });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Logout endpoints
app.post('/api/platforms/:platform/logout', (req, res) => {
  const { platform } = req.params;
  const sessionId = req.headers.authorization?.replace('Bearer ', '');
  
  if (sessionId) {
    activeSessions.delete(sessionId);
  }
  
  res.json({ success: true });
});

// News API Integration
app.get('/api/news', async (req, res) => {
  try {
    const { q, category, language, country } = req.query;
    const newsApiKey = process.env.NEWS_API_KEY;
    const newsApiBaseUrl = process.env.NEWS_API_BASE_URL;

    if (!newsApiKey || !newsApiBaseUrl) {
      return res.status(500).json({ success: false, error: 'News API configuration missing' });
    }

    const queryParams = new URLSearchParams({
      apiKey: newsApiKey,
      q: q || 'entertainment', // Default search term
      category: category || '',
      language: language || 'en',
      country: country || '',
    });

    const newsResponse = await axios.get(`${newsApiBaseUrl}/top-headlines?${queryParams.toString()}`);

    res.json({ success: true, articles: newsResponse.data.articles });
  } catch (error) {
    console.error('News API error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch news' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`TalentTeam API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Environment: ${NODE_ENV}`);
  console.log(`CORS allowed origin: ${FRONTEND_URL}`);
});