#!/bin/bash

# Test runner script with environment setup

set -e

echo "🧪 Setting up test environment..."

# Load test environment variables
export NODE_ENV=test
if [ -f .env.test ]; then
    export $(cat .env.test | sed 's/#.*//g' | xargs)
fi

# Check if test database exists and create if needed
echo "📊 Setting up test database..."
npm run db:create 2>/dev/null || echo "Database already exists or creation failed"

# Run database migrations for test environment
echo "🔄 Running database sync..."
NODE_ENV=test node -e "
const db = require('./src/models');
db.sequelize.sync({ force: true, logging: false }).then(() => {
    console.log('Test database synced successfully');
    process.exit(0);
}).catch(err => {
    console.error('Failed to sync test database:', err);
    process.exit(1);
});
"

echo "🏃‍♂️ Running tests..."

# Run tests based on argument
case "${1:-all}" in
    "unit")
        echo "Running unit tests..."
        npm run test:unit
        ;;
    "integration")
        echo "Running integration tests..."
        npm run test:integration
        ;;
    "e2e")
        echo "Running end-to-end tests..."
        npm run test:e2e
        ;;
    "coverage")
        echo "Running tests with coverage..."
        npm run test:coverage
        ;;
    "watch")
        echo "Running tests in watch mode..."
        npm run test:watch
        ;;
    *)
        echo "Running all tests..."
        npm test
        ;;
esac

echo "✅ Tests completed!"
