# 🍎 MacBook Setup Guide - Build iOS & Android Apps

**Perfect! You have a Mac - you can build BOTH platforms!**

---

## ⚡ Quick Setup for MacBook (3-4 hours)

### Step 1: Install Homebrew (5 minutes)
```bash
# Open Terminal (Cmd + Space, type "Terminal")
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### Step 2: Install Required Tools (30 minutes)
```bash
# Install Node.js, Yarn, and Git
brew install node
brew install yarn
brew install git

# Verify installations
node --version   # Should show v20.x.x or v21.x.x
yarn --version   # Should show 1.22.x
git --version    # Should show 2.x.x
```

### Step 3: Install Xcode (2-3 hours - Large download)
```bash
# Open App Store
# Search "Xcode"
# Click "Get" or "Install"
# Wait for download (12-15 GB)

# After installation, open Xcode
# Accept license agreement
# Let it install additional components

# Install Command Line Tools
xcode-select --install

# Install CocoaPods (for iOS dependencies)
sudo gem install cocoapods
```

### Step 4: Install Android Studio (1 hour)
1. **Download:**
   - Go to: https://developer.android.com/studio
   - Download "Android Studio for Mac"
   - Open the downloaded DMG file
   - Drag Android Studio to Applications folder

2. **Setup Android Studio:**
   - Open Android Studio from Applications
   - Choose "Standard" installation
   - Let it download Android SDK (takes 20-30 minutes)
   - Install these SDK platforms:
     - ✅ Android 13.0 (API 33)
     - ✅ Android 14.0 (API 34)

3. **Set Environment Variables:**
   ```bash
   # Add to ~/.zshrc (or ~/.bash_profile if using bash)
   echo 'export ANDROID_HOME=$HOME/Library/Android/sdk' >> ~/.zshrc
   echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.zshrc
   echo 'export PATH=$PATH:$ANDROID_HOME/tools' >> ~/.zshrc
   echo 'export PATH=$PATH:$ANDROID_HOME/tools/bin' >> ~/.zshrc
   
   # Reload shell
   source ~/.zshrc
   
   # Verify
   echo $ANDROID_HOME  # Should show path
   ```

---

## 📦 Step 5: Get Your App Code

### Option A: Download from Emergent (Recommended)

**Ask Emergent support:**
- Request project export/download
- They might have a "Download Project" or "Export" button
- Or ask them to provide a Git repository URL

### Option B: Manual Copy (If needed)

Create a local folder and copy these files from your Emergent workspace:

```bash
# On your Mac, create project folder
mkdir -p ~/Projects/holistic-healing
cd ~/Projects/holistic-healing

# You'll need to copy:
# - /app/frontend/ (entire folder)
# - /app/backend/ (entire folder)
# - All documentation files
```

**Important files you MUST have:**
```
holistic-healing/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── capacitor.config.ts
│   └── capacitor.config.json
└── backend/
    ├── server.py
    ├── requirements.txt
    └── .env
```

---

## 🏗️ Step 6: Build Your First App (30 minutes)

### Navigate to Project
```bash
cd ~/Projects/holistic-healing/frontend
```

### Install Dependencies
```bash
yarn install
# This takes 10-15 minutes (downloads ~350MB)
# Grab a coffee ☕
```

### Build Production App
```bash
yarn build
# Takes 3-5 minutes
# Creates optimized build in 'build' folder
```

### Add iOS Platform
```bash
npx cap add ios
# Takes 2-3 minutes
# Creates 'ios' folder with Xcode project
```

### Add Android Platform
```bash
npx cap add android
# Takes 2-3 minutes
# Creates 'android' folder with Android Studio project
```

### Sync Capacitor
```bash
npx cap sync
# Copies your web app to native projects
```

---

## 📱 Step 7: Test on iOS (iPhone/iPad)

### Open in Xcode
```bash
npx cap open ios
# Xcode will open automatically
```

### In Xcode:

1. **Select Target Device:**
   - Top bar: Click device dropdown
   - Choose "iPhone 15 Pro" (or any simulator)
   - Or connect your iPhone via USB and select it

2. **Configure Signing:**
   - Click "App" in left sidebar
   - Go to "Signing & Capabilities" tab
   - Click "Add Account" and sign in with your Apple ID
   - Select your team
   - Xcode will auto-generate provisioning profile

3. **Run the App:**
   - Click ▶️ Play button (or Cmd + R)
   - First build takes 5-10 minutes
   - App will launch in simulator or on your iPhone

4. **Test Everything:**
   - ✅ Login/Register
   - ✅ Patient dashboard
   - ✅ Symptom selector
   - ✅ Appointments
   - ✅ Video calling (only on real device)

### Common iOS Issues:

**"No signing certificate found"**
```
Solution: Add your Apple ID in Xcode → Preferences → Accounts
```

**"Unable to boot simulator"**
```bash
# Reset simulator
xcrun simctl erase all
```

**Build fails**
```bash
# Clean and rebuild
cd ios/App
pod deintegrate
pod install
cd ../..
npx cap sync ios
```

---

## 🤖 Step 8: Test on Android

### Open in Android Studio
```bash
npx cap open android
# Android Studio will open automatically
```

### In Android Studio:

1. **Wait for Gradle Sync:**
   - Bottom right: "Gradle sync in progress..."
   - First time takes 10-15 minutes
   - Let it complete

2. **Create Virtual Device (if you don't have Android phone):**
   - Click "Device Manager" in right sidebar
   - Click "Create Device"
   - Choose "Pixel 7"
   - Download system image (Android 13 or 14)
   - Click "Finish"

3. **Or Connect Real Device:**
   - Enable Developer Options on your Android phone:
     - Settings → About Phone → Tap "Build Number" 7 times
   - Enable USB Debugging:
     - Settings → Developer Options → USB Debugging
   - Connect phone via USB
   - Allow debugging on phone

4. **Run the App:**
   - Select device from dropdown
   - Click green ▶️ Play button
   - App installs and launches
   - First build: 5-10 minutes

5. **Test Everything:**
   - Same checklist as iOS

### Common Android Issues:

**"SDK location not found"**
```bash
# Create local.properties
echo "sdk.dir=$HOME/Library/Android/sdk" > android/local.properties
```

**Gradle build fails**
```bash
cd android
./gradlew clean
cd ..
npx cap sync android
```

---

## 🎨 Step 9: Customize App Icon

### Create Your Icon (1024x1024 PNG)

Use Figma, Canva, or hire designer on Fiverr ($5-20)

**Requirements:**
- Size: 1024x1024 pixels
- Format: PNG (no transparency for iOS)
- Content: Your logo, no text
- Looks good when small (60x60)

### Generate All Icon Sizes

1. **Save your icon:**
   ```bash
   # Place in resources folder
   mkdir -p resources
   # Save as: resources/icon.png
   ```

2. **Install asset generator:**
   ```bash
   npm install -g @capacitor/assets
   ```

3. **Generate icons:**
   ```bash
   npx capacitor-assets generate --iconBackgroundColor '#10b981'
   # Creates all iOS and Android icon sizes
   ```

4. **Sync to native projects:**
   ```bash
   npx cap sync
   ```

---

## 📸 Step 10: Take Screenshots for Stores

### iOS Screenshots (Use iPhone Simulator)

```bash
# In Xcode, run app on these simulators:
# 1. iPhone 15 Pro Max (6.7")
# 2. iPhone 15 Pro (6.1")
# 3. iPhone 8 Plus (5.5")

# Take screenshots:
# Simulator → File → New Screen Shot
# Or press Cmd + S
```

**Screens to capture:**
1. Landing page
2. Login screen
3. Patient symptom selector (with Telugu)
4. Doctor case history form
5. Appointment screen
6. Diet compliance tracker
7. Video call screen (mock)

### Android Screenshots (Use Android Emulator)

Same screens, different device sizes.

---

## 🏪 Step 11: Publish to App Store (iOS)

### Prerequisites:
- [ ] Apple Developer Account ($99/year)
- [ ] App icon ready
- [ ] Screenshots ready
- [ ] Privacy policy URL
- [ ] App description written

### Create App in App Store Connect:

1. **Go to:** https://appstoreconnect.apple.com
2. **Click:** "My Apps" → "+" → "New App"
3. **Fill:**
   - Platform: iOS
   - Name: Holistic Healing
   - Language: English (U.S.)
   - Bundle ID: com.holistichealing.homeopathy
   - SKU: holistic-healing-2024
   - User Access: Full Access

4. **Fill App Information:**
   - Category: Medical
   - Secondary: Health & Fitness
   - Content Rights: Yes

5. **Pricing:** Free

6. **App Privacy:**
   - Fill questionnaire about data collection
   - Health data, personal info, usage data

### Archive and Upload:

```bash
# In Xcode:
# 1. Select "Any iOS Device (arm64)"
# 2. Product → Archive
# 3. Wait 5-10 minutes
# 4. In Organizer: "Distribute App"
# 5. Choose "App Store Connect"
# 6. Follow prompts
# 7. Upload
```

### Complete Store Listing:

- Upload screenshots (all required sizes)
- Write description (see sample below)
- Add keywords
- Set age rating
- Submit for review

**Review time:** 1-3 days

---

## 🎮 Step 12: Publish to Play Store (Android)

### Generate Signed APK/AAB:

1. **In Android Studio:**
   - Build → Generate Signed Bundle / APK
   - Choose "Android App Bundle"
   - Create new keystore:
     ```
     Location: ~/keystores/holistic-healing.jks
     Password: [Strong password - SAVE THIS!]
     Alias: holistic-healing
     Validity: 25 years
     ```
   - Fill certificate info
   - Choose "release" build
   - Click "Finish"

2. **IMPORTANT:** Back up keystore file!
   ```bash
   # Copy to multiple locations
   cp ~/keystores/holistic-healing.jks ~/Dropbox/
   cp ~/keystores/holistic-healing.jks ~/Google\ Drive/
   # You'll need this for ALL future updates!
   ```

### Create Play Store Listing:

1. **Go to:** https://play.google.com/console
2. **Pay $25** registration fee
3. **Create app**
4. **Upload AAB** file
5. **Fill store listing** (similar to iOS)
6. **Submit for review**

**Review time:** 1-7 days

---

## 📊 Sample App Description

```
Title: Holistic Healing - Homeopathic Care

Subtitle: Complete Homeopathy Management

Description:
Holistic Healing is your comprehensive platform for homeopathic healthcare. 
Connect with certified doctors, track symptoms in English and Telugu, and 
manage your health journey with ease.

Features:
🩺 Video Consultations - Face-to-face consultations with homeopathic doctors
❤️ Symptom Tracking - Visual symptom selector with 20 common conditions
🇮🇳 Bilingual Support - Full interface in English and Telugu
📋 Case Management - Comprehensive health history documentation
💊 Prescriptions - Detailed homeopathic treatment plans
🥗 Diet Plans - Personalized meal recommendations
📅 Appointments - Easy scheduling with timezone support
🔒 Secure & Private - HIPAA-compliant data handling

Perfect for:
✓ Patients seeking natural healing
✓ Doctors managing homeopathic practices
✓ Anyone interested in alternative medicine

Keywords: homeopathy,telemedicine,health,doctor,consultation,natural healing
```

---

## ⚡ Quick Command Reference

```bash
# Install dependencies
cd frontend
yarn install

# Build web app
yarn build

# Add platforms (first time only)
npx cap add ios
npx cap add android

# Sync after code changes
npx cap sync

# Open in IDEs
npx cap open ios      # Xcode
npx cap open android  # Android Studio

# Update Capacitor
npx cap update

# Clean build
rm -rf build node_modules
yarn install
yarn build
npx cap sync
```

---

## 🎯 Your Timeline (MacBook)

**Today (4 hours):**
- [ ] Install Homebrew, Node, Yarn
- [ ] Download/install Xcode
- [ ] Download/install Android Studio

**Tomorrow (3 hours):**
- [ ] Get your code from Emergent
- [ ] Run yarn install
- [ ] Run yarn build
- [ ] Add iOS and Android platforms

**Day 3 (4 hours):**
- [ ] Test on iOS simulator
- [ ] Test on Android emulator
- [ ] Test on real devices
- [ ] Fix any issues

**Day 4-5 (6 hours):**
- [ ] Create app icon
- [ ] Take screenshots
- [ ] Write descriptions
- [ ] Create privacy policy

**Week 2:**
- [ ] Submit to App Store
- [ ] Submit to Play Store
- [ ] Wait for approval
- [ ] 🎉 Launch!

**Total: ~17 hours active work + 1-2 weeks waiting**

---

## 💡 Mac-Specific Tips

### Terminal Shortcuts:
```bash
# Open Terminal quickly
Cmd + Space → type "Terminal" → Enter

# Clear terminal
Cmd + K

# Stop running process
Ctrl + C

# Navigate faster
cd ~/Projects/holistic-healing/frontend
```

### Xcode Tips:
- Clean build: Cmd + Shift + K
- Build: Cmd + B
- Run: Cmd + R
- Stop: Cmd + .

### Android Studio Tips:
- Clean: Build → Clean Project
- Rebuild: Build → Rebuild Project
- Sync Gradle: File → Sync Project with Gradle Files

---

## 🚨 Important: Don't Lose These!

**Save in 3 places:**
1. Android keystore file
2. Keystore passwords
3. Apple Developer credentials

**Backup locations:**
- iCloud Drive
- Google Drive
- External hard drive
- Password manager (1Password, LastPass)

---

## ✅ You're Ready!

With your MacBook, you have everything needed to build professional iOS and Android apps!

**Next Steps:**
1. Start installations NOW (tools take time)
2. While installing, contact Emergent for code export
3. Tomorrow, build your first apps
4. Next week, submit to stores

You can build BOTH platforms on one machine! 🎉
