import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = __dirname;
const docsDir = path.join(rootDir, 'docs');

// Create docs directory if it doesn't exist
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir);
}

// Get all MD files
const mdFiles = fs.readdirSync(rootDir).filter(file => file.endsWith('.md') && file !== 'node_modules');

// Define categories based on filename patterns
const filesByCategory = {
  'General': [],
  'Features': [],
  'Development': [],
  'Fixes': [],
  'Archive': []
};

mdFiles.forEach(file => {
  const src = path.join(rootDir, file);
  const dest = path.join(docsDir, file);
  fs.copyFileSync(src, dest);

  let categorized = false;
  // Check predefined specific files first
  if (['README.md', 'GUIDE.md', 'ARCHITECTURE.md', 'PRESENTATION.md', 'PRODUCT_STRATEGY.md'].includes(file)) {
    filesByCategory['General'].push(file);
    categorized = true;
  } else {
    // Check patterns
    if (file.includes('FEATURE') || file.includes('ADDED') || file.includes('TOOL') || file.includes('UPDATE')) {
      filesByCategory['Features'].push(file);
      categorized = true;
    } else if (file.includes('DEPLOY') || file.includes('SETUP') || file.includes('QUICKSTART') || file.includes('TESTING') || file.includes('GUIDE') || file.includes('CONTROL')) {
      filesByCategory['Development'].push(file);
      categorized = true;
    } else if (file.includes('FIX') || file.includes('BUG') || file.includes('GLITCH')) {
      filesByCategory['Fixes'].push(file);
      categorized = true;
    } else {
      filesByCategory['Archive'].push(file);
      categorized = true;
    }
  }
});

// Generate sidebar config
const sidebarStructure = Object.keys(filesByCategory)
  .filter(category => filesByCategory[category].length > 0)
  .map(category => {
    return {
      text: category,
      items: filesByCategory[category]
        .sort()
        .map(file => ({
          text: file.replace('.md', '').replace(/_/g, ' '),
          link: `/${file}`
        }))
    };
  });

// Create config file
const configDir = path.join(docsDir, '.vitepress');
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
}

const configContent = `
import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Node Fragger Docs",
  description: "Documentation Platform for Node Fragger",
  ignoreDeadLinks: true,
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Guide', link: '/GUIDE' },
      { text: 'Architecture', link: '/ARCHITECTURE' }
    ],
    sidebar: ${JSON.stringify(sidebarStructure, null, 2)},
    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-repo' }
    ]
  }
})
`;

fs.writeFileSync(path.join(configDir, 'config.mts'), configContent);

// Create specialized index.md for the docs home (copy README content or link to it)
if (fs.existsSync(path.join(rootDir, 'README.md'))) {
  // We already copied README.md, let's make index.md simply redirect or have content
  // Actually VitePress uses index.md as home.
  // Let's copy README content to index.md and add frontmatter
  let readmeContent = fs.readFileSync(path.join(rootDir, 'README.md'), 'utf-8');
  const indexContent = `---
layout: home

hero:
  name: "Node Fragger Platform"
  text: "Documentation & Knowledge Base"
  tagline: "Comprehensive docs for the vector animation engine"
  actions:
    - theme: brand
      text: Get Started
      link: /GUIDE
    - theme: alt
      text: View Architecture
      link: /ARCHITECTURE

featured:
  - title: Features
    details: Explore the powerful vector animation tools.
    link: /GUIDE
  - title: Architecture
    details: Deep dive into the React + Canvas engine.
    link: /ARCHITECTURE
  - title: Strategy
    details: Product roadmap and competitive analysis.
    link: /PRODUCT_STRATEGY
---

# Project Overview

${readmeContent}
`;
  fs.writeFileSync(path.join(docsDir, 'index.md'), indexContent);
}

console.log('Documentation platform generated in /docs');
