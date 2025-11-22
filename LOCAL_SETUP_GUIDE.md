# 🚀 Build Native Apps Locally - Complete Step-by-Step Guide

## 📋 Prerequisites Checklist

### **For Android Apps:**
- [ ] Windows 10/11, macOS, or Linux computer
- [ ] At least 8GB RAM (16GB recommended)
- [ ] 10GB free disk space
- [ ] Good internet connection (for downloading tools)

### **For iOS Apps (Optional):**
- [ ] macOS computer (Monterey or later)
- [ ] Apple ID
- [ ] Apple Developer Account ($99/year)

---

## 🔧 STEP 1: Install Required Software

### **A. Install Node.js**

1. Go to: https://nodejs.org/
2. Download **LTS version** (e.g., v20.x.x)
3. Run installer with default settings
4. Verify installation:
   ```bash
   node --version  # Should show v20.x.x
   npm --version   # Should show 10.x.x
   ```

### **B. Install Yarn Package Manager**

```bash
npm install -g yarn
yarn --version  # Should show 1.22.x
```

### **C. Install Git**

1. Go to: https://git-scm.com/downloads
2. Download and install
3. Verify:
   ```bash
   git --version
   ```

### **D. Install Android Studio (For Android)**

1. Go to: https://developer.android.com/studio
2. Download Android Studio
3. Run installer
4. During setup, ensure these are checked:
   - ✅ Android SDK
   - ✅ Android SDK Platform
   - ✅ Android Virtual Device
5. After installation, open Android Studio
6. Go to: Settings → Appearance & Behavior → System Settings → Android SDK
7. Install:
   - ✅ Android SDK Platform 33 (Android 13.0)
   - ✅ Android SDK Platform 34 (Android 14.0)
8. Go to SDK Tools tab and install:
   - ✅ Android SDK Build-Tools
   - ✅ Android SDK Command-line Tools
   - ✅ Android Emulator

### **E. Set Android Environment Variables**

**On Windows:**
1. Search "Environment Variables" in Windows
2. Click "Environment Variables" button
3. Under "System variables", click "New"
4. Add these:
   ```
   ANDROID_HOME = C:\Users\YourUsername\AppData\Local\Android\Sdk
   ```
5. Edit "Path" variable and add:
   ```
   %ANDROID_HOME%\platform-tools
   %ANDROID_HOME%\tools
   %ANDROID_HOME%\tools\bin
   ```

**On macOS/Linux:**
Add to `~/.bashrc` or `~/.zshrc`:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

Then run: `source ~/.bashrc` or `source ~/.zshrc`

### **F. Install Xcode (For iOS - macOS Only)**

1. Open Mac App Store
2. Search "Xcode"
3. Download and install (it's large, ~15GB)
4. Open Xcode, accept license agreement
5. Install Command Line Tools:
   ```bash
   xcode-select --install
   ```
6. Install CocoaPods:
   ```bash
   sudo gem install cocoapods
   ```

---

## 📦 STEP 2: Get Your App Code

### **Option A: Using Emergent's Export Feature (If Available)**

Check if there's a way to export/download your entire project from Emergent.

### **Option B: Copy Files Manually**

I'll create a deployment package for you. You'll need these key files:

1. **Backend Files:**
   - `/app/backend/server.py`
   - `/app/backend/requirements.txt`
   - `/app/backend/.env`

2. **Frontend Files:**
   - All files in `/app/frontend/`
   - Especially: `src/`, `public/`, `package.json`, `capacitor.config.ts`

### **Option C: Request Project Archive**

Ask Emergent support to provide a downloadable archive of your entire `/app` directory.

---

## 🏗️ STEP 3: Build the App Locally

Once you have the code on your local computer:

### **1. Navigate to Frontend Directory**
```bash
cd /path/to/your/app/frontend
```

### **2. Install Dependencies**
```bash
yarn install
# This will take 5-10 minutes
```

### **3. Build the Production App**
```bash
yarn build
# This will take 2-5 minutes
# Creates optimized production build in 'build' folder
```

### **4. Add Mobile Platforms**

**For Android:**
```bash
npx cap add android
```

**For iOS (macOS only):**
```bash
npx cap add ios
```

### **5. Sync Capacitor**
```bash
npx cap sync
```

This copies your web app into native projects and updates plugins.

---

## 📱 STEP 4: Build Android App

### **Method 1: Using Android Studio (Recommended)**

1. **Open Android Studio**
   ```bash
   npx cap open android
   ```

2. **Wait for Gradle sync** (first time takes 10-15 minutes)

3. **Connect Android Device or Start Emulator**
   - Physical device: Enable USB Debugging in Developer Options
   - Emulator: Click "Device Manager" → "Create Device"

4. **Run the App (Test)**
   - Click green "Run" ▶️ button
   - Select your device
   - App will install and launch

5. **Build Release APK (For Distribution)**
   - Click: Build → Generate Signed Bundle / APK
   - Choose: "Android App Bundle" (for Play Store) or "APK" (for direct sharing)
   - Create new keystore (SAVE THIS FILE AND PASSWORD!)
   - Fill in key details
   - Choose "release" build variant
   - Click "Finish"
   - APK/AAB will be saved in: `android/app/release/`

### **Method 2: Command Line**

**Build Debug APK (for testing):**
```bash
cd android
./gradlew assembleDebug
# APK location: android/app/build/outputs/apk/debug/app-debug.apk
```

**Build Release APK:**
```bash
# First, create keystore
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000

# Then build
./gradlew assembleRelease

# APK location: android/app/build/outputs/apk/release/app-release-unsigned.apk
```

---

## 🍎 STEP 5: Build iOS App (macOS Only)

### **1. Open Xcode**
```bash
npx cap open ios
```

### **2. Configure Signing**
1. In Xcode, select "App" target
2. Go to "Signing & Capabilities" tab
3. Select your team (Apple Developer account)
4. Xcode will automatically handle provisioning

### **3. Run on Simulator (Test)**
1. Select iPhone simulator from device dropdown
2. Click "Run" ▶️ button
3. App will launch in simulator

### **4. Run on Physical Device**
1. Connect iPhone via USB
2. Trust the computer on iPhone
3. Select your iPhone from device dropdown
4. Click "Run" ▶️

### **5. Archive for App Store**
1. Select "Any iOS Device (arm64)" from device dropdown
2. Click: Product → Archive
3. Wait for archive to complete (5-10 minutes)
4. In Organizer window:
   - Click "Distribute App"
   - Choose "App Store Connect"
   - Follow prompts to upload

---

## 🎨 STEP 6: Customize App Icons & Splash Screens

### **Generate All Required Icons**

1. **Create Master Icon** (1024x1024 PNG with no transparency)
   - Save as: `frontend/resources/icon.png`

2. **Create Splash Screen** (2732x2732 PNG)
   - Save as: `frontend/resources/splash.png`

3. **Install Capacitor Assets**
   ```bash
   npm install -g @capacitor/assets
   ```

4. **Generate All Sizes**
   ```bash
   npx capacitor-assets generate --iconBackgroundColor '#10b981' --splashBackgroundColor '#10b981'
   ```

This will create all required icon and splash screen sizes for both platforms.

---

## 📤 STEP 7: Publish to App Stores

### **Google Play Store (Android)**

1. **Create Google Play Console Account**
   - Go to: https://play.google.com/console
   - Pay $25 one-time registration fee
   - Accept agreements

2. **Create New App**
   - Click "Create app"
   - Fill in details:
     - **App name**: Holistic Healing
     - **Default language**: English (United States)
     - **App/Game**: App
     - **Free/Paid**: Free

3. **Complete Setup Checklist**

   **A. App access**
   - Declare if special access needed
   - For your app: "All functionality is available without restrictions"

   **B. Ads**
   - Select: "No, my app does not contain ads"

   **C. Content rating**
   - Complete questionnaire
   - Medical app, no violence/mature content
   - Will receive "Everyone" rating

   **D. Target audience**
   - Age groups: 18 and older
   - NOT designed for children

   **E. News app**
   - Select: "No"

   **F. COVID-19 contact tracing/status apps**
   - Select: "No"

   **G. Data safety**
   - Declare what data you collect:
     - ✅ Personal info (name, email)
     - ✅ Health info (symptoms, medical history)
     - ✅ App activity (appointments, usage)
   - Purpose: "App functionality", "Analytics"
   - Data is encrypted in transit
   - Users can request deletion

   **H. App category**
   - Category: Medical
   - Tags: health, homeopathy, telemedicine

4. **Upload Release**
   - Go to "Production" → "Create new release"
   - Upload your AAB file
   - Add release notes:
     ```
     Initial release of Holistic Healing homeopathic consultation platform.
     Features: Online consultations, symptom tracking, diet management, video calls.
     ```

5. **Store Listing**
   - **App name**: Holistic Healing
   - **Short description**: Professional homeopathic care platform
   - **Full description**: (Write 2-3 paragraphs about features)
   - **App icon**: Upload 512x512 PNG
   - **Feature graphic**: Create 1024x500 image
   - **Screenshots**: Upload 2-8 phone screenshots (1080x1920)
   - **Video** (optional): YouTube link to demo

6. **Pricing & Distribution**
   - Free app
   - Select countries: India + others
   - Content guidelines: Agree

7. **Submit for Review**
   - Click "Send for review"
   - Review takes 1-7 days
   - You'll receive email when approved

### **Apple App Store (iOS)**

1. **Create Apple Developer Account**
   - Go to: https://developer.apple.com/programs/
   - Enroll ($99/year)
   - Wait for approval (1-2 days)

2. **Create App in App Store Connect**
   - Go to: https://appstoreconnect.apple.com
   - Click "My Apps" → "+" → "New App"
   - Fill details:
     - **Platform**: iOS
     - **Name**: Holistic Healing
     - **Primary Language**: English (U.S.)
     - **Bundle ID**: com.holistichealing.homeopathy
     - **SKU**: holistic-healing-001
     - **User Access**: Full Access

3. **App Information**
   - **Category**: Medical
   - **Secondary Category**: Health & Fitness
   - **Content Rights**: Check if you own rights

4. **Pricing and Availability**
   - Price: Free
   - Availability: All territories

5. **Prepare for Submission**
   - **App Privacy**: Fill privacy questionnaire
   - **App Review Information**: Provide demo account credentials
   - **Version Information**: 1.0.0
   - **Copyright**: © 2025 Your Company Name
   - **Screenshots**: Required for:
     - iPhone 6.7": 1290x2796 (3 required)
     - iPhone 6.5": 1242x2688
     - iPhone 5.5": 1242x2208
   - **Description**: Write engaging description
   - **Keywords**: homeopathy,health,medical,consultation,telemedicine
   - **Support URL**: Your website
   - **Marketing URL**: Optional

6. **Upload Build from Xcode**
   - Archive app in Xcode (as shown in Step 5)
   - Upload to App Store Connect
   - Build will appear in "Build" section (takes 10-30 minutes)

7. **Submit for Review**
   - Select uploaded build
   - Click "Submit for Review"
   - Review takes 1-3 days
   - Apple may ask questions during review

---

## 🔧 STEP 8: Updating Your App

When you make changes and want to release updates:

### **Update Process:**
```bash
# 1. Make code changes
# 2. Update version number in capacitor.config.ts

# 3. Build
cd frontend
yarn build

# 4. Sync to native projects
npx cap sync

# 5. Open in IDE and build new version
npx cap open android  # or ios

# 6. Upload new APK/AAB to Play Store or new archive to App Store
```

### **Version Numbering:**
- Update `version` in `package.json`: e.g., "1.0.0" → "1.0.1"
- Update version in `capacitor.config.ts`
- For Android: Update `versionCode` and `versionName` in `android/app/build.gradle`
- For iOS: Update version in Xcode project settings

---

## 🐛 Common Issues & Solutions

### **"gradlew: command not found"**
```bash
cd android
chmod +x gradlew
./gradlew assembleDebug
```

### **"SDK location not found"**
Create `android/local.properties`:
```
sdk.dir=/path/to/Android/sdk
```

### **Build fails with "Out of memory"**
Edit `android/gradle.properties`:
```
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m
```

### **Xcode: "No signing certificate found"**
1. Open Xcode preferences
2. Go to Accounts
3. Add your Apple ID
4. Download certificates

### **App crashes on launch**
1. Check Android Studio Logcat
2. Look for error messages
3. Common causes:
   - Missing permissions in AndroidManifest.xml
   - Incorrect API URLs
   - Missing environment variables

---

## 📞 Need Help?

### **Resources:**
- Capacitor Docs: https://capacitorjs.com/docs
- Android Docs: https://developer.android.com/docs
- iOS Docs: https://developer.apple.com/documentation
- Stack Overflow: Search your error messages

### **Common Questions:**

**Q: Can I build iOS app on Windows?**
A: No, you need a macOS computer. Alternatives:
- Use a Mac in cloud (MacinCloud, MacStadium)
- Ask a friend with Mac
- Build only Android version initially

**Q: How long does app store approval take?**
A: Google Play: 1-7 days, Apple App Store: 1-3 days (first time may be longer)

**Q: Can I test before publishing?**
A: Yes! Use internal testing tracks:
- Google Play: Internal testing (100 testers)
- Apple: TestFlight (10,000 testers)

---

## ✅ Success Checklist

Before submitting to stores, verify:

- [ ] App installs and launches successfully
- [ ] All features work on mobile
- [ ] Video calling works on mobile networks
- [ ] Telugu text displays correctly
- [ ] App icon looks good
- [ ] Splash screen shows properly
- [ ] Back button works correctly (Android)
- [ ] App can be put in background and resumed
- [ ] Notifications work (if implemented)
- [ ] App size is reasonable (<50MB)
- [ ] No crashes during testing
- [ ] Privacy policy is ready
- [ ] Screenshots are high quality
- [ ] App description is compelling

---

## 🎉 Congratulations!

You're now ready to build and publish your professional homeopathic consultation app!

**Estimated Timeline:**
- **Setup tools**: 2-4 hours
- **First build**: 1-2 hours
- **Testing**: 1-2 days
- **Play Store submission**: 1 hour + 1-7 days review
- **App Store submission**: 2 hours + 1-3 days review

**Total time to live apps**: 1-2 weeks

Good luck! 🚀
