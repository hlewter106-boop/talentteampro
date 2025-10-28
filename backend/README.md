# TalentTeam Backend API

Node.js/Express backend for TalentTeam entertainment management platform.

## Features

- **Casting Platform Integration**: Connect to Breakdown Express, Spotlight, Casting Networks
- **Industry News**: Aggregate entertainment industry news
- **File Upload**: Handle company logo and document uploads
- **Admin Management**: User roles and company settings
- **Security**: Encrypted data storage, CORS protection, rate limiting

## Quick Start

### Local Development
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### Production Deployment

#### Option 1: Railway (Recommended)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy
cd backend
railway login
railway up

# Set environment variables in Railway dashboard
```

#### Option 2: Render
1. Connect your GitHub repo to Render
2. Use the `render.yaml` configuration
3. Set environment variables in Render dashboard

#### Option 3: Vercel Functions
```bash
cd backend
vercel --prod
```

#### Option 4: Netlify Functions
```bash
cd backend
netlify deploy --prod
```

#### Option 5: Heroku
```bash
cd backend
heroku create your-backend-name
git subtree push --prefix backend heroku main
```

## Environment Variables

### Required
```env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-frontend-domain.com
ENCRYPTION_KEY=your-32-character-encryption-key
```

### Optional
```env
NEWS_API_KEY=your-news-api-key
ADMIN_USERS=admin@yourcompany.com
COMPANY_NAME=Your Company Name
```

## API Endpoints

### Health Check
- `GET /api/health` - Server health status

### Admin
- `GET /api/admin/check/:userId` - Check admin status
- `POST /api/admin/upload-logo` - Upload company logo
- `GET /api/admin/company-settings` - Get company settings
- `PUT /api/admin/company-settings` - Update company settings
- `GET /api/admin/users` - Get all users (admin only)
- `PUT /api/admin/users/:userId/role` - Update user role (admin only)

### Casting Platforms
- `POST /api/platforms/:platform/auth` - Authenticate with platform
- `GET /api/platforms/:platform/projects` - Import projects
- `GET /api/platforms/:platform/test` - Test connection
- `POST /api/platforms/:platform/logout` - Logout from platform

### News
- `GET /api/news` - Get entertainment industry news

## Security Features

- **CORS Protection**: Configurable allowed origins
- **Rate Limiting**: Prevent API abuse
- **Encryption**: Secure data storage with AES-256-GCM
- **Helmet**: Security headers
- **Input Validation**: Sanitize all inputs
- **Error Handling**: Secure error responses

## Deployment URLs

After deployment, update your frontend's `VITE_API_BASE_URL`:

- **Railway**: `https://your-backend.up.railway.app`
- **Render**: `https://your-backend.onrender.com`
- **Vercel**: `https://your-backend.vercel.app`
- **Netlify**: `https://your-backend.netlify.app`
- **Heroku**: `https://your-backend.herokuapp.com`

## CORS Configuration

The backend automatically configures CORS based on `FRONTEND_URL`. Make sure to:

1. Set `FRONTEND_URL` to your deployed frontend URL
2. Update the frontend's `VITE_API_BASE_URL` to your deployed backend URL
3. Test that API calls work from your frontend

## Troubleshooting

### CORS Errors
- Verify `FRONTEND_URL` matches your frontend domain exactly
- Check that both HTTP and HTTPS are handled correctly
- Ensure no trailing slashes in URLs

### Encryption Errors
- Verify `ENCRYPTION_KEY` is exactly 32 characters
- Use a secure random key generator
- Don't reuse keys between environments

### Platform Integration Issues
- Verify casting platform credentials
- Check that accounts have proper permissions
- Review platform-specific requirements

## Support

For backend deployment support:
- Email: support@talentteam.com
- Documentation: https://docs.talentteam.com/backend