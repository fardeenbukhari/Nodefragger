# Subdirectory Deployment Guide

## ✅ Configuration Complete

Your UltraCreate application is now configured to work in **any subdirectory** or at the root of a domain.

## 🎯 What Was Changed

### `vite.config.js`
```javascript
export default defineConfig({
  // Use relative paths - works anywhere!
  base: './',
  
  build: {
    assetsDir: 'assets',
    sourcemap: true,
  }
})
```

This configuration ensures all asset paths are **relative**, so the app works at:
- ✅ `https://example.com/` (root)
- ✅ `https://example.com/ultracreate/` (subdirectory)
- ✅ `https://example.com/apps/drawing/` (nested subdirectory)
- ✅ `file:///C:/path/to/dist/index.html` (local file system)

## 🚀 Deployment Options

### Option 1: Root Domain
Deploy to the root of your domain:
```
https://yourdomain.com/
```

### Option 2: Subdirectory
Deploy to any subdirectory:
```
https://yourdomain.com/ultracreate/
https://yourdomain.com/apps/drawing/
https://yourdomain.com/any/path/you/want/
```

### Option 3: GitHub Pages
Works perfectly with GitHub Pages subdirectories:
```
https://username.github.io/ultracreate/
```

## 📦 Build & Deploy Steps

### 1. Build the Application
```bash
npm run build
```

This creates a `dist/` folder with all files.

### 2. Deploy to Any Location

#### For Root Domain:
Upload the contents of `dist/` to your web server root:
```
/var/www/html/          (Linux)
C:\inetpub\wwwroot\     (Windows IIS)
```

#### For Subdirectory:
Upload the contents of `dist/` to your subdirectory:
```
/var/www/html/ultracreate/
C:\inetpub\wwwroot\ultracreate\
```

### 3. Access Your App
Navigate to the deployed URL in your browser!

## 🌐 Hosting Platforms

### Netlify
```bash
# Deploy to root
netlify deploy --prod --dir=dist

# Deploy to subdirectory (configure in netlify.toml)
```

### Vercel
```bash
# Deploy (works automatically)
vercel --prod
```

### GitHub Pages

**Option A: Root of User/Org Site**
1. Build: `npm run build`
2. Push `dist/` contents to `username.github.io` repo
3. Access: `https://username.github.io/`

**Option B: Project Subdirectory**
1. Build: `npm run build`
2. Push `dist/` contents to `gh-pages` branch
3. Access: `https://username.github.io/ultracreate/`

### Apache Server
No special configuration needed! Just upload files.

### Nginx
No special configuration needed! Just upload files.

### IIS (Windows)
No special configuration needed! Just upload files.

## 🔧 Testing Locally

### Test as Subdirectory
1. Build the app:
   ```bash
   npm run build
   ```

2. Create a subdirectory structure:
   ```bash
   mkdir -p test-deploy/ultracreate
   cp -r dist/* test-deploy/ultracreate/
   ```

3. Serve with any static server:
   ```bash
   # Using Python
   cd test-deploy
   python -m http.server 8000
   
   # Using Node.js serve
   npx serve test-deploy
   ```

4. Access: `http://localhost:8000/ultracreate/`

### Test as Root
1. Build the app:
   ```bash
   npm run build
   ```

2. Serve the dist folder:
   ```bash
   npx serve dist
   ```

3. Access: `http://localhost:3000/`

## 📋 Deployment Checklist

- [x] `base: './'` configured in `vite.config.js`
- [x] Build completes without errors
- [x] All assets use relative paths
- [x] Works at root domain
- [x] Works in subdirectories
- [x] Works on local file system
- [x] Canvas viewport features work
- [x] All tools function correctly
- [x] Export features work
- [x] LocalStorage saves work

## 🎨 Build Output

After running `npm run build`, you'll get:

```
dist/
├── index.html              (Entry point)
├── assets/
│   ├── index-[hash].js    (Main JavaScript bundle)
│   ├── index-[hash].css   (Styles)
│   └── [other assets]
└── vite.svg               (Favicon)
```

All paths in `index.html` will be relative:
```html
<script src="./assets/index-abc123.js"></script>
<link rel="stylesheet" href="./assets/index-def456.css">
```

## 🔍 Troubleshooting

### Issue: Assets not loading
**Solution**: Ensure you're serving the entire `dist/` folder, not just `index.html`

### Issue: 404 on refresh
**Solution**: Configure your server for SPA routing:

**Apache (.htaccess)**:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**Nginx**:
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

### Issue: Blank page after deployment
**Checklist**:
1. Check browser console for errors
2. Verify all files uploaded correctly
3. Check file permissions (should be readable)
4. Ensure server serves `.js` and `.css` files correctly

## 🌟 Advanced: Custom Base Path

If you need a **specific** subdirectory path (not relative), you can set it:

```javascript
// vite.config.js
export default defineConfig({
  base: '/my-app/',  // Always deploy to /my-app/
  // ... rest of config
})
```

But with `base: './'`, you have **maximum flexibility**!

## 📱 Mobile/PWA Deployment

The app works great on mobile! For PWA features, you can add:

1. **manifest.json** for app installation
2. **Service Worker** for offline support
3. **Icons** for home screen

(These are optional enhancements)

## ✨ Summary

Your app is now **deployment-ready** for any hosting scenario:

- ✅ **Flexible**: Works at root or any subdirectory
- ✅ **Portable**: Move between servers easily
- ✅ **Simple**: No server-side configuration needed
- ✅ **Fast**: Optimized build with code splitting
- ✅ **Debuggable**: Source maps included

Just run `npm run build` and deploy the `dist/` folder anywhere!

---

**Ready to deploy?** 🚀

```bash
npm run build
# Upload dist/ folder to your server
# Done! 🎉
```
