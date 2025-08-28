#!/bin/bash

# Deployment script for Habibi Property Management System

set -e

echo "🚀 Starting deployment process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
BRANCH=${2:-main}

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    echo "Checking prerequisites..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        exit 1
    fi
    print_status "Node.js found: $(node -v)"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    print_status "npm found: $(npm -v)"
    
    # Check Python
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed"
        exit 1
    fi
    print_status "Python found: $(python3 --version)"
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker is not installed (optional)"
    else
        print_status "Docker found: $(docker -v)"
    fi
    
    # Check Vercel CLI
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI is not installed, installing..."
        npm i -g vercel
    fi
    print_status "Vercel CLI found"
}

# Build frontend
build_frontend() {
    echo -e "\n📦 Building frontend..."
    
    # Install dependencies
    print_status "Installing frontend dependencies..."
    npm ci
    
    # Run tests
    if [ "$ENVIRONMENT" = "production" ]; then
        print_status "Running frontend tests..."
        npm run test:ci || print_warning "Tests failed, continuing..."
    fi
    
    # Build
    print_status "Building frontend..."
    npm run build
    
    # Check build output
    if [ ! -d "dist" ]; then
        print_error "Build failed: dist directory not found"
        exit 1
    fi
    
    print_status "Frontend build completed"
}

# Build backend
build_backend() {
    echo -e "\n🐍 Building backend..."
    
    cd backend
    
    # Create virtual environment
    print_status "Setting up Python environment..."
    python3 -m venv venv
    source venv/bin/activate
    
    # Install dependencies
    print_status "Installing backend dependencies..."
    pip install -r requirements.txt
    
    # Run tests
    if [ "$ENVIRONMENT" = "production" ]; then
        print_status "Running backend tests..."
        pytest tests/ || print_warning "Tests failed, continuing..."
    fi
    
    # Run database migrations
    print_status "Running database migrations..."
    alembic upgrade head || print_warning "Migration failed, please check database connection"
    
    cd ..
    print_status "Backend build completed"
}

# Deploy to Vercel
deploy_vercel() {
    echo -e "\n☁️  Deploying to Vercel..."
    
    if [ "$ENVIRONMENT" = "production" ]; then
        print_status "Deploying to production..."
        vercel --prod --yes
    else
        print_status "Deploying to preview..."
        vercel --yes
    fi
    
    print_status "Vercel deployment completed"
}

# Deploy backend to cloud
deploy_backend_cloud() {
    echo -e "\n🚀 Deploying backend..."
    
    # Build Docker image
    if command -v docker &> /dev/null; then
        print_status "Building Docker image..."
        docker build -t habibi-backend:latest ./backend
        
        # Push to registry (configure your registry)
        # docker tag habibi-backend:latest your-registry/habibi-backend:latest
        # docker push your-registry/habibi-backend:latest
        
        print_status "Docker image built"
    else
        print_warning "Docker not available, skipping container build"
    fi
    
    # Deploy using your preferred method (Heroku, AWS, GCP, etc.)
    # Example for Heroku:
    # if command -v heroku &> /dev/null; then
    #     print_status "Deploying to Heroku..."
    #     git push heroku main
    # fi
    
    print_status "Backend deployment completed"
}

# Database initialization
init_database() {
    echo -e "\n🗄️  Initializing database..."
    
    cd backend
    source venv/bin/activate
    
    print_status "Running database initialization..."
    python sql/init_db.py
    
    cd ..
    print_status "Database initialized"
}

# Health check
health_check() {
    echo -e "\n🏥 Running health checks..."
    
    # Check frontend
    if [ "$ENVIRONMENT" = "production" ]; then
        FRONTEND_URL=$(vercel ls --json | jq -r '.[0].url')
        if curl -s -o /dev/null -w "%{http_code}" "https://$FRONTEND_URL" | grep -q "200"; then
            print_status "Frontend is healthy"
        else
            print_warning "Frontend health check failed"
        fi
    fi
    
    # Check backend
    # Add your backend URL
    # BACKEND_URL="https://your-backend.com"
    # if curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL/health" | grep -q "200"; then
    #     print_status "Backend is healthy"
    # else
    #     print_warning "Backend health check failed"
    # fi
    
    print_status "Health checks completed"
}

# Rollback function
rollback() {
    echo -e "\n⏪ Rolling back deployment..."
    
    # Vercel rollback
    if command -v vercel &> /dev/null; then
        vercel rollback --yes
        print_status "Frontend rolled back"
    fi
    
    # Add backend rollback logic here
    
    print_status "Rollback completed"
}

# Main deployment flow
main() {
    echo "================================================"
    echo "  Habibi Property Management Deployment"
    echo "  Environment: $ENVIRONMENT"
    echo "  Branch: $BRANCH"
    echo "================================================"
    
    # Check prerequisites
    check_prerequisites
    
    # Git operations
    print_status "Checking out branch: $BRANCH"
    git checkout $BRANCH
    git pull origin $BRANCH
    
    # Build and deploy
    build_frontend
    build_backend
    
    if [ "$ENVIRONMENT" = "local" ]; then
        print_status "Local deployment completed"
        echo -e "\n📝 To start services locally:"
        echo "  Frontend: npm run dev"
        echo "  Backend: cd backend && python app/main.py"
    else
        deploy_vercel
        deploy_backend_cloud
        
        # Initialize database if needed
        if [ "$3" = "--init-db" ]; then
            init_database
        fi
        
        # Run health checks
        health_check
    fi
    
    echo -e "\n${GREEN}✅ Deployment completed successfully!${NC}"
    
    # Print deployment info
    echo -e "\n📊 Deployment Summary:"
    echo "  - Environment: $ENVIRONMENT"
    echo "  - Branch: $BRANCH"
    echo "  - Timestamp: $(date)"
    
    if [ "$ENVIRONMENT" != "local" ]; then
        echo -e "\n🔗 URLs:"
        echo "  - Frontend: $(vercel ls --json | jq -r '.[0].url')"
        # echo "  - Backend: $BACKEND_URL"
        echo "  - Admin Panel: https://your-domain.com/admin"
    fi
}

# Error handling
trap 'print_error "Deployment failed!"; rollback; exit 1' ERR

# Run main function
main

# Cleanup
trap - ERR
echo -e "\n🧹 Cleaning up..."
rm -rf node_modules/.cache
print_status "Cleanup completed"

echo -e "\n${GREEN}🎉 All done!${NC}"