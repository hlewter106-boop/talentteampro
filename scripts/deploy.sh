#!/bin/bash

# TalentTeam Full Stack Deployment Script
# Usage: ./scripts/deploy.sh [backend-platform] [frontend-platform]
# Example: ./scripts/deploy.sh railway vercel

set -e

BACKEND_PLATFORM=${1:-railway}
FRONTEND_PLATFORM=${2:-vercel}
echo "🚀 Deploying TalentTeam Backend to $BACKEND_PLATFORM and Frontend to $FRONTEND_PLATFORM..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    
    print_success "Dependencies check passed"
}

# Validate environment variables
validate_environment() {
    print_status "Validating environment configuration..."
    
    if [ ! -f ".env" ]; then
        print_error ".env file not found"
        print_warning "Please copy .env.example to .env and configure your variables"
        exit 1
    fi
    
    # Check for required variables
    if ! grep -q "VITE_SUPABASE_URL=" .env || grep -q "your-supabase-url-here" .env; then
        print_error "VITE_SUPABASE_URL not configured in .env"
        exit 1
    fi
    
    if ! grep -q "VITE_SUPABASE_ANON_KEY=" .env || grep -q "your-supabase-anon-key-here" .env; then
        print_error "VITE_SUPABASE_ANON_KEY not configured in .env"
        exit 1
    fi
    
    print_success "Environment validation passed"
}

# Run tests and linting
run_quality_checks() {
    print_status "Running quality checks..."
    
    # Type checking
    print_status "Running TypeScript type check..."
    npm run type-check
    
    # Linting
    print_status "Running ESLint..."
    npm run lint
    
    print_success "Quality checks passed"
}

# Build the application
build_application() {
    print_status "Building application for $ENVIRONMENT..."
    
    # Clean previous build
    if [ -d "dist" ]; then
        rm -rf dist
        print_status "Cleaned previous build"
    fi
    
    # Install dependencies
    print_status "Installing dependencies..."
    npm ci
    
    # Build
    if [ "$ENVIRONMENT" = "production" ]; then
        npm run build:production
    else
        npm run build
    fi
    
    print_success "Build completed successfully"
}

# Verify build output
verify_build() {
    print_status "Verifying build output..."
    
    if [ ! -d "dist" ]; then
        print_error "Build directory not found"
        exit 1
    fi
    
    if [ ! -f "dist/index.html" ]; then
        print_error "index.html not found in build output"
        exit 1
    fi
    
    # Check build size
    BUILD_SIZE=$(du -sh dist | cut -f1)
    print_status "Build size: $BUILD_SIZE"
    
    # Check for critical files
    CRITICAL_FILES=("manifest.json" "sw.js" "icon-192.png" "icon-512.png")
    for file in "${CRITICAL_FILES[@]}"; do
        if [ ! -f "dist/$file" ]; then
            print_warning "Critical file missing: $file"
        fi
    done
    
    print_success "Build verification completed"
}

# Deploy to different platforms
deploy_to_platform() {
    case $ENVIRONMENT in
        "bolt")
            print_status "Deploying to Bolt Hosting..."
            print_warning "Please use the deploy button in the Bolt interface"
            ;;
        "vercel")
            print_status "Deploying to Vercel..."
            if command -v vercel &> /dev/null; then
                vercel --prod
            else
                print_error "Vercel CLI not installed. Run: npm install -g vercel"
                exit 1
            fi
            ;;
        "netlify")
            print_status "Deploying to Netlify..."
            if command -v netlify &> /dev/null; then
                netlify deploy --prod --dir=dist
            else
                print_error "Netlify CLI not installed. Run: npm install -g netlify-cli"
                exit 1
            fi
            ;;
        "docker")
            print_status "Building Docker image..."
            docker build -f docker/Dockerfile -t talentteam:latest .
            print_success "Docker image built successfully"
            ;;
        *)
            print_status "Build completed. Upload the 'dist' folder to your hosting provider."
            ;;
    esac
}

# Main deployment flow
main() {
    echo "🎭 TalentTeam Deployment Script"
    echo "================================"
    
    check_dependencies
    validate_environment
    run_quality_checks
    build_application
    verify_build
    deploy_to_platform
    
    print_success "Deployment process completed!"
    print_status "Next steps:"
    echo "  1. Test the deployed application"
    echo "  2. Verify database connectivity"
    echo "  3. Check PWA installation"
    echo "  4. Monitor performance and errors"
    echo ""
    print_status "For support, visit: https://docs.talentteam.com"
}

# Run main function
main