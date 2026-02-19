# Node Fragger Documentation Platform Setup

This project now includes a **Documentation Platform** powered by [VitePress](https://vitepress.dev/), which aggregates all project markdown files into a searchable, navigable website.

## 🚀 Quick Start

1. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Generate Documentation Content**:
   Run the scaffold script to collect all `.md` files from the root directory and organize them into the `docs/` folder:
   ```bash
   node scaffold-docs.js
   ```

3. **Start Development Server**:
   Preview the documentation site locally:
   ```bash
   npm run docs:dev
   ```
   Open [http://localhost:4000](http://localhost:4000) (or the port shown) to view the platform.

4. **Build for Production**:
   Build the static site for deployment:
   ```bash
   npm run docs:build
   ```
   The output will be in `docs/.vitepress/dist`.

## 📂 Structure

- `docs/`: The source directory for the documentation site.
  - `index.md`: The landing page (generated from `README.md` with enhanced frontmatter).
  - `.vitepress/config.mts`: Configuration file for the site (sidebar, nav, title).
  - `*.md`: All project documentation files, categorized automatically.

## 🔄 Updating Documentation

Since the documentation files are copies of the root markdown files:
1. Edit the original markdown files in the root directory as usual.
2. Run `node scaffold-docs.js` to update the `docs/` folder with the latest content.
3. Commit both the root files and the `docs/` folder changes if you want to keep the platform history.

## 🛠️ Customization

Edit `docs/.vitepress/config.mts` to change:
- The sidebar structure
- Navigation links
- Site title and description
- Theme settings

Enjoy your new documentation platform! 📚
