# TalentTeam - Entertainment Management Platform

A comprehensive entertainment talent management platform for agencies, managers, and casting professionals. Built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

### 🎭 **Core Management**
- **Client Management**: Comprehensive contact database with detailed talent profiles
- **Project Import**: Direct integration with Breakdown Express, Spotlight, and Casting Networks
- **Audition Appointments**: Automated scheduling and email notifications
- **Booking Management**: Track confirmed bookings and payments
- **Calendar Integration**: Sync with Google Calendar, Outlook, and Apple Calendar

### 🤖 **AI-Powered Analytics**
- **Performance Insights**: AI-driven analytics on booking success rates
- **Trend Analysis**: Market trend identification and opportunity mapping
- **Automated Reports**: Generate comprehensive performance reports
- **Smart Recommendations**: AI suggestions for optimizing submissions

### 📱 **Modern Experience**
- **Progressive Web App**: Install on any device for offline access
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Real-time Sync**: Live updates across all connected devices
- **Dark Mode Support**: Comfortable viewing in any lighting

### 🔒 **Enterprise Security**
- **Role-based Access**: Admin and user permission levels
- **Secure Authentication**: Powered by Supabase Auth
- **Data Encryption**: Industry-standard security practices
- **Audit Logging**: Track all system changes

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account (free tier available)
- Modern web browser

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd talentteam
npm install
```

### 2. Database Setup
1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. **Deploy Backend API:**
   ```bash
   cd backend
   # Choose one deployment option:
   railway up  # Railway (recommended)
   # OR vercel --prod  # Vercel Functions
   # OR netlify deploy --prod  # Netlify Functions
   ```
   Note the deployed backend URL.

4. **Set Frontend Environment Variables:**
   - **Local development:** Copy `.env.example` to `.env`
   - **Production:** Set in hosting platform dashboard
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   VITE_API_BASE_URL=https://your-backend-api.com
   ```

**Local Development Setup:**
```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

**Production Deployment:**
- **Vercel:** Set environment variables in your Vercel dashboard
- **Netlify:** Set environment variables in your Netlify dashboard  
- **Bolt Hosting:** Environment variables are managed automatically

**Required Environment Variables:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Database Migrations
The app will automatically run migrations when you first connect to Supabase. Run the secure RLS migration:
```sql
-- Run this in your Supabase SQL editor
\i supabase/migrations/secure_rls_policies.sql
```

The migrations will create:
- Client management tables
- User roles and permissions
- Company settings storage
- Secure RLS policies that require authentication

### 4. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:5173` to access the application.

### 5. Create Your Account
1. Click "Create account here" on the sign-in page
2. Enter your email and password
3. Sign in to access the dashboard

## Production Deployment

### Deploy to Bolt Hosting (Recommended)
1. Ensure your `.env` file has production Supabase credentials
2. Build the application:
```bash
npm run build
```
3. Deploy using the deploy button in the interface

### Deploy to Other Platforms

#### Vercel
```bash
npm install -g vercel
vercel --prod
```

#### Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

#### Traditional Hosting
```bash
npm run build
# Upload dist/ folder to your web server
```

## Configuration

### Environment Variables

#### Required
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

#### Optional
- `VITE_API_BASE_URL`: Backend API URL (for enhanced features)
- `NEWS_API_KEY`: News API key for industry news
- `COMPANY_NAME`: Your company name
- `ADMIN_USERS`: Comma-separated list of admin emails

### Admin Setup
1. Sign up for an account
2. Add your email to the `ADMIN_USERS` environment variable
3. Restart the application
4. Access admin settings via the user menu

### Casting Platform Integration
1. Go to Projects → Import Projects
2. Connect your casting platform accounts:
   - **Breakdown Express**: Professional casting director account required
   - **Spotlight**: UK casting professional account required
   - **Casting Networks**: Professional account with breakdown access required

## Browser Extension

The included browser extension allows one-click import of casting breakdowns:

### Installation
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `extension/` folder
4. The extension will appear in your browser toolbar

### Usage
1. Navigate to a supported casting platform
2. View a breakdown page
3. Click the "Import to TalentTeam" button that appears
4. The breakdown will be automatically imported to your Projects section

## API Documentation

### Backend Services (Optional)
The app includes an optional Node.js backend for enhanced features:

```bash
cd backend
npm install
npm start
```

Features provided by backend:
- Industry news aggregation
- Advanced casting platform integration
- File upload handling
- Enhanced security features

### REST API Endpoints
- `GET /api/health` - Health check
- `POST /api/platforms/{platform}/auth` - Platform authentication
- `GET /api/platforms/{platform}/projects` - Import projects
- `GET /api/news` - Industry news
- `POST /api/admin/upload-logo` - Upload company logo (admin only)

## Database Schema

### Core Tables
- **clients**: Contact information and talent profiles
- **client_addresses**: Multiple addresses per client
- **user_roles**: User permission management
- **company_settings**: Customizable company information

### Relationships
- One-to-many: clients → client_addresses
- One-to-one: auth.users → user_roles

## Security

### Authentication
- Email/password authentication via Supabase Auth
- Row Level Security (RLS) enabled on all tables
- JWT-based session management

### Data Protection
- All sensitive data encrypted at rest
- HTTPS enforced in production
- Regular security audits and updates

### Access Control
- **Admin Users**: Full system access, user management, company settings
- **Regular Users**: Client management, project access, personal settings

## Troubleshooting

### Common Issues

#### "Database not configured" Error
- Ensure `.env` file has correct Supabase credentials
- Check that Supabase project is active
- Verify database migrations have run successfully

#### Casting Platform Connection Fails
- Verify you have the correct account type (professional/casting director)
- Check that your account has breakdown access permissions
- Ensure credentials are entered correctly

#### Email Notifications Not Working
- Backend server must be running for email features
- Configure email service credentials in backend/.env
- Check spam folder for test emails

#### PWA Installation Issues
- Ensure HTTPS is enabled (required for PWA)
- Check that all PWA assets are accessible
- Clear browser cache and try again

### Performance Optimization
- Enable gzip compression on your server
- Configure CDN for static assets
- Implement proper caching headers
- Monitor Core Web Vitals

## Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Code Standards
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Conventional commits for git history

## Support

### Documentation
- [User Guide](https://docs.talentteam.com)
- [API Reference](https://api.talentteam.com)
- [Video Tutorials](https://tutorials.talentteam.com)

### Contact
- **Email**: support@talentteam.com
- **Website**: https://talentteam.com
- **Status Page**: https://status.talentteam.com

## License

Copyright © 2025 TalentTeam. All rights reserved.

---

**TalentTeam** - Streamline your entertainment talent management with professional-grade tools and AI-powered insights.