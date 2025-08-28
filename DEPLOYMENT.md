# Habibi Dashboard - Production Deployment Guide

This guide covers deploying the Habibi Dashboard to production using Vercel for the frontend and your choice of backend hosting.

## 🏗️ Architecture Overview

- **Frontend**: React + TypeScript (deployed to Vercel)
- **Backend**: FastAPI + Python (can be deployed to Vercel, Railway, or any cloud provider)
- **Database**: PostgreSQL (recommended: Neon, Supabase, or AWS RDS)
- **File Storage**: For images and documents (recommended: AWS S3, Cloudinary)

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (cloud-hosted recommended)
- Vercel account
- Stripe account (for payments)
- Email service (Gmail, SendGrid, etc.)

## 🚀 Quick Deployment

### 1. Prepare Environment Variables

Copy `.env.production` and fill in your production values:

```bash
cp .env.production .env.local
```

**Required Environment Variables:**

```env
# Database
DATABASE_URI=postgresql+asyncpg://user:pass@host:port/db
DB_HOST=your-postgres-host
DB_USER=your-postgres-user  
DB_PASSWORD=your-postgres-password
DB_NAME=habibi_dashboard

# Security
SECRET_KEY=your-super-secure-secret-key-change-in-production
FIRST_SUPERUSER=admin@yourdomain.com
FIRST_SUPERUSER_PASSWORD=secure-password

# App Configuration
PROJECT_NAME=Habibi Dashboard
FRONTEND_URL=https://yourdomain.vercel.app
BACKEND_CORS_ORIGINS=["https://yourdomain.vercel.app"]

# Payment Processing
STRIPE_API_KEY=sk_live_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAILS_FROM_EMAIL=admin@yourdomain.com
```

### 2. Database Setup

#### Option A: Neon PostgreSQL (Recommended)

1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string to `DATABASE_URI`

#### Option B: Supabase

1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string

#### Option C: Railway PostgreSQL

1. Sign up at [railway.app](https://railway.app)
2. Create a new project with PostgreSQL
3. Copy the connection details

### 3. Deploy with Script

Run the automated deployment script:

```bash
./deployment/deploy.sh
```

Or deploy manually:

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Deploy to Vercel
npx vercel --prod
```

### 4. Configure Vercel Environment Variables

Set these in your Vercel dashboard or using the CLI:

```bash
# Example using Vercel CLI
vercel env add DATABASE_URI production
vercel env add SECRET_KEY production
vercel env add STRIPE_API_KEY production
# ... add all other environment variables
```

## 🔧 Advanced Configuration

### Custom Domain Setup

1. In Vercel dashboard, go to your project
2. Navigate to Settings > Domains
3. Add your custom domain
4. Update DNS records as instructed
5. Update `FRONTEND_URL` and `BACKEND_CORS_ORIGINS` environment variables

### Payment Processing Setup

#### Stripe Configuration

1. Get your API keys from [Stripe Dashboard](https://dashboard.stripe.com)
2. Set up webhooks:
   - Endpoint: `https://yourdomain.com/api/v1/webhooks/stripe`
   - Events: `payment_intent.succeeded`, `charge.refunded`
3. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

#### PayPal Configuration (Optional)

1. Create app in [PayPal Developer Console](https://developer.paypal.com)
2. Set `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`
3. Set `PAYPAL_SANDBOX=false` for production

### Email Configuration

#### Gmail Setup

1. Enable 2-factor authentication
2. Generate an App Password
3. Use the App Password as `SMTP_PASSWORD`

#### SendGrid Setup (Alternative)

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
```

### File Storage Setup (Optional)

For property images and documents:

#### AWS S3

```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET_NAME=your-bucket-name
AWS_REGION=us-east-1
```

#### Cloudinary

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## 🗄️ Database Management

### Initial Setup

The application automatically creates:
- Database tables and relationships
- Super admin user
- Sample data (in development)

### Migrations

Database migrations run automatically on startup. For manual migration:

```bash
cd backend
alembic upgrade head
```

### Backup Strategy

Set up automated backups:

1. **Neon**: Built-in automated backups
2. **Supabase**: Automated backups included
3. **Self-hosted**: Use `pg_dump` with cron jobs

## 📊 Monitoring and Analytics

### Application Monitoring

- **Vercel Analytics**: Built-in performance monitoring
- **Sentry**: Error tracking (optional)
- **LogRocket**: User session recording (optional)

### Database Monitoring

- Monitor connection pools
- Set up query performance alerts
- Track database size and growth

### Business Metrics

The admin dashboard provides:
- Revenue analytics
- Booking statistics
- User engagement metrics
- Property performance data

## 🔒 Security Checklist

### Pre-deployment Security

- [ ] Change default admin password
- [ ] Use strong, unique `SECRET_KEY`
- [ ] Enable HTTPS only
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable database SSL

### Post-deployment Security

- [ ] Set up monitoring alerts
- [ ] Configure backup procedures
- [ ] Test disaster recovery
- [ ] Review user permissions
- [ ] Enable audit logging

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Errors

```
Error: could not connect to server
```

**Solutions:**
- Verify connection string format
- Check database server status
- Ensure IP whitelist includes Vercel IPs
- Verify SSL requirements

#### Build Failures

```
Error: Module not found
```

**Solutions:**
- Clear node_modules and reinstall
- Check import paths are correct
- Verify environment variables are set

#### Payment Processing Issues

```
Error: Invalid API key
```

**Solutions:**
- Verify Stripe/PayPal keys are correct
- Check API key permissions
- Ensure webhook URLs are accessible

### Performance Optimization

1. **Database Optimization**
   - Add database indexes for frequently queried fields
   - Use connection pooling
   - Implement query caching

2. **Frontend Optimization**
   - Enable Vercel's image optimization
   - Implement code splitting
   - Use lazy loading for components

3. **API Optimization**
   - Implement response caching
   - Use database query optimization
   - Add request rate limiting

## 📞 Support

### Getting Help

1. Check the [GitHub Issues](https://github.com/yourusername/habibi-dashboard/issues)
2. Review application logs in Vercel dashboard
3. Check database logs in your PostgreSQL provider
4. Verify environment variables are set correctly

### Reporting Issues

When reporting issues, include:
- Error messages and stack traces
- Environment details
- Steps to reproduce
- Expected vs actual behavior

## 🔄 Updates and Maintenance

### Regular Updates

1. **Dependencies**: Update npm packages monthly
2. **Security**: Apply security patches immediately
3. **Database**: Monitor and optimize query performance
4. **Backups**: Verify backup integrity weekly

### Version Control

- Use semantic versioning
- Tag releases in git
- Maintain changelog
- Test in staging before production

---

## 📖 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [FastAPI Deployment Guide](https://fastapi.tiangolo.com/deployment/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
- [Stripe Integration Guide](https://stripe.com/docs/development)

---

**🎉 Congratulations!** Your Habibi Dashboard is now ready for production use!

For questions or support, please refer to the documentation or create an issue in the repository.