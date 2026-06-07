#!/bin/bash
# Accessify Quick Start Script
set -e

echo ""
echo "🚀 Accessify — Universal Web Accessibility Platform"
echo "======================================================"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "⚠️  Node.js 18+ required. Current: $(node -v)"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check MongoDB
if command -v mongod &> /dev/null; then
  echo "✅ MongoDB detected"
else
  echo "⚠️  MongoDB not found. Install from https://www.mongodb.com/try/download/community"
  echo "   Or use MongoDB Atlas (update MONGO_URI in server/.env)"
fi

echo ""
echo "📦 Installing dependencies..."

# Install root deps
npm install --silent

# Install server deps
echo "   → Server dependencies..."
cd server
npm install --silent

# Create .env if missing
if [ ! -f .env ]; then
  cp .env.example .env
  echo ""
  echo "⚠️  Created server/.env from template"
  echo "   ➜ Add your ANTHROPIC_API_KEY to server/.env"
fi
cd ..

# Install client deps
echo "   → Client dependencies..."
cd client
npm install --silent
cd ..

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Next steps:"
echo ""
echo "  1. Edit server/.env → add ANTHROPIC_API_KEY"
echo ""
echo "  2. Start the app:"
echo "     npm run dev"
echo ""
echo "  3. Open http://localhost:3000"
echo ""
echo "  4. (Optional) Seed demo data:"
echo "     cd server && npm run seed"
echo ""
echo "  5. Load browser extension:"
echo "     chrome://extensions → Developer Mode → Load unpacked → /extension"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
