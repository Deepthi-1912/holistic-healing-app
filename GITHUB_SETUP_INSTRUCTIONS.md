# 🔀 Push Your Code to GitHub - Step by Step

## Step 1: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `holistic-healing-app`
3. Description: `Professional homeopathic consultation platform`
4. **Private** (recommended)
5. **DO NOT** initialize with README
6. Click "Create repository"

## Step 2: Copy Your Repository URL

You'll see a screen with your new empty repository.

**Copy this URL** (it will look like):
```
https://github.com/YOUR_USERNAME/holistic-healing-app.git
```

## Step 3: Push Code from Emergent

**Option A: Have me do it (respond with your GitHub URL)**

Just reply with your GitHub repository URL and I'll push the code for you.

**Option B: Alternative - Download and Push Locally**

If you can download this entire project as a ZIP:

1. Extract the ZIP to your Mac
2. Open Terminal and navigate to the folder
3. Run these commands:

```bash
cd ~/Downloads/holistic-healing-app  # or wherever you extracted

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Complete Holistic Healing app"

# Add your GitHub remote (replace with YOUR URL)
git remote add origin https://github.com/YOUR_USERNAME/holistic-healing-app.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 4: Verify on GitHub

1. Go to your repository URL
2. You should see all your files:
   - frontend/
   - backend/
   - README files
   - etc.

## Step 5: Clone to Work Directory

Now you can clone it to a clean working directory:

```bash
cd ~/Projects
mkdir -p ~/Projects
git clone https://github.com/YOUR_USERNAME/holistic-healing-app.git
cd holistic-healing-app
```

## Step 6: Build the App

```bash
cd frontend
yarn install
yarn build
npx cap add ios
npx cap add android
npx cap sync
npx cap open ios
```

---

## Authentication Required?

If Git asks for username/password when pushing:

**Use Personal Access Token:**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name: "Holistic Healing App"
4. Check: `repo` (all repo permissions)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)
7. Use this token as your password when Git asks

---

## Quick Reference

```bash
# Check git status
git status

# View commit history
git log --oneline

# Check remote
git remote -v

# Pull latest changes
git pull origin main

# Push changes
git add .
git commit -m "Your message"
git push origin main
```
