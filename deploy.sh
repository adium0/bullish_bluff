#!/bin/bash

# Bluff Game Deployment Script
# This script deploys the entire project to production

set -e

echo "🚀 Starting Bluff Game deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required environment variables are set
check_env() {
    print_status "Checking environment variables..."
    
    if [ -z "$PRIVATE_KEY" ]; then
        print_error "PRIVATE_KEY environment variable is required"
        exit 1
    fi
    
    if [ -z "$SNOWTRACE_API_KEY" ]; then
        print_warning "SNOWTRACE_API_KEY not set - contract verification will be skipped"
    fi
    
    print_status "Environment check passed"
}

# Deploy smart contracts
deploy_contracts() {
    print_status "Deploying smart contracts to Avalanche Fuji testnet..."
    
    cd apps/contracts
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_status "Installing contract dependencies..."
        npm install
    fi
    
    # Compile contracts
    print_status "Compiling contracts..."
    npm run compile
    
    # Deploy contracts
    print_status "Deploying contracts..."
    npm run deploy
    
    # Get deployed contract address
    CONTRACT_ADDRESS=$(grep "BluffGame deployed to:" deployment.log | awk '{print $4}')
    
    if [ -z "$CONTRACT_ADDRESS" ]; then
        print_error "Failed to get contract address"
        exit 1
    fi
    
    print_status "Contract deployed to: $CONTRACT_ADDRESS"
    
    # Verify contract if API key is provided
    if [ ! -z "$SNOWTRACE_API_KEY" ]; then
        print_status "Verifying contract on Snowtrace..."
        npx hardhat verify --network fuji $CONTRACT_ADDRESS
    fi
    
    cd ../..
    
    # Export contract address for frontend
    echo "NEXT_PUBLIC_CONTRACT_ADDRESS=$CONTRACT_ADDRESS" > .env.contract
}

# Build frontend
build_frontend() {
    print_status "Building frontend..."
    
    cd apps/frontend
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_status "Installing frontend dependencies..."
        npm install
    fi
    
    # Build the application
    print_status "Building Next.js application..."
    npm run build
    
    cd ../..
}

# Build backend
build_backend() {
    print_status "Building backend..."
    
    cd apps/backend
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        print_status "Installing backend dependencies..."
        npm install
    fi
    
    # Build TypeScript
    print_status "Building TypeScript..."
    npm run build
    
    cd ../..
}

# Deploy to Vercel (frontend)
deploy_frontend() {
    print_status "Deploying frontend to Vercel..."
    
    cd apps/frontend
    
    # Check if Vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI not found. Please install it with: npm i -g vercel"
        print_status "You can deploy manually by running: vercel --prod"
        return
    fi
    
    # Deploy to Vercel
    vercel --prod --yes
    
    cd ../..
}

# Main deployment flow
main() {
    print_status "Starting deployment process..."
    
    # Check environment
    check_env
    
    # Deploy contracts first
    deploy_contracts
    
    # Build applications
    build_frontend
    build_backend
    
    # Deploy frontend
    deploy_frontend
    
    print_status "Deployment completed successfully!"
    print_status "Next steps:"
    print_status "1. Deploy backend to your preferred hosting service"
    print_status "2. Update environment variables in your hosting platform"
    print_status "3. Test the application thoroughly"
}

# Run main function
main "$@"
