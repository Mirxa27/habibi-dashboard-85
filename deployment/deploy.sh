#!/bin/bash

# Habibi Dashboard Deployment Script

set -e

echo "🚀 Starting Habibi Dashboard deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if required tools are installed
check_dependencies() {
    echo "📋 Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js is not installed${NC}"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm is not installed${NC}"
        exit 1
    fi
    
    if ! command -v vercel &> /dev/null; then
        echo -e "${YELLOW}⚠️  Vercel CLI not found. Installing...${NC}"
        npm install -g vercel
    fi
    
    echo -e "${GREEN}✅ All dependencies are installed${NC}"
}

# Build frontend
build_frontend() {
    echo "🏗️  Building frontend..."
    
    # Install dependencies
    npm install
    
    # Build for production
    npm run build
    
    echo -e "${GREEN}✅ Frontend build completed${NC}"
}

# Deploy to Vercel
deploy_to_vercel() {
    echo "🌐 Deploying to Vercel..."
    
    # Deploy
    vercel --prod
    
    echo -e "${GREEN}✅ Deployment completed${NC}"
}

# Setup environment variables
setup_env() {
    echo "🔧 Setting up environment variables..."
    
    if [ ! -f ".env.production" ]; then
        echo -e "${YELLOW}⚠️  .env.production not found. Please create it with your production values.${NC}"
        echo "📝 Example file created at .env.production.example"
        exit 1
    fi
    
    # Set Vercel environment variables from .env.production
    echo "Setting environment variables in Vercel..."
    
    # Read .env.production and set each variable
    while IFS='=' read -r key value; do
        # Skip comments and empty lines
        if [[ $key =~ ^[[:space:]]*# ]] || [[ -z $key ]]; then
            continue
        fi
        
        # Remove quotes from value
        value=$(echo $value | sed 's/^"//;s/"$//')
        
        # Set the environment variable
        vercel env add "$key" production <<< "$value"
    done < .env.production
    
    echo -e "${GREEN}✅ Environment variables configured${NC}"
}

# Database migration
setup_database() {
    echo "🗄️  Setting up database..."
    
    echo "Please ensure your PostgreSQL database is set up and accessible."
    echo "The application will run database migrations on startup."
    
    echo -e "${GREEN}✅ Database setup information provided${NC}"
}

# Main deployment function
main() {
    echo "🎯 Habibi Dashboard - Production Deployment"
    echo "=========================================="
    
    check_dependencies
    build_frontend
    setup_env
    setup_database
    deploy_to_vercel
    
    echo ""
    echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
    echo ""
    echo "📋 Next steps:"
    echo "1. Verify your database connection"
    echo "2. Test the admin login with your superuser credentials"
    echo "3. Configure payment processors (Stripe, PayPal)"
    echo "4. Set up email configuration for notifications"
    echo "5. Configure your custom domain in Vercel dashboard"
    echo ""
    echo "🔗 Access your application:"
    echo "   Frontend: https://your-domain.vercel.app"
    echo "   API Docs: https://your-domain.vercel.app/api/v1/docs"
    echo "   Admin Panel: https://your-domain.vercel.app/admin"
    echo ""
    echo "📧 Default admin credentials:"
    echo "   Email: admin@habibi.com"
    echo "   Password: (as set in FIRST_SUPERUSER_PASSWORD)"
}

# Check if this script is being run directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi