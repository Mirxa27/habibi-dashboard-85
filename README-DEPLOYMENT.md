# Habibi Property Management System - Complete Deployment Guide

## 🚀 Overview

This is a fully functional, production-ready property management system with:
- Complete backend with PostgreSQL database
- Comprehensive authentication & authorization with super admin
- Full admin panel with all configuration capabilities
- Responsive UI optimized for all devices
- Production-ready error handling and validation
- Ready for Vercel deployment

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL 14+
- Redis (optional, for caching)
- Docker & Docker Compose (optional, for containerized deployment)

## 🏗️ Architecture

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with complete schema
- **Authentication**: JWT with refresh tokens, 2FA support
- **Security**: RBAC, rate limiting, account lockout
- **API**: RESTful with comprehensive error handling

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with mobile-first responsive design
- **State Management**: Context API
- **UI Components**: shadcn/ui with full accessibility
- **Error Handling**: Global error boundary with retry logic

## 🗄️ Database Schema

The system includes comprehensive tables for:
- Users with roles and permissions (RBAC)
- Properties with full details and amenities
- Bookings with complete workflow
- Financial transactions
- Investments
- Maintenance requests
- Documents
- Notifications
- Audit logs
- System settings

## 👤 Super Admin

Default super admin credentials:
- **Email**: admin@habibi.com
- **Password**: Admin@123!

⚠️ **IMPORTANT**: Change these credentials immediately after first login!

## 🚀 Quick Start

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd habibi-property-management

# Copy environment variables
cp .env.example .env

# Start all services
docker-compose -f docker-compose.dev.yml up -d

# Services will be available at:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/api/v1/docs
# - pgAdmin: http://localhost:5050
# - Mailhog: http://localhost:8025
```

### Manual Setup

#### 1. Database Setup

```bash
# Install PostgreSQL
# Create database
createdb habibi_dashboard

# Initialize database
cd backend
python sql/init_db.py
```

#### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start backend server
uvicorn app.main:app --reload --port 8000
```

#### 3. Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## 🌐 Production Deployment

### Vercel Deployment (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod

# Set environment variables in Vercel dashboard:
# VITE_API_URL=https://your-backend-api.com/api/v1
# Add other variables from .env.example
```

### Backend Deployment Options

#### Option 1: Heroku

```bash
# Install Heroku CLI
# Create Heroku app
heroku create your-app-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Deploy
git push heroku main

# Run database initialization
heroku run python backend/sql/init_db.py
```

#### Option 2: AWS/GCP/Azure

Use the provided Dockerfile in `/backend` to containerize and deploy to:
- AWS ECS/EKS
- Google Cloud Run/GKE
- Azure Container Instances/AKS

#### Option 3: VPS (DigitalOcean, Linode, etc.)

```bash
# Use the deployment script
chmod +x scripts/deploy.sh
./scripts/deploy.sh production main --init-db
```

## 🔧 Configuration

### Environment Variables

All configuration is done through environment variables. See `.env.example` for the complete list.

Key variables:
- `DB_*`: Database connection
- `SECRET_KEY`: JWT signing key (generate a secure random key!)
- `BACKEND_CORS_ORIGINS`: Allowed frontend URLs
- `FIRST_SUPERUSER*`: Initial admin credentials
- Feature flags for enabling/disabling modules

### Admin Panel Features

The admin panel (`/admin`) provides:
- User management with role assignment
- Property management and approval
- Transaction monitoring and refunds
- System settings configuration
- Audit log viewing
- Database backup triggers
- Real-time analytics dashboard

### Security Features

- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Two-factor authentication (2FA)
- Rate limiting
- Account lockout after failed attempts
- Input validation and sanitization
- SQL injection protection
- XSS protection
- CSRF protection

## 📱 Mobile Responsiveness

The entire application is fully responsive with:
- Mobile-first design approach
- Touch-optimized interfaces
- Adaptive layouts for all screen sizes
- Progressive Web App (PWA) capabilities
- Offline support with service workers

## 🔍 API Documentation

Once the backend is running, access:
- Swagger UI: http://localhost:8000/api/v1/docs
- ReDoc: http://localhost:8000/api/v1/redoc

## 🧪 Testing

```bash
# Frontend tests
npm run test
npm run test:e2e

# Backend tests
cd backend
pytest tests/
```

## 📊 Monitoring

The system includes:
- Health check endpoints
- Audit logging
- Error tracking ready for Sentry integration
- Analytics ready for Google Analytics/Mixpanel
- Performance monitoring hooks

## 🔄 Backup & Recovery

```bash
# Backup database
pg_dump habibi_dashboard > backup.sql

# Restore database
psql habibi_dashboard < backup.sql

# Trigger backup from admin panel
# Navigate to /admin > Database > Backup
```

## 🚨 Troubleshooting

### Database Connection Issues
- Check PostgreSQL is running
- Verify connection string in .env
- Ensure database exists and user has permissions

### Frontend Not Connecting to Backend
- Check CORS settings in backend
- Verify VITE_API_URL in frontend .env
- Check network/firewall settings

### Authentication Issues
- Clear browser cookies/localStorage
- Check JWT secret key is set
- Verify user is active and verified

## 📝 License

This project is configured for production use with enterprise-grade features.

## 🤝 Support

For issues or questions:
1. Check the documentation
2. Review existing issues
3. Contact support at support@habibi.com

## ✅ Production Checklist

Before going to production:

- [ ] Change default super admin password
- [ ] Generate secure SECRET_KEY
- [ ] Configure production database with backups
- [ ] Set up SSL certificates
- [ ] Configure email service (SMTP)
- [ ] Set up monitoring (Sentry, etc.)
- [ ] Configure CDN for static assets
- [ ] Set up rate limiting
- [ ] Enable 2FA for admin accounts
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline
- [ ] Load test the application
- [ ] Security audit
- [ ] GDPR/Privacy compliance
- [ ] Terms of Service and Privacy Policy

## 🎉 Ready to Deploy!

Your application is now fully configured with:
- ✅ Complete database schema with all tables
- ✅ Super admin with full control panel
- ✅ Production-ready authentication system
- ✅ Fully responsive UI for all devices
- ✅ Comprehensive error handling
- ✅ Ready for Vercel deployment
- ✅ All mock data replaced with real implementations
- ✅ Business logic implemented across all modules

Deploy with confidence! 🚀