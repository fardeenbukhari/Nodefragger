# Changelog

## [1.6.0] - 2026-01-25

### 🎉 Major Feature: Comprehensive Export System

#### Added
- **Export Modal Component** - Beautiful glassmorphic modal with 8 export options
- **PNG Export** - Single frame and sequence export
- **SVG Export** - Vector graphics export (single frame and sequence)
- **GIF Export** - Animated GIF creation (experimental)
- **WebM Export** - High-quality video export (recommended)
- **MP4 Export** - Video export (experimental)
- **Export Utilities** - Comprehensive export functions in `utils/export.js`
- **Frame Rendering** - `renderPathToCanvas()` function for export support

#### Enhanced
- **Export Button** - Now opens comprehensive export modal instead of direct JSON export
- **README** - Updated with new export features
- **Documentation** - Added 4 new documentation files:
  - `EXPORT_OPTIONS_GUIDE.md` - Full guide
  - `EXPORT_QUICK_REF.md` - Quick reference
  - `EXPORT_IMPLEMENTATION.md` - Technical details
  - `EXPORT_SUMMARY.md` - Feature summary

#### Features
- **8 Export Formats**: JSON, PNG, SVG, PNG Sequence, SVG Sequence, GIF, MP4, WebM
- **Smart Validation**: Disables animation exports if less than 2 frames
- **Visual Feedback**: Color-coded icons, hover effects, status badges
- **Persistent Modal**: Stays open for multiple exports
- **Professional UI**: Modern glassmorphic design with smooth animations

#### Technical
- Integrated MediaRecorder API for video export
- Canvas-based frame rendering
- SVG generation from vector paths
- Async export operations
- Error handling and user feedback

---

## [1.5.0] - Previous Release

### Features
- Node Editor with path editing
- Select Tool with multi-selection
- Bone rigging system
- Layer merging
- Frame duplication improvements

---

## [1.4.0] - Previous Release

### Features
- Fill Tool
- Shape Tool
- Animation settings panel
- Onion skinning

---

*For full version history, see previous releases*
