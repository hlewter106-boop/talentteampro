# TalentTeam Security Guide

## Environment Variable Security

### ❌ What NOT to do:
- Never commit `.env` files to version control
- Never hardcode credentials in source code
- Never share environment variables in chat/email
- Never use development credentials in production

### ✅ What TO do:
- Set environment variables in your hosting platform dashboard
- Use different credentials for development and production
- Regularly rotate API keys and secrets
- Monitor access logs for suspicious activity

## Supabase Security Configuration

### Row Level Security (RLS) Verification

**CRITICAL:** All tables must have RLS enabled and proper policies configured.

#### 1. Check RLS Status
Run this query in Supabase SQL editor:
```sql
SELECT * FROM rls_status;
```

#### 2. Verify Security Policies
```sql
-- Check that policies exist for all tables
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  roles
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, cmd;
```

#### 3. Test Unauthorized Access
Test that unauthenticated users cannot access data:
```sql
-- This should FAIL if RLS is working correctly
SET ROLE anon;
SELECT * FROM clients LIMIT 1;
-- Should return: permission denied for table clients

-- Reset role
RESET ROLE;
```

#### 4. Test User Data Isolation
Verify users can only access their own data:
```sql
-- Test with authenticated user context
-- Users should only see their own data, not other users' data
```

### Required RLS Policies

Each table must have these policies:

#### clients table:
- `authenticated_users_read_clients` - Users can read client data
- `authenticated_users_insert_clients` - Users can create clients  
- `authenticated_users_update_clients` - Users can update clients
- `authenticated_users_delete_clients` - Users can delete clients

#### user_roles table:
- `users_read_own_role` - Users can read their own role
- `admins_manage_roles` - Admins can manage all roles

#### company_settings table:
- `authenticated_users_read_settings` - Users can read company settings
- `admins_manage_settings` - Only admins can modify settings

## Production Security Checklist

### Environment Variables
- [ ] All required variables set in hosting platform
- [ ] No .env files committed to repository
- [ ] Production credentials different from development
- [ ] API keys rotated regularly

### Database Security
- [ ] RLS enabled on all tables
- [ ] Policies tested and working correctly
- [ ] Anon key has minimal permissions
- [ ] Database backups configured
- [ ] Access logging enabled

### Application Security
- [ ] HTTPS enforced in production
- [ ] Security headers configured
- [ ] Content Security Policy implemented
- [ ] Rate limiting enabled
- [ ] Error messages don't expose sensitive data

### Monitoring
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Performance monitoring enabled
- [ ] Security alerts set up
- [ ] Access logs monitored
- [ ] Regular security audits scheduled

## Common Security Issues

### Issue: "Database not configured" in production
**Cause:** Environment variables not set in hosting platform
**Fix:** Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in hosting dashboard

### Issue: Users can access other users' data
**Cause:** RLS policies not properly configured
**Fix:** Review and update RLS policies, test thoroughly

### Issue: Anon users can access protected data
**Cause:** RLS not enabled or policies too permissive
**Fix:** Enable RLS and restrict anon access

### Issue: Admin functions not working
**Cause:** Admin role policies not configured
**Fix:** Set up proper admin role detection and policies

## Security Best Practices

1. **Principle of Least Privilege**
   - Give users minimum necessary permissions
   - Regularly review and audit access

2. **Defense in Depth**
   - Multiple layers of security (RLS + app logic)
   - Validate data on both client and server

3. **Regular Security Reviews**
   - Monthly security audits
   - Quarterly penetration testing
   - Annual security policy reviews

4. **Incident Response**
   - Have a security incident response plan
   - Know how to quickly revoke access
   - Monitor for suspicious activity

## Contact

For security issues or questions:
- Email: security@talentteam.com
- Emergency: Call your hosting provider's security team

---

**Remember:** Security is everyone's responsibility. When in doubt, choose the more secure option.