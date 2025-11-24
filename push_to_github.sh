#!/bin/bash
# Push Holistic Healing App to GitHub

echo "🚀 Pushing code to GitHub..."
echo "Repository: https://github.com/Deepthi-1912/holistic-healing-app.git"
echo ""

cd /app

# Configure git
git config user.name "Deepthi Kommagani"
git config user.email "imdeepthikommagani@gmail.com"

# Add all changes
git add -A

# Commit if there are changes
git commit -m "Complete Holistic Healing app with mobile support" || echo "No changes to commit"

# Add remote (ignore if already exists)
git remote add origin https://github.com/Deepthi-1912/holistic-healing-app.git 2>/dev/null || echo "Remote already exists"

# Show what will be pushed
echo ""
echo "📦 Files ready to push:"
git log --oneline -5
echo ""

echo "✅ Git configured and ready!"
echo ""
echo "⚠️  GitHub authentication required!"
echo "Please create a Personal Access Token at:"
echo "https://github.com/settings/tokens"
echo ""
echo "Then run: git push -u origin main"
echo "Use the token as your password when prompted"
