# TalentTeam Deployment Checklist

## Deployment Architecture

TalentTeam requires two deployments:
1. **Frontend** (React SPA) → Static hosting (Vercel, Netlify, Bolt)
2. **Backend** (Node.js API) → Server hosting (Railway, Render, Vercel Functions)

## Backend Deployment (Deploy First)

### 1. Choose Backend Hosting Platform
- [ ] **Railway** (recommended) - Easy Node.js hosting
- [ ] **Render** - Free tier available
- [ ] **Vercel Functions** - Serverless
- [ ] **Netlify Functions** - Serverless
- [ ] **Heroku** - Traditional hosting

### 2. Deploy Backend
```bash
cd backend
# Railway
railway up

# OR Vercel
vercel --prod

# OR Netlify
netlify deploy --prod
```

### 3. Configure Backend Environment Variables
Set these in your backend hosting platform:
```env
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
ENCRYPTION_KEY=your-32-character-key
NEWS_API_KEY=your-news-api-key
ADMIN_USERS=admin@yourcompany.com
```

### 4. Note Backend URL
After deployment, note your backend URL:
- Railway: `https://your-backend.up.railway.app`
- Render: `https://your-backend.onrender.com`
- Vercel: `https://your-backend.vercel.app`

## Frontend Deployment (Deploy Second)

### 1. Environment Configuration
Set these in your frontend hosting platform:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_API_BASE_URL=https://your-backend-url-from-step-4
```

### 2. Database Setup
- [ ] Create production Supabase project
- [ ] **CRITICAL:** Run all database migrations in Supabase SQL editor
- [ ] **CRITICAL:** Verify Row Level Security is enabled on all tables
- [ ] **CRITICAL:** Test RLS policies work correctly
- [ ] Configure database backups
- [ ] Test database connection
- [ ] Verify anon users cannot access data
- [ ] Verify authenticated users can only access their own data

### 3. Security Configuration
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure Content Security Policy
- [ ] Set up proper CORS headers
- [ ] Review and update security headers
- [ ] Enable rate limiting
- [ ] Configure session management

### 4. Performance Optimization
- [ ] Run production build: `npm run build:production`
- [ ] Test build locally: `npm run preview`
- [ ] Optimize images and assets
- [ ] Enable gzip compression
- [ ] Configure CDN (if applicable)
- [ ] Set up caching headers

### 5. Monitoring & Analytics
- [ ] Set up error tracking (Sentry, LogRocket, etc.)
- [ ] Configure performance monitoring
- [ ] Set up uptime monitoring
- [ ] Configure log aggregation
- [ ] Set up alerts for critical issues

## Deployment Options

### Option 1: Bolt Hosting (Recommended)
1. Ensure `.env` has production values
2. Run: `npm run build`
3. Use the deploy button in the Bolt interface
4. Configure custom domain (optional)

### Option 2: Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Run: `vercel --prod`
3. Configure environment variables in Vercel dashboard
4. Set up custom domain

### Option 3: Netlify
1. Run: `npm run build`
2. Upload `dist/` folder to Netlify
3. Configure environment variables
4. Set up redirects for SPA routing

### Option 4: Traditional Hosting
1. Run: `npm run build`
2. Upload `dist/` folder to your web server
3. Configure web server (Apache/Nginx)
4. Set up SSL certificates
5. Configure environment variables

## Post-Deployment Verification

### 1. Functionality Testing
- [ ] Test user authentication (sign up/sign in)
- [ ] Verify database connectivity
- [ ] Test client management features
- [ ] Verify project import functionality
- [ ] Test email notifications
- [ ] Check calendar integration
- [ ] Verify PWA installation

### 2. Performance Testing
- [ ] Run Lighthouse audit (aim for 90+ scores)
- [ ] Test loading times on different devices
- [ ] Verify mobile responsiveness
- [ ] Check Core Web Vitals
- [ ] Test offline functionality

### 3. Security Testing
- [ ] Verify HTTPS is working
- [ ] Test authentication flows
- [ ] Check for exposed sensitive data
- [ ] Verify CORS configuration
- [ ] Test rate limiting
- [ ] Check security headers

### 4. Browser Compatibility
- [ ] Test on Chrome (latest)
- [ ] Test on Firefox (latest)
- [ ] Test on Safari (latest)
- [ ] Test on Edge (latest)
- [ ] Test on mobile browsers

## Environment Variables Reference

### Required Environment Variables
Set these in your hosting platform (Vercel/Netlify dashboard):
```env
# REQUIRED - Get these from your Supabase project dashboard
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# API Base URL (without /api suffix)
VITE_API_BASE_URL=https://your-api-domain.com
VITE_API_BASE_URL=https://your-api-domain.com
```

**How to set environment variables:**

**Vercel:**
1. Go to your project dashboard
2. Settings → Environment Variables
3. Add each variable with its value
4. Deploy to apply changes

**Netlify:**
1. Go to your site dashboard  
2. Site settings → Environment variables
3. Add each variable with its value
4. Redeploy to apply changes

**Bolt Hosting:**
- Environment variables are managed automatically
- Ensure your Supabase credentials are correct

### Optional Environment Variables
```env
NEWS_API_KEY=your-news-api-key
COMPANY_NAME=Your Company Name
ADMIN_USERS=admin@yourcompany.com
```

## Troubleshooting

### Common Issues

#### Build Fails
- Check for TypeScript errors: `npm run type-check`
- Verify all dependencies are installed: `npm install`
- Check for missing environment variables

#### Database Connection Issues
- Verify Supabase URL and key are correct
- Check if Supabase project is active
- Ensure RLS policies are properly configured

#### Performance Issues
- Enable gzip compression on your server
- Configure proper caching headers
- Optimize images and assets
- Consider using a CDN

#### PWA Installation Issues
- Ensure HTTPS is enabled
- Check that all PWA assets are accessible
- Verify manifest.json is properly configured
- Test service worker registration

## Critical Security Setup

1. **Environment Variables**
   - **NEVER** use .env files in production
   - Set all variables in your hosting platform dashboard
   - Verify variables are accessible in deployed app

2. **Configure Database**
   - Run the secure RLS migration in Supabase SQL editor:
     ```sql
     -- Copy and paste the contents of each migration file in supabase/migrations/
     -- Run them in order in the Supabase SQL editor
     ```
   - **CRITICAL:** Verify Row Level Security is enabled on all tables
   - **CRITICAL:** Test that unauthenticated users cannot access data
   - **CRITICAL:** Test that users can only access their own data
   - Run the RLS verification migration: `verify_rls_security.sql`

3. **Verify Security**
   - **CRITICAL:** Test authentication flows work correctly
   - **CRITICAL:** Verify RLS policies prevent unauthorized access
   - **CRITICAL:** Test admin-only operations are properly restricted
   - Check Supabase dashboard → Authentication → Policies
   - Review database logs for any security issues

## Monitoring & Maintenance

### Regular Tasks
- [ ] Monitor error rates and performance metrics
- [ ] Review security logs
- [ ] Update dependencies regularly
- [ ] Backup database regularly
- [ ] Monitor uptime and availability
- [ ] Review and rotate API keys

### Monthly Tasks
- [ ] Review performance metrics
- [ ] Update security configurations
- [ ] Check for dependency vulnerabilities
- [ ] Review user feedback and feature requests
- [ ] Update documentation

### Quarterly Tasks
- [ ] Comprehensive security audit
- [ ] Performance optimization review
- [ ] Disaster recovery testing
- [ ] User access review
- [ ] Technology stack evaluation

## Support & Documentation

### Resources
- [Supabase Documentation](https://supabase.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [React Performance Best Practices](https://react.dev/learn/render-and-commit)

### Contact
- Technical Support: support@talentteam.com
- Emergency Contact: emergency@talentteam.com
- Documentation: https://docs.talentteam.com

---

**Important**: Always test thoroughly in a staging environment before deploying to production.