# 📱 Holistic Healing Mobile App - Deployment Guide

## ✅ Setup Complete!

Your homeopathic consultation app is now fully configured for native iOS and Android deployment.

---

## 🎯 What's Ready:

### ✅ Capacitor Configuration
- **App ID**: com.holistichealing.homeopathy
- **App Name**: Holistic Healing
- **Version**: 1.0.0

### ✅ Native Plugins Installed
- App lifecycle management
- SplashScreen (emerald green theme)
- StatusBar (customized)
- Keyboard handling
- Network detection
- Camera (for future features)
- Push Notifications

### ✅ PWA Ready
- Manifest file configured
- App icon (SVG - replace with PNG)
- Mobile-optimized meta tags
- Install prompt ready

---

## 🚀 Quick Start - Build Native Apps

### Step 1: Build Web Assets
```bash
cd /app/frontend
yarn build
```

### Step 2: Add Platforms (First Time Only)

**Android:**
```bash
npx cap add android
```

**iOS (requires macOS):**
```bash
npx cap add ios
```

### Step 3: Sync Changes
Every time you update code, run:
```bash
yarn build
npx cap sync
```

### Step 4: Open in IDE

**Android Studio:**
```bash
npx cap open android
```

**Xcode (macOS only):**
```bash
npx cap open ios
```

---

## 📱 Testing Options

### Option 1: PWA (Works Now!)
Your app is already installable as PWA:

**Android Chrome:**
1. Visit your app URL in Chrome
2. Tap menu (⋮) → "Install app" or "Add to Home screen"
3. App appears on home screen

**iOS Safari:**
1. Visit your app URL in Safari
2. Tap Share button → "Add to Home Screen"
3. App appears on home screen

### Option 2: Android APK Testing
```bash
# After opening in Android Studio:
# Build → Generate Signed Bundle / APK
# Select APK
# Choose debug keystore
# Install on device via ADB or direct install
```

### Option 3: iOS TestFlight
```bash
# After opening in Xcode:
# Archive the app
# Upload to App Store Connect
# Create TestFlight beta
# Share link with testers
```

---

## 🎨 Customizing App Icon

### Current Setup
- Placeholder icon at `/app/frontend/public/icon.svg`
- Theme color: Emerald green (#10b981)

### Creating Professional Icons

1. **Design your 1024x1024 icon** (PNG with transparency)
2. **Use icon generator**:
   ```bash
   npm install -g @capacitor/assets
   # Place icon.png and splash.png in /resources folder
   npx capacitor-assets generate
   ```

3. **Manual creation** (if needed):
   - Android: Place in `android/app/src/main/res/mipmap-*`
   - iOS: Use Xcode asset catalog

---

## 📋 App Store Submission

### Google Play Store

#### Requirements:
- ✅ Google Play Console account ($25 one-time)
- ✅ Privacy Policy URL (required!)
- ✅ App screenshots
- ✅ Signed AAB file

#### Steps:
1. **Build Release AAB:**
   - Open Android Studio
   - Build → Generate Signed Bundle / APK
   - Choose Android App Bundle (.aab)
   - Create/use keystore
   - Build release bundle

2. **Prepare Assets:**
   - Screenshots: 1080x1920 (min 2)
   - Feature graphic: 1024x500
   - High-res icon: 512x512
   - Short description (80 chars)
   - Full description (4000 chars)

3. **Submit:**
   - Upload AAB to Play Console
   - Fill app details
   - Set pricing (Free)
   - Select countries (India + International)
   - Submit for review

#### App Details Template:
```
Title: Holistic Healing - Homeopathy

Short Description:
Professional homeopathic consultation with Telugu support

Full Description:
🌿 Holistic Healing - Your Trusted Homeopathic Care Platform

Experience personalized homeopathic care with:
✓ Online video consultations with certified doctors
✓ Symptom tracking with visual icons (Telugu + English)
✓ Comprehensive case management
✓ Prescription management
✓ Personalized diet plans
✓ Daily health monitoring
✓ Appointment scheduling (EST timezone support)

Perfect for patients seeking natural healing through homeopathy.
భారతీయ రోగులకు తెలుగు భాష మద్దతు అందుబాటులో ఉంది.

Category: Medical
Content Rating: Everyone
```

### Apple App Store

#### Requirements:
- ✅ Apple Developer account ($99/year)
- ✅ macOS with Xcode
- ✅ Privacy Policy URL
- ✅ App screenshots (multiple sizes)
- ✅ 1024x1024 app icon

#### Steps:
1. **Configure in Xcode:**
   - Select development team
   - Set bundle identifier: com.holistichealing.homeopathy
   - Configure signing & capabilities
   - Add health/medical permissions

2. **Archive & Upload:**
   - Product → Archive
   - Distribute App → App Store Connect
   - Upload

3. **App Store Connect:**
   - Create new app
   - Fill metadata
   - Upload screenshots
   - Set pricing (Free)
   - Select availability
   - Submit for review

#### App Details Template:
```
Name: Holistic Healing
Subtitle: Homeopathic Consultation App

Keywords:
homeopathy, doctor consultation, telemedicine, health, Telugu, symptom tracker, video call, alternative medicine

Description:
🌿 Professional Homeopathic Care Platform

Connect with certified homeopathic doctors:
• Video consultations from anywhere
• Track symptoms with visual interface
• Bilingual support (English + Telugu)
• Comprehensive health records
• Prescription management
• Personalized diet recommendations
• Secure and private

Perfect for those seeking natural healing through homeopathy.

Privacy Policy: [Your URL]
Terms of Use: [Your URL]

Category: Medical
Age Rating: 4+
```

---

## 🔐 Privacy Policy Requirements

### Must Include:
- Data collected (name, email, health info, appointments)
- How data is used (consultations, prescriptions, tracking)
- Data storage (MongoDB, secure)
- Third-party services (Agora for video)
- User rights (access, deletion)
- Contact information

### Template Structure:
```
1. Information We Collect
2. How We Use Your Information
3. Data Security
4. Third-Party Services
5. Your Rights
6. HIPAA Compliance (if applicable)
7. Changes to Privacy Policy
8. Contact Us
```

---

## 📱 Native Features Implementation

### Already Configured:

**Status Bar:**
```javascript
// Light theme with emerald background
StatusBar.setStyle({ style: Style.Light });
StatusBar.setBackgroundColor({ color: '#059669' });
```

**Splash Screen:**
```javascript
// Auto-hides after app loads
SplashScreen.hide();
```

**Back Button (Android):**
```javascript
// Handled in src/index.js
// Exits app when on home screen
```

### To Add Later:

**Push Notifications:**
```javascript
import { PushNotifications } from '@capacitor/push-notifications';

// Register for notifications
await PushNotifications.requestPermissions();
await PushNotifications.register();

// Listen for tokens
PushNotifications.addListener('registration', (token) => {
  console.log('Push token:', token.value);
});
```

**Camera Access:**
```javascript
import { Camera, CameraResultType } from '@capacitor/camera';

// Take photo
const image = await Camera.getPhoto({
  quality: 90,
  allowEditing: false,
  resultType: CameraResultType.Uri
});
```

---

## 🧪 Testing Checklist

### Functionality:
- [ ] User registration works
- [ ] Login/logout works
- [ ] Appointment booking works
- [ ] Symptom tracking saves correctly
- [ ] Video calling connects
- [ ] Telugu text displays properly
- [ ] Diet compliance saves
- [ ] Prescriptions display correctly

### Mobile-Specific:
- [ ] App installs from home screen
- [ ] Back button works on Android
- [ ] Status bar appears correctly
- [ ] Keyboard doesn't hide inputs
- [ ] Orientation locks work
- [ ] App survives background/foreground
- [ ] Network changes handled gracefully

### Performance:
- [ ] App loads in < 3 seconds
- [ ] Smooth scrolling
- [ ] No memory leaks
- [ ] Images load properly
- [ ] Video calls are stable

---

## 📊 Analytics Setup (Optional)

### Firebase Analytics:
```bash
npm install @capacitor-firebase/analytics
npx cap sync
```

### Usage Tracking:
```javascript
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';

// Track events
await FirebaseAnalytics.logEvent({
  name: 'appointment_booked',
  params: { doctor_id: '123', date: '2025-01-15' }
});
```

---

## 🛠️ Troubleshooting

### "npx cap" not found
```bash
cd /app/frontend
yarn add @capacitor/cli
```

### Android build fails
```bash
# Check Java version
java -version  # Should be 11 or higher

# Clear gradle cache
cd android
./gradlew clean
```

### iOS build fails
```bash
# Update CocoaPods
cd ios/App
pod install --repo-update
```

### App crashes on launch
```bash
# Check logs
# Android:
adb logcat | grep Capacitor

# iOS:
# View in Xcode console
```

---

## 📞 Support Resources

- **Capacitor Docs**: https://capacitorjs.com/docs
- **Play Console Help**: https://support.google.com/googleplay/android-developer
- **App Store Connect**: https://developer.apple.com/app-store-connect/
- **Agora Support**: https://www.agora.io/en/support/

---

## 🎯 Deployment Checklist

### Before Submission:
- [ ] Build production app (`yarn build`)
- [ ] Test on physical devices
- [ ] Create privacy policy
- [ ] Create terms of service
- [ ] Take all screenshots
- [ ] Write app descriptions
- [ ] Set up app store accounts
- [ ] Generate signing keys
- [ ] Test all payment flows (if any)
- [ ] Verify compliance (HIPAA if needed)

### After Submission:
- [ ] Monitor review status
- [ ] Respond to reviewer questions quickly
- [ ] Test production build
- [ ] Set up crash reporting
- [ ] Monitor user feedback
- [ ] Plan updates

---

**Your professional mobile app is ready! 🚀**

Next steps:
1. Test PWA installation (works now!)
2. Build Android APK for testing
3. Submit to Play Store
4. Build iOS app (requires macOS)
5. Submit to App Store

Good luck with your launch! 🎉
