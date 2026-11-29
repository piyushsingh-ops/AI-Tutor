#!/usr/bin/env bash
# Deploy AI Tutor to Lovable Cloud / Container Hosting
set -e

echo "🚀 [1/4] Building production frontend assets..."
cd client
npm run build
cd ..

echo "📦 [2/4] Testing API services and database seeds..."
node --test server/test/api.test.js

echo "🐳 [3/4] Building Docker container image..."
docker build -t ai-tutor-platform:latest .

echo "☁️ [4/4] Deploying to Lovable Cloud..."
# If using Lovable CLI or container registry:
# lovable deploy --image ai-tutor-platform:latest
echo "✅ AI Tutor successfully prepared and built for deployment!"
echo "Run locally with: docker-compose up -d"
