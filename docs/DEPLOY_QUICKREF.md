# 🚀 Quick Deployment Reference

## ✅ Your App is Subdirectory-Ready!

The application now works in **any location**:
- Root domain: `https://example.com/`
- Subdirectory: `https://example.com/ultracreate/`
- Nested path: `https://example.com/apps/drawing/`
- Local files: `file:///C:/path/to/dist/index.html`

## 📦 Build Commands

### Standard Build
```bash
npm run build
```
Output: `dist/` folder ready to deploy

### Build + Preview
```bash
npm run preview:dist
```
Builds and opens preview at `http://localhost:4173`

### Build + Serve
```bash
npm run serve:dist
```
Builds and serves at `http://localhost:3000`

## 🌐 Deploy Anywhere

### 1. Build
```bash
npm run build
```

### 2. Upload `dist/` folder to:

**Root Domain:**
```
/var/www/html/
C:\inetpub\wwwroot\
```

**Subdirectory:**
```
/var/www/html/ultracreate/
C:\inetpub\wwwroot\ultracreate\
```

**GitHub Pages:**
```
Push dist/ to gh-pages branch
```

### 3. Done! ✨

## 🧪 Test Locally

### Test as Root
```bash
npm run preview:dist
# Opens at http://localhost:4173/
```

### Test as Subdirectory
```bash
# Build first
npm run build

# Create test structure
mkdir -p test/myapp
cp -r dist/* test/myapp/

# Serve
cd test
python -m http.server 8000

# Access: http://localhost:8000/myapp/
```

## 📋 Deployment Checklist

- [x] `base: './'` in vite.config.js ✅
- [ ] Run `npm run build`
- [ ] Upload `dist/` folder
- [ ] Test in browser
- [ ] Verify all features work
- [ ] Check canvas viewport
- [ ] Test export functions

## 🔧 Configuration

**vite.config.js:**
```javascript
export default defineConfig({
  base: './',  // ← Makes it work anywhere!
  // ...
})
```

## 💡 Pro Tips

1. **Always test** with `npm run preview:dist` before deploying
2. **Upload entire** `dist/` folder, not just index.html
3. **Check paths** - all assets should load correctly
4. **Clear cache** if updating an existing deployment
5. **Use HTTPS** for production deployments

## 🆘 Troubleshooting

**Blank page?**
- Check browser console for errors
- Verify all files uploaded
- Check file permissions

**Assets not loading?**
- Ensure entire `dist/` folder uploaded
- Check server MIME types for .js and .css

**404 on refresh?**
- Configure server for SPA routing (see SUBDIRECTORY_DEPLOYMENT.md)

## 📚 Full Documentation

See **SUBDIRECTORY_DEPLOYMENT.md** for:
- Detailed deployment steps
- Platform-specific guides
- Server configuration
- Advanced scenarios

---

**Ready to deploy?** Just run `npm run build` and upload! 🎉
