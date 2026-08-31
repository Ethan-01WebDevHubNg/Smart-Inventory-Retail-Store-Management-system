# SmartInv Analytical System

An offline-first inventory management and Point of Sale (POS) system built with React, TypeScript, Tailwind CSS, and IndexedDB.

---

## 🚀 Easy Launch (No Terminal Commands Required)

To open SmartInv without opening a terminal or typing commands:

### **Windows**
1. Double-click **`start-windows.bat`** in the project folder.
2. It will automatically handle dependencies, start the background server, and open `http://localhost:3000` in your default browser.

### **macOS / Linux**
1. Double-click **`start-mac-linux.sh`** (or run `chmod +x start-mac-linux.sh` once).
2. It automatically starts the application and opens your browser.

---

## 📱 How to Convert to `.apk` (Android App)

SmartInv is pre-configured with a **Web App Manifest** (`manifest.json`) and standalone PWA display mode.

### **Method 1: PWABuilder (Easiest - Free 1-Click APK)**
1. Deploy or host your SmartInv app (e.g. on Vercel, Netlify, Cloud Run, or local tunnel).
2. Go to **[https://www.pwabuilder.com](https://www.pwabuilder.com)**.
3. Paste your app URL and click **Build My PWA**.
4. Select **Android** and click **Generate Package**.
5. Download the ready-to-install `.apk` file and install it directly on your Android phone!

### **Method 2: Direct Chrome / Android Installation**
1. Open the hosted SmartInv URL in **Google Chrome** on your Android device.
2. Tap the **Three Dots Menu (⋮)** in the top right corner.
3. Tap **"Add to Home screen"** or **"Install App"**.
4. An app icon named **SmartInv** will be added to your phone's app drawer and launch fullscreen just like a native APK.

### **Method 3: Capacitor (Offline Bundled APK)**
If you want an offline standalone APK file generated locally using Android Studio:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init SmartInv com.smartinv.app
npm run build
npx cap add android
npx cap open android
```
In Android Studio, click **Build > Build APK(s)** to generate `app-debug.apk`.

---

## 💻 How to Package into `.exe` (Windows Executable)

### **Method 1: Nativefier (Quickest Standalone EXE)**
Install `nativefier` globally using Node.js:
```bash
npm install -g nativefier
```
Run the local dev server (`npm run dev`), then run:
```bash
nativefier --name "SmartInv" "http://localhost:3000" --icon assets/icon-192.png
```
This builds a standalone Windows executable directory containing `SmartInv.exe` that runs in its own window without needing Chrome.

### **Method 2: Electron Builder**
You can also wrap the compiled `dist/` production folder into Electron:
```bash
npm install --save-dev electron electron-builder
```
Add a simple `electron-main.js` pointing to `dist/index.html` and run `npx electron-builder` to generate a setup `.exe` installer.

---

## 🌐 Running Manually via Terminal

Web applications built with modern frameworks (React + Vite + TypeScript) cannot be run by directly opening the `index.html` file in a browser via `file://`. Web browsers block ES module loading over `file://` due to CORS security policies.

1. **Install Node.js** (v18 or higher): [https://nodejs.org/](https://nodejs.org/)
2. **Navigate to folder**:
   ```bash
   cd ~/smartinv-analytical-system
   ```
3. **Install & Run**:
   ```bash
   npm install
   npm run dev
   ```
4. **Browser URL**: `http://localhost:3000`

