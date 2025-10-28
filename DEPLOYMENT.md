# TalentTeam Deployment Guide

## Deployment Architecture

TalentTeam consists of two parts:
1. **Frontend**: React SPA (deploy to static hosting)
2. **Backend**: Node.js API (deploy to serverless or container hosting)

## Frontend Deployment

### Deploy to Bolt Hosting (Recommended)

1. **Configure Environment Variables in Hosting Platform**
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   VITE_API_BASE_URL=https://your-backend-api.com
   ```

2. **Build the Application**
   ```bash
   npm run build:production
   ```

3. **Deploy**
   - Click the "Deploy" button in the Bolt interface
   - Your app will be live in minutes with automatic HTTPS

### Alternative Frontend Deployment

#### Vercel
```bash
npm install -g vercel
npm run build:production
vercel --prod
```

#### Netlify
```bash
npm install -g netlify-cli
npm run build:production
netlify deploy --prod --dir=dist
```

## Backend Deployment

The backend API must be deployed separately. Choose one option:

### Option 1: Railway (Recommended)
```bash
cd backend
# Install Railway CLI
npm install -g @railway/cli
# Login and deploy
railway login
railway up
```
Set environment variables in Railway dashboard.

### Option 2: Render
```bash
cd backend
# Connect your GitHub repo to Render
# Use the render.yaml configuration
```

### Option 3: Vercel Functions
```bash
cd backend
vercel --prod
```

### Option 4: Netlify Functions
```bash
cd backend
netlify deploy --prod
```

### Option 5: Heroku
```bash
cd backend
heroku create your-app-name
git subtree push --prefix backend heroku main
```

### Option 6: Docker
```bash
cd backend
docker build -f docker/Dockerfile -t talentteam .
docker run -p 80:80 talentteam
```

## Environment Configuration

### Frontend Environment Variables
Set these in your frontend hosting platform:

```env
# Required
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_API_BASE_URL=https://your-backend-api.com

# Optional
VITE_ENABLE_ANALYTICS=true
```

### Backend Environment Variables
Set these in your backend hosting platform:

```env
# Required
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-frontend-domain.com
ENCRYPTION_KEY=your-32-character-encryption-key

# Optional
NEWS_API_KEY=your-news-api-key
ADMIN_USERS=admin@yourcompany.com
COMPANY_NAME=Your Company Name
```

## Complete Deployment Example

### 1. Deploy Backend to Railway
```bash
cd backend
railway up
# Note the deployed URL: https://your-backend.up.railway.app
```

### 2. Deploy Frontend to Vercel
```bash
# Set environment variables in Vercel dashboard:
# VITE_API_BASE_URL=https://your-backend.up.railway.app
vercel --prod
```

### 3. Update CORS in Backend
Update `FRONTEND_URL` in your backend hosting platform to match your frontend URL.

## Security Configuration

### Security Best Practices
- **Never commit .env files** to version control (they are gitignored)
- **Set environment variables** directly in your hosting platform
- **Use different credentials** for development and production
- **Regularly rotate** API keys and secrets
- **Verify RLS policies** are properly configured in Supabase

### Environment Variable Configuration

**For Vercel:**
1. Go to your project dashboard
2. Navigate to Settings → Environment Variables
3. Add the following variables:

**For Netlify:**
1. Go to your site dashboard
2. Navigate to Site settings → Environment variables
3. Add the following variables:

**Required Variables:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Optional Environment Variables
```env
VITE_API_BASE_URL=https://your-api-domain.com/api
NEWS_API_KEY=your-news-api-key
COMPANY_NAME=Your Company Name
ADMIN_USERS=admin@yourcompany.com
```

## Database Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy your project URL and anon key

2. **Configure Database**
   - Run the secure RLS migration in Supabase SQL editor:
     ```sql
     -- Run all migrations in the supabase/migrations folder
     -- Or use the Supabase CLI: supabase db reset
     ```
   - Verify Row Level Security is enabled on all tables
   - Confirm anon key has minimal permissions (authentication only)
   - **CRITICAL:** Test that unauthenticated users cannot access data
   - **CRITICAL:** Test that users can only access their own data

3. **Verify Security**
   - Test that unauthenticated users cannot access data
   - Confirm users can only access their own data
   - Verify admin-only operations are properly restricted
   - Check RLS policies in Supabase dashboard under Authentication → Policies

## Post-Deployment Checklist

- [ ] Test user authentication
- [ ] Verify database connectivity
- [ ] Check PWA installation
- [ ] Test on mobile devices
- [ ] Verify HTTPS is working
- [ ] Test all major features
- [ ] Check performance with Lighthouse
- [ ] Set up monitoring and alerts
- [ ] Verify RLS policies are working correctly
- [ ] Test with anon key to ensure no unauthorized access

## Performance Optimization

### Lighthouse Targets
- Performance: 90+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 90+

### Optimization Tips
- Enable gzip compression
- Configure proper caching headers
- Use a CDN for static assets
- Optimize images
- Monitor Core Web Vitals

## Security Considerations

### Production Security
- HTTPS enforced
- Security headers configured
- Sensitive data encrypted
- Regular security updates
- Access logging enabled

### Best Practices
- Regular dependency updates
- Security audits
- Backup procedures
- Incident response plan
- User access reviews

## Monitoring & Maintenance

### Health Checks
- Application uptime
- Database connectivity
- API response times
- Error rates
- User activity

### Regular Tasks
- Monitor performance metrics
- Review error logs
- Update dependencies
- Backup database
- Security patches

## Support

For deployment support:
- Email: support@talentteam.com
- Documentation: https://docs.talentteam.com
- Status: https://status.talentteam.com

---

**Ready to deploy?** Run `./scripts/deploy.sh` to start the automated deployment process.