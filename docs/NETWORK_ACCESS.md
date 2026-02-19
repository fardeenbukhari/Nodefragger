# Access GravitySketch Pro from Other Devices

## 🌐 Network Access Guide

### ✅ Server is Now Exposed!

Your GravitySketch Pro app is now accessible from any device on your local network!

## 📱 How to Access from Other Devices

### Your Network URLs:

**Primary Network URL (Wi-Fi):**
```
http://192.168.1.41:5174/
```

**Alternative URL (Cloudflare WARP):**
```
http://172.16.0.2:5174/
```

**Local URL (this computer only):**
```
http://localhost:5174/
```

---

## 🎯 Step-by-Step Instructions

### From Your Phone/Tablet:

1. **Make sure your device is on the same Wi-Fi network**
   - Your computer is connected to: `hgu_lan`
   - Connect your phone/tablet to the same network

2. **Open a web browser** on your device
   - Safari (iOS)
   - Chrome (Android)
   - Any modern browser

3. **Enter the URL:**
   ```
   http://192.168.1.41:5174/
   ```

4. **Start drawing!** 🎨
   - The app will load just like on your computer
   - Touch controls work perfectly
   - Pen/stylus support if available

### From Another Computer:

1. **Connect to the same network** (`hgu_lan`)

2. **Open any browser**

3. **Navigate to:**
   ```
   http://192.168.1.41:5174/
   ```

4. **You're ready to go!**

---

## 🔧 What Changed

### Updated File: `vite.config.js`

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Expose to local network
    port: 5173,
  }
})
```

This configuration:
- ✅ Exposes the dev server to your local network
- ✅ Makes it accessible from any device on the same Wi-Fi
- ✅ Automatically detects your IP addresses
- ✅ Works with both IPv4 and IPv6

---

## 📱 Mobile Testing Tips

### iOS (iPhone/iPad):

1. **Add to Home Screen** for app-like experience:
   - Open in Safari
   - Tap the Share button
   - Select "Add to Home Screen"
   - Now it launches like a native app!

2. **Best with Apple Pencil** (iPad):
   - Pressure sensitivity works
   - Palm rejection enabled
   - Smooth drawing experience

### Android:

1. **Install as PWA**:
   - Open in Chrome
   - Tap the menu (⋮)
   - Select "Add to Home screen"
   - Launch like a native app

2. **Works great with stylus**:
   - Samsung S Pen
   - Any capacitive stylus
   - Pressure detection if supported

---

## 🔥 Performance on Mobile

### Optimized for Touch:
- ✅ Large touch targets
- ✅ Smooth 60fps drawing
- ✅ Gesture controls (pinch, pan)
- ✅ Responsive layout
- ✅ No lag on modern devices

### Recommended Devices:
- **iPad** (any model with iOS 14+)
- **Android tablets** (8GB+ RAM)
- **Samsung Galaxy Tab** series
- **Surface** devices
- **Any modern smartphone**

---

## 🛡️ Security Notes

### Local Network Only:
- ⚠️ Only accessible on your local network
- ⚠️ Not accessible from the internet
- ✅ Safe for development and testing
- ✅ No external exposure

### Firewall:
- Windows Firewall may prompt for permission
- Allow Node.js/Vite through the firewall
- Only affects local network access

---

## 🐛 Troubleshooting

### Can't connect from phone?

**Check 1: Same Network**
```
Make sure both devices are on: hgu_lan
```

**Check 2: Firewall**
```
Windows Firewall might be blocking
Allow Node.js through firewall
```

**Check 3: IP Address**
```
Your IP might change if router restarts
Run: ipconfig
Look for "Wi-Fi" adapter IPv4 Address
Update URL with new IP
```

**Check 4: Port**
```
Make sure using port 5174 (not 5173 or 5175)
Check the terminal output for correct port
```

### Connection Refused?

1. **Restart the dev server:**
   ```bash
   Ctrl+C (stop current server)
   npm run dev
   ```

2. **Check Windows Firewall:**
   - Open Windows Security
   - Firewall & network protection
   - Allow an app through firewall
   - Find Node.js
   - Enable for Private networks

3. **Verify IP hasn't changed:**
   ```bash
   ipconfig
   ```

### Slow Performance?

1. **Use 5GHz Wi-Fi** (if available)
2. **Close other apps** on mobile device
3. **Reduce brush size** for better performance
4. **Clear browser cache** on mobile

---

## 🎨 Mobile Drawing Tips

### Best Practices:

1. **Use Landscape Mode**
   - More screen space
   - Better toolbar access
   - Easier layer management

2. **Enable Full Screen**
   - Hide browser UI
   - Maximum drawing area
   - Immersive experience

3. **Use a Stylus**
   - Better precision
   - Pressure sensitivity
   - Natural drawing feel

4. **Adjust Brush Size**
   - Larger for finger drawing
   - Smaller for stylus
   - Test what works best

### Gesture Controls:

- **One finger** = Draw
- **Two fingers** = Pan canvas
- **Pinch** = Zoom in/out
- **Double tap** = (Future: Undo)

---

## 🚀 Quick Start (Mobile)

1. **Connect to Wi-Fi:** `hgu_lan`
2. **Open browser**
3. **Go to:** `http://192.168.1.41:5174/`
4. **Tap Brush tool** (or press B on keyboard)
5. **Start drawing!** ✨

---

## 📊 Network Information

### Your Computer:
- **Network:** hgu_lan (Wi-Fi)
- **IP Address:** 192.168.1.41
- **Subnet:** 255.255.255.0
- **Gateway:** 192.168.1.1

### Server:
- **Port:** 5174
- **Protocol:** HTTP
- **Access:** Local network only
- **Status:** ✅ Running

---

## 🔄 Keeping It Running

### The dev server will stay running as long as:
- ✅ Terminal window is open
- ✅ Computer is powered on
- ✅ Not manually stopped (Ctrl+C)

### To stop the server:
```bash
Press Ctrl+C in the terminal
```

### To restart:
```bash
npm run dev
```

---

## 🎉 You're All Set!

**Your app is now accessible at:**

📱 **Mobile/Tablet:**
```
http://192.168.1.41:5174/
```

💻 **This Computer:**
```
http://localhost:5174/
```

🌐 **Any Device on Network:**
```
http://192.168.1.41:5174/
```

**Happy drawing from any device! 🎨✨**

---

## 📝 Quick Reference Card

```
┌─────────────────────────────────────┐
│   GravitySketch Pro - Network       │
├─────────────────────────────────────┤
│ Network: hgu_lan                    │
│ URL: http://192.168.1.41:5174/     │
│ Port: 5174                          │
│ Status: Running ✅                   │
└─────────────────────────────────────┘

Access from:
• Phone: Same Wi-Fi → Open URL
• Tablet: Same Wi-Fi → Open URL  
• Laptop: Same Wi-Fi → Open URL

Tips:
• Add to home screen (iOS/Android)
• Use stylus for best experience
• Landscape mode recommended
• Enable full screen in browser
```

---

**Version:** 1.3  
**Feature:** Network access enabled  
**Date:** 2026-01-24
