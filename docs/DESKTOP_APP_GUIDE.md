# 🖥️ Desktop App Build Guide - GravitySketch Pro

## Overview
Your web application has been converted into a **native desktop application** using Electron! It can now run as a standalone app on Windows, macOS, and Linux.

## 📦 What's Been Added

### New Files
- `electron/main.js` - Main Electron process (window management, menus)
- `electron/preload.js` - Secure bridge between Electron and your app
- Updated `package.json` - Electron scripts and build configuration

### New Dependencies
- **electron** - Desktop app framework
- **electron-builder** - Build and package the app
- **concurrently** - Run multiple commands
- **wait-on** - Wait for dev server
- **cross-env** - Cross-platform environment variables

## 🚀 How to Run

### Development Mode (Recommended for Testing)

```bash
npm run electron:dev
```

This will:
1. Start the Vite dev server (http://localhost:5173)
2. Wait for the server to be ready
3. Launch the Electron app
4. Enable hot-reload (changes update automatically)
5. Open DevTools for debugging

### Production Preview

```bash
npm run build
npm run electron:build
```

## 🏗️ Building Installers

### Build for Windows
```bash
npm run electron:build:win
```

**Output:**
- `release/GravitySketch Pro Setup 1.4.0.exe` - Installer
- `release/GravitySketch Pro 1.4.0.exe` - Portable version

**Installer Features:**
- Choose installation directory
- Desktop shortcut
- Start menu shortcut
- Uninstaller included

### Build for macOS
```bash
npm run electron:build:mac
```

**Output:**
- `release/GravitySketch Pro-1.4.0.dmg` - Disk image
- `release/GravitySketch Pro-1.4.0-mac.zip` - Zip archive

**Note:** Requires macOS to build

### Build for Linux
```bash
npm run electron:build:linux
```

**Output:**
- `release/GravitySketch Pro-1.4.0.AppImage` - Universal Linux app
- `release/gravitypro_1.4.0_amd64.deb` - Debian/Ubuntu package

### Build for All Platforms
```bash
npm run electron:build
```

Builds for your current platform.

## 📁 Output Directory

All built apps are saved to:
```
release/
├── GravitySketch Pro Setup 1.4.0.exe    (Windows Installer)
├── GravitySketch Pro 1.4.0.exe          (Windows Portable)
├── GravitySketch Pro-1.4.0.dmg          (macOS)
├── GravitySketch Pro-1.4.0.AppImage     (Linux)
└── ...
```

## 🎨 App Features

### Window Configuration
- **Size**: 1400x900 (min: 1024x768)
- **Background**: Dark theme (#0a0e27)
- **Title**: GravitySketch Pro
- **Resizable**: Yes
- **Frameless**: No (standard window frame)

### Application Menu

**File Menu:**
- New Project (Ctrl+N)
- Save (Ctrl+S)
- Export (Ctrl+E)
- Exit (Ctrl+Q)

**Edit Menu:**
- Undo (Ctrl+Z)
- Redo (Ctrl+Shift+Z)

**View Menu:**
- Reload (Ctrl+R)
- Toggle Developer Tools (Ctrl+Shift+I)
- Actual Size (Ctrl+0)
- Zoom In (Ctrl++)
- Zoom Out (Ctrl+-)
- Toggle Full Screen (F11)

**Help Menu:**
- About GravitySketch Pro
- Documentation

### Platform Support
✅ **Windows** - Windows 10/11 (64-bit)
✅ **macOS** - macOS 10.13+ (Intel & Apple Silicon)
✅ **Linux** - Ubuntu 18.04+, Debian, Fedora, etc.

## 🔧 Customization

### Change App Icon

1. **Create icons:**
   - Windows: `build/icon.ico` (256x256)
   - macOS: `build/icon.icns` (512x512)
   - Linux: `build/icon.png` (512x512)

2. **Use online tools:**
   - https://www.icoconverter.com/ (ICO)
   - https://cloudconvert.com/png-to-icns (ICNS)

3. **Rebuild:**
   ```bash
   npm run electron:build:win
   ```

### Change App Name

Edit `package.json`:
```json
{
  "name": "your-app-name",
  "productName": "Your App Display Name",
  "version": "1.0.0"
}
```

### Change Window Size

Edit `electron/main.js`:
```javascript
const mainWindow = new BrowserWindow({
  width: 1600,  // Change this
  height: 1000, // Change this
  // ...
});
```

## 📊 File Sizes

**Development:**
- App size: ~200MB (includes Electron runtime)

**Production (after build):**
- Windows installer: ~100MB
- Windows portable: ~150MB
- macOS DMG: ~120MB
- Linux AppImage: ~140MB

**Why so large?**
- Includes Chromium browser engine
- Includes Node.js runtime
- Self-contained (no dependencies needed)

## 🐛 Troubleshooting

### Problem: "electron:dev" not working

**Solution:**
```bash
# Install dependencies again
npm install

# Try running separately
npm run dev
# Then in another terminal:
npx electron .
```

### Problem: Build fails on Windows

**Solution:**
```bash
# Install Windows Build Tools
npm install --global windows-build-tools

# Retry build
npm run electron:build:win
```

### Problem: "Port 5173 is in use"

**Solution:**
```bash
# Kill the process using port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Then retry
npm run electron:dev
```

### Problem: App won't start after build

**Solution:**
- Check `release/` folder for error logs
- Try running in development mode first
- Ensure all dependencies are installed

## 🎯 Distribution

### Windows
1. Build installer: `npm run electron:build:win`
2. Share: `GravitySketch Pro Setup 1.4.0.exe`
3. Users run installer → App installed!

### macOS
1. Build DMG: `npm run electron:build:mac`
2. Share: `GravitySketch Pro-1.4.0.dmg`
3. Users drag to Applications folder

### Linux
1. Build AppImage: `npm run electron:build:linux`
2. Share: `GravitySketch Pro-1.4.0.AppImage`
3. Users make executable and run:
   ```bash
   chmod +x GravitySketch\ Pro-1.4.0.AppImage
   ./GravitySketch\ Pro-1.4.0.AppImage
   ```

## 🔐 Code Signing (Optional)

For production apps, you should sign your code:

**Windows:**
- Get a code signing certificate
- Configure in `package.json`:
  ```json
  "win": {
    "certificateFile": "path/to/cert.pfx",
    "certificatePassword": "password"
  }
  ```

**macOS:**
- Enroll in Apple Developer Program
- Get a Developer ID certificate
- Configure in `package.json`:
  ```json
  "mac": {
    "identity": "Developer ID Application: Your Name"
  }
  ```

## 📈 Auto-Updates (Future)

To add auto-updates:
1. Install `electron-updater`
2. Set up update server
3. Configure in `electron/main.js`

## 🎉 Success!

Your app is now a **professional desktop application**!

**Next Steps:**
1. Test in development: `npm run electron:dev`
2. Build installer: `npm run electron:build:win`
3. Share with users!

---

**Enjoy your desktop app!** 🖥️✨
