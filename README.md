# Habibi Dashboard

A complete property management system with a React frontend and FastAPI backend. Full-featured, production-ready platform for managing short-term rental properties with booking system, financial tracking, and comprehensive admin panel.

## ✨ Features

### 🏠 Property Management
- Complete property CRUD operations with full validation
- Property search and filtering system
- Multi-image upload and management
- Availability calendar management
- Dynamic pricing and fee structure
- Property performance analytics
- Owner and manager access control

### 📅 Booking System
- Real-time availability checking
- Automated booking confirmation and payment processing
- Guest management and communication
- Check-in/check-out workflow
- Booking modification and cancellation handling
- Multi-channel booking support (direct, Airbnb, Booking.com)

### 💰 Financial Management
- Comprehensive financial tracking and reporting
- Real-time ROI calculations and performance metrics
- Automated expense categorization
- Monthly and yearly financial reports
- Revenue optimization analytics
- Commission tracking for property managers

### 👥 User Management & Authentication
- JWT-based authentication with refresh tokens
- Role-based access control (Admin, Owner, Manager, Guest)
- Rate limiting and security features
- User profile management
- Password reset and email verification

### 🎛️ Admin Panel
- Comprehensive system dashboard with real-time metrics
- User management and bulk operations
- Property oversight and featured listing management
- Financial reports and analytics
- System configuration and settings
- Booking management and oversight

### 💳 Payment Processing
- Multiple payment processor support (Stripe, PayPal)
- Secure payment handling with webhook integration
- Automated refund processing
- Payment method management
- Transaction tracking and reporting

### 📊 Investment Tracking
- Investment portfolio management
- ROI calculations and performance tracking
- Ownership percentage tracking for partial investments
- Investment reports and analytics
- Investor dashboard and communications

### 🔧 Technical Features
- Modern React with TypeScript and strict type safety
- FastAPI backend with comprehensive API documentation
- PostgreSQL database with optimized queries
- Real-time data synchronization
- Responsive design for all devices
- Production-ready deployment configuration

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Node.js (v18+) for local development
- Python 3.11+ for local development

### Setup and Installation

#### Using Docker (Recommended)

1. Clone the repository
```sh
git clone https://github.com/yourusername/habibi-dashboard.git
cd habibi-dashboard
```

2. Start the application with Docker Compose
```sh
docker-compose up
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 8000
- Frontend development server on port 5173

3. Access the application:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/api/v1/docs

#### Local Development Setup

##### Backend

1. Set up a Python virtual environment
```sh
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

2. Set up the database (requires PostgreSQL installed)
```sh
# Create a .env file with your database settings
alembic upgrade head
```

3. Run the backend server
```sh
uvicorn app.main:app --reload
```

##### Frontend

1. Install dependencies
```sh
npm install
```

2. Start the development server
```sh
npm run dev
```

### Default Credentials

For development purposes, a default admin user is created:
- Email: admin@habibi.com  
- Password: admin123!

**🚨 Important**: Change these credentials immediately in production!

## Project Structure

```
habibi-dashboard/
├── backend/              # FastAPI backend
│   ├── app/              # Application code
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Core functionality (config, security)
│   │   ├── crud/         # Database CRUD operations
│   │   ├── db/           # Database setup
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── main.py       # Application entry point
│   ├── migrations/       # Alembic migrations
│   └── tests/            # Backend tests
├── src/                  # React frontend
│   ├── api/              # API client services
│   ├── components/       # React components
│   ├── contexts/         # React contexts
│   ├── hooks/            # Custom React hooks
│   ├── layouts/          # Page layouts
│   ├── lib/              # Utility functions
│   └── pages/            # Page components
├── docker-compose.yml    # Docker Compose configuration
├── Dockerfile.frontend   # Frontend Dockerfile
└── backend/Dockerfile    # Backend Dockerfile
```

## Testing

### Backend Tests
```sh
cd backend
pytest
```

### Frontend Tests
```sh
npm test
```

## 🚀 Production Deployment

### Quick Deploy to Vercel

1. **Prepare Environment**: Copy `.env.production` and configure your values
2. **Set up Database**: Use Neon, Supabase, or any PostgreSQL provider
3. **Deploy**: Run `./deployment/deploy.sh` or deploy manually

```bash
# Automated deployment
./deployment/deploy.sh

# Manual deployment
npm install && npm run build && vercel --prod
```

### Detailed Deployment Guide

See [DEPLOYMENT.md](DEPLOYMENT.md) for comprehensive deployment instructions including:

- Database setup (PostgreSQL)
- Environment configuration
- Payment processor setup (Stripe, PayPal)
- Email service configuration
- Domain configuration
- Security best practices
- Monitoring and maintenance

### Docker Deployment (Alternative)

For containerized deployment:

```bash
# Development
docker-compose up

# Production
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Environment Variables

Key production environment variables:

```env
DATABASE_URI=postgresql+asyncpg://user:pass@host:port/db
SECRET_KEY=your-super-secure-secret-key
STRIPE_API_KEY=sk_live_your_stripe_key
FRONTEND_URL=https://yourdomain.com
FIRST_SUPERUSER=admin@yourdomain.com
FIRST_SUPERUSER_PASSWORD=secure-password
```

See `.env.production` for the complete list.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
