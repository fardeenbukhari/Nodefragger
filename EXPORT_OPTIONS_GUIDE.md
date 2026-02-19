# Export Options Guide

## Overview

GravitySketch Pro now includes comprehensive export options supporting multiple formats for both static images and animations. Access the export menu by clicking the **Download** button in the toolbar or pressing **Ctrl+E**.

## Export Formats

### 📦 Project Export

#### **Export as JSON**
- **Format**: `.gravitysketch.json`
- **Use Case**: Save complete project with all frames, layers, and settings
- **Features**:
  - Preserves all vector data
  - Includes project metadata
  - Can be re-imported later
  - Lossless format
- **Best For**: Backing up projects, sharing editable files

---

### 🖼️ Current Frame Export

#### **Export as PNG**
- **Format**: `.png`
- **Use Case**: Export current frame as high-quality raster image
- **Features**:
  - High resolution (1920x1080 default)
  - Transparent background support
  - Adjustable quality
  - Perfect for sharing single frames
- **Best For**: Social media, presentations, printing

#### **Export as SVG**
- **Format**: `.svg`
- **Use Case**: Export current frame as scalable vector graphics
- **Features**:
  - Infinitely scalable
  - Small file size
  - Editable in vector software (Illustrator, Inkscape)
  - Preserves all stroke data
- **Best For**: Logos, illustrations, web graphics

---

### 📚 All Frames Export

#### **PNG Sequence**
- **Format**: Multiple `.png` files
- **Naming**: `project_name_frame_0001.png`, `frame_0002.png`, etc.
- **Use Case**: Export all frames as numbered PNG files
- **Features**:
  - Each frame saved separately
  - Sequential numbering (0001, 0002, ...)
  - Import into video editors
  - Frame-by-frame editing
- **Best For**: Video editing software, compositing

#### **SVG Sequence**
- **Format**: Multiple `.svg` files
- **Naming**: `project_name_frame_0001.svg`, `frame_0002.svg`, etc.
- **Use Case**: Export all frames as vector files
- **Features**:
  - Scalable animation frames
  - Editable in vector software
  - Small file sizes
- **Best For**: Motion graphics, web animations

---

### 🎬 Animation Export

#### **Export as GIF**
- **Format**: `.gif`
- **Use Case**: Create animated GIF from all frames
- **Features**:
  - Looping animation
  - Adjustable FPS (frames per second)
  - Quality settings (high/medium/low)
  - Universal compatibility
- **Limitations**:
  - Limited to 256 colors
  - Larger file sizes for long animations
  - Requires 2+ frames
- **Best For**: Social media, quick previews, memes

#### **Export as MP4** ⚠️ Experimental
- **Format**: `.mp4`
- **Use Case**: Create MP4 video from animation
- **Features**:
  - High quality video
  - Adjustable FPS and bitrate
  - Smaller file sizes than GIF
  - Wide compatibility
- **Limitations**:
  - Browser support varies
  - May not work in all browsers
  - Requires 2+ frames
- **Best For**: Video platforms, presentations

#### **Export as WebM** ✅ Recommended
- **Format**: `.webm`
- **Use Case**: Create WebM video from animation
- **Features**:
  - Excellent quality
  - Better browser support than MP4
  - Efficient compression
  - Adjustable FPS and bitrate
- **Limitations**:
  - Requires 2+ frames
- **Best For**: Web playback, video sharing, presentations

---

## Export Settings

### Image Quality
- **Range**: 0.0 - 1.0
- **Default**: 0.95
- **Higher values** = Better quality, larger file size
- **Lower values** = Lower quality, smaller file size

### Animation FPS
- **Range**: 1 - 60 fps
- **Default**: Project FPS (usually 12)
- **Higher FPS** = Smoother animation, larger file size
- **Lower FPS** = Choppier animation, smaller file size

### Video Quality
- **High**: 8 Mbps bitrate (best quality)
- **Medium**: 4 Mbps bitrate (balanced)
- **Low**: 2 Mbps bitrate (smallest size)

---

## Usage Tips

### 💡 Best Practices

1. **For Editing**
   - Use JSON format to preserve all data
   - Export regularly as backup

2. **For Sharing Static Images**
   - PNG for photos/complex artwork
   - SVG for logos/simple graphics

3. **For Animations**
   - WebM for web playback (best quality)
   - GIF for social media (universal)
   - PNG sequence for video editing

4. **For Print**
   - Use SVG for infinite scalability
   - Use PNG at high resolution

### ⚡ Performance Tips

- **Large Projects**: Export PNG/SVG sequences may take time
- **GIF Export**: May be slow for long animations
- **Video Export**: Browser may become unresponsive during encoding

### 🔧 Troubleshooting

**GIF Export Not Working**
- Ensure you have 2+ frames
- Check browser console for errors
- Try reducing frame count or quality

**Video Export Fails**
- Try WebM instead of MP4
- Check browser compatibility
- Reduce video quality setting

**SVG Export Issues**
- Complex paths may create large files
- Use "Simplify" tool in Node Editor first

---

## Keyboard Shortcuts

- **Ctrl+E**: Open export modal (coming soon)
- **Ctrl+S**: Quick save to localStorage

---

## File Naming

All exported files use sanitized project names:
- Spaces → Underscores
- Special characters → Underscores
- Lowercase conversion

Example: `"My Cool Animation!"` → `my_cool_animation`

---

## Browser Compatibility

| Format | Chrome | Firefox | Safari | Edge |
|--------|--------|---------|--------|------|
| JSON   | ✅     | ✅      | ✅     | ✅   |
| PNG    | ✅     | ✅      | ✅     | ✅   |
| SVG    | ✅     | ✅      | ✅     | ✅   |
| GIF    | ⚠️     | ⚠️      | ⚠️     | ⚠️   |
| WebM   | ✅     | ✅      | ⚠️     | ✅   |
| MP4    | ⚠️     | ⚠️      | ⚠️     | ⚠️   |

✅ = Fully Supported  
⚠️ = Experimental/Limited Support

---

## Future Enhancements

- [ ] Batch export with custom settings
- [ ] Export with custom dimensions
- [ ] Export selected layers only
- [ ] Export frame range (e.g., frames 5-10)
- [ ] Cloud export integration
- [ ] Direct social media sharing
- [ ] Custom background colors
- [ ] Watermark support

---

**Made with ❤️ for digital artists**

🎨 Happy exporting!
