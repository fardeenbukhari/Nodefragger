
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
    sidebar: [
  {
    "text": "General",
    "items": [
      {
        "text": "ARCHITECTURE",
        "link": "/ARCHITECTURE.md"
      },
      {
        "text": "GUIDE",
        "link": "/GUIDE.md"
      },
      {
        "text": "PRESENTATION",
        "link": "/PRESENTATION.md"
      },
      {
        "text": "PRODUCT STRATEGY",
        "link": "/PRODUCT_STRATEGY.md"
      },
      {
        "text": "README",
        "link": "/README.md"
      }
    ]
  },
  {
    "text": "Features",
    "items": [
      {
        "text": "ADDED DELETE SHORTCUT",
        "link": "/ADDED_DELETE_SHORTCUT.md"
      },
      {
        "text": "ADDED SEPARATE BUTTON",
        "link": "/ADDED_SEPARATE_BUTTON.md"
      },
      {
        "text": "CANVAS AND TOOL FIXES",
        "link": "/CANVAS_AND_TOOL_FIXES.md"
      },
      {
        "text": "CIRCLE TOOL UPDATE",
        "link": "/CIRCLE_TOOL_UPDATE.md"
      },
      {
        "text": "CIRCLE UPDATE",
        "link": "/CIRCLE_UPDATE.md"
      },
      {
        "text": "COPY FRAMES UPDATE",
        "link": "/COPY_FRAMES_UPDATE.md"
      },
      {
        "text": "DELETE FROM NEXT FRAMES FEATURE",
        "link": "/DELETE_FROM_NEXT_FRAMES_FEATURE.md"
      },
      {
        "text": "FILL TOOL GUIDE",
        "link": "/FILL_TOOL_GUIDE.md"
      },
      {
        "text": "FILL TOOL QUICKSTART",
        "link": "/FILL_TOOL_QUICKSTART.md"
      },
      {
        "text": "FILL TOOL UPDATE",
        "link": "/FILL_TOOL_UPDATE.md"
      },
      {
        "text": "INPUT UPDATE",
        "link": "/INPUT_UPDATE.md"
      },
      {
        "text": "LOOP FEATURE",
        "link": "/LOOP_FEATURE.md"
      },
      {
        "text": "MENU UPDATE",
        "link": "/MENU_UPDATE.md"
      },
      {
        "text": "MERGE UPDATE",
        "link": "/MERGE_UPDATE.md"
      },
      {
        "text": "NODE EDITOR UPDATE",
        "link": "/NODE_EDITOR_UPDATE.md"
      },
      {
        "text": "NODE SNAPPING FEATURE",
        "link": "/NODE_SNAPPING_FEATURE.md"
      },
      {
        "text": "PEN TOOL UPDATE",
        "link": "/PEN_TOOL_UPDATE.md"
      },
      {
        "text": "RECTANGLE TOOL",
        "link": "/RECTANGLE_TOOL.md"
      },
      {
        "text": "RIGGING UPDATE",
        "link": "/RIGGING_UPDATE.md"
      },
      {
        "text": "SAFETY UPDATE",
        "link": "/SAFETY_UPDATE.md"
      },
      {
        "text": "SAVE LOAD UPDATE",
        "link": "/SAVE_LOAD_UPDATE.md"
      },
      {
        "text": "SELECT TOOL FIXED",
        "link": "/SELECT_TOOL_FIXED.md"
      },
      {
        "text": "SETTINGS FEATURE",
        "link": "/SETTINGS_FEATURE.md"
      },
      {
        "text": "SHORTCUTS UPDATE",
        "link": "/SHORTCUTS_UPDATE.md"
      },
      {
        "text": "TEXT TOOL FEATURES",
        "link": "/TEXT_TOOL_FEATURES.md"
      },
      {
        "text": "TEXT TOOL FINAL FIXES",
        "link": "/TEXT_TOOL_FINAL_FIXES.md"
      },
      {
        "text": "TOOLBAR FIX",
        "link": "/TOOLBAR_FIX.md"
      },
      {
        "text": "TRANSFORM UPDATE",
        "link": "/TRANSFORM_UPDATE.md"
      },
      {
        "text": "UI DIALOG UPDATE",
        "link": "/UI_DIALOG_UPDATE.md"
      },
      {
        "text": "UPDATE LOG",
        "link": "/UPDATE_LOG.md"
      },
      {
        "text": "VISUAL SELECTION UPDATE",
        "link": "/VISUAL_SELECTION_UPDATE.md"
      }
    ]
  },
  {
    "text": "Development",
    "items": [
      {
        "text": "BONE RIGGING GUIDE",
        "link": "/BONE_RIGGING_GUIDE.md"
      },
      {
        "text": "CANVAS VIEWPORT GUIDE",
        "link": "/CANVAS_VIEWPORT_GUIDE.md"
      },
      {
        "text": "DEPLOY QUICKREF",
        "link": "/DEPLOY_QUICKREF.md"
      },
      {
        "text": "DESKTOP APP GUIDE",
        "link": "/DESKTOP_APP_GUIDE.md"
      },
      {
        "text": "DESKTOP QUICKSTART",
        "link": "/DESKTOP_QUICKSTART.md"
      },
      {
        "text": "EXPORT OPTIONS GUIDE",
        "link": "/EXPORT_OPTIONS_GUIDE.md"
      },
      {
        "text": "FRAME NAVIGATION GUIDE",
        "link": "/FRAME_NAVIGATION_GUIDE.md"
      },
      {
        "text": "MULTI LAYER MERGE GUIDE",
        "link": "/MULTI_LAYER_MERGE_GUIDE.md"
      },
      {
        "text": "NODE CONTROL GUIDE",
        "link": "/NODE_CONTROL_GUIDE.md"
      },
      {
        "text": "NODE CONTROL QUICKREF",
        "link": "/NODE_CONTROL_QUICKREF.md"
      },
      {
        "text": "NODE EDITOR GUIDE",
        "link": "/NODE_EDITOR_GUIDE.md"
      },
      {
        "text": "PLATFORM SETUP",
        "link": "/PLATFORM_SETUP.md"
      },
      {
        "text": "PWA SETUP",
        "link": "/PWA_SETUP.md"
      },
      {
        "text": "QUICK DELETE GUIDE",
        "link": "/QUICK_DELETE_GUIDE.md"
      },
      {
        "text": "SHAPES AND MERGING GUIDE",
        "link": "/SHAPES_AND_MERGING_GUIDE.md"
      },
      {
        "text": "SUBDIRECTORY DEPLOYMENT",
        "link": "/SUBDIRECTORY_DEPLOYMENT.md"
      },
      {
        "text": "TESTING GUIDE",
        "link": "/TESTING_GUIDE.md"
      },
      {
        "text": "VIDEO EXPORT GUIDE",
        "link": "/VIDEO_EXPORT_GUIDE.md"
      }
    ]
  },
  {
    "text": "Fixes",
    "items": [
      {
        "text": "ANIMATION PLAY PAUSE FIX",
        "link": "/ANIMATION_PLAY_PAUSE_FIX.md"
      },
      {
        "text": "BLANK SCREEN FIX",
        "link": "/BLANK_SCREEN_FIX.md"
      },
      {
        "text": "BORDER FIX",
        "link": "/BORDER_FIX.md"
      },
      {
        "text": "BUG FIX NODE EDITOR",
        "link": "/BUG_FIX_NODE_EDITOR.md"
      },
      {
        "text": "CANVAS BACKGROUND FIX",
        "link": "/CANVAS_BACKGROUND_FIX.md"
      },
      {
        "text": "CANVAS BLINKING FIX FINAL",
        "link": "/CANVAS_BLINKING_FIX_FINAL.md"
      },
      {
        "text": "CANVAS FINAL FIX",
        "link": "/CANVAS_FINAL_FIX.md"
      },
      {
        "text": "CANVAS FIXED",
        "link": "/CANVAS_FIXED.md"
      },
      {
        "text": "CANVAS VIEWPORT FIXES",
        "link": "/CANVAS_VIEWPORT_FIXES.md"
      },
      {
        "text": "CANVAS VISIBILITY FIX",
        "link": "/CANVAS_VISIBILITY_FIX.md"
      },
      {
        "text": "DIALOG FIX",
        "link": "/DIALOG_FIX.md"
      },
      {
        "text": "DUPLICATION FIX FINAL",
        "link": "/DUPLICATION_FIX_FINAL.md"
      },
      {
        "text": "ERASER FIX",
        "link": "/ERASER_FIX.md"
      },
      {
        "text": "EXPORT ALIGNMENT FIX",
        "link": "/EXPORT_ALIGNMENT_FIX.md"
      },
      {
        "text": "EXPORT FIX",
        "link": "/EXPORT_FIX.md"
      },
      {
        "text": "EXPORT LOOP FIX",
        "link": "/EXPORT_LOOP_FIX.md"
      },
      {
        "text": "FIXED CRASH",
        "link": "/FIXED_CRASH.md"
      },
      {
        "text": "FIXED EXPORT SCALING",
        "link": "/FIXED_EXPORT_SCALING.md"
      },
      {
        "text": "FIXED FILL BRIDGE",
        "link": "/FIXED_FILL_BRIDGE.md"
      },
      {
        "text": "FIXED GHOST LINE",
        "link": "/FIXED_GHOST_LINE.md"
      },
      {
        "text": "FIXED JOIN LINES",
        "link": "/FIXED_JOIN_LINES.md"
      },
      {
        "text": "FIXED JOIN THRESHOLD",
        "link": "/FIXED_JOIN_THRESHOLD.md"
      },
      {
        "text": "FIXED SELECTION ON DUPLICATE",
        "link": "/FIXED_SELECTION_ON_DUPLICATE.md"
      },
      {
        "text": "FIXED SETTINGS AND DPI",
        "link": "/FIXED_SETTINGS_AND_DPI.md"
      },
      {
        "text": "FRAME DUPLICATION FIXED",
        "link": "/FRAME_DUPLICATION_FIXED.md"
      },
      {
        "text": "FRAME DUP FIX",
        "link": "/FRAME_DUP_FIX.md"
      },
      {
        "text": "GLITCH FIX",
        "link": "/GLITCH_FIX.md"
      },
      {
        "text": "GRID VISIBILITY FIX",
        "link": "/GRID_VISIBILITY_FIX.md"
      },
      {
        "text": "HIT TEST FIX",
        "link": "/HIT_TEST_FIX.md"
      },
      {
        "text": "MERGE FIXED",
        "link": "/MERGE_FIXED.md"
      },
      {
        "text": "NODE EDITOR DUPLICATION DEBUG",
        "link": "/NODE_EDITOR_DUPLICATION_DEBUG.md"
      },
      {
        "text": "NODE EDITOR FINAL FIXES",
        "link": "/NODE_EDITOR_FINAL_FIXES.md"
      },
      {
        "text": "NODE EDITOR SWITCH FIXED",
        "link": "/NODE_EDITOR_SWITCH_FIXED.md"
      },
      {
        "text": "NODE FIX",
        "link": "/NODE_FIX.md"
      },
      {
        "text": "NODE SELECTION FINAL FIX",
        "link": "/NODE_SELECTION_FINAL_FIX.md"
      },
      {
        "text": "NODE SELECTION LIFTED FIX",
        "link": "/NODE_SELECTION_LIFTED_FIX.md"
      },
      {
        "text": "ONION FIX",
        "link": "/ONION_FIX.md"
      },
      {
        "text": "PATH ANIMATION FIX",
        "link": "/PATH_ANIMATION_FIX.md"
      },
      {
        "text": "SAVE FIX",
        "link": "/SAVE_FIX.md"
      },
      {
        "text": "SELECTION FIX",
        "link": "/SELECTION_FIX.md"
      },
      {
        "text": "SELECTION GROUP FIX",
        "link": "/SELECTION_GROUP_FIX.md"
      },
      {
        "text": "TEXT SELECTION FIXES",
        "link": "/TEXT_SELECTION_FIXES.md"
      },
      {
        "text": "UNDO FIX",
        "link": "/UNDO_FIX.md"
      },
      {
        "text": "VIDEO EXPORT FIXED",
        "link": "/VIDEO_EXPORT_FIXED.md"
      }
    ]
  },
  {
    "text": "Archive",
    "items": [
      {
        "text": "ADD FRAMES V2",
        "link": "/ADD_FRAMES_V2.md"
      },
      {
        "text": "ADD TO ALL FRAMES",
        "link": "/ADD_TO_ALL_FRAMES.md"
      },
      {
        "text": "BRUSH PENCIL SNAPPING",
        "link": "/BRUSH_PENCIL_SNAPPING.md"
      },
      {
        "text": "BRUSH TYPES",
        "link": "/BRUSH_TYPES.md"
      },
      {
        "text": "CANVAS VIEWPORT IMPLEMENTATION",
        "link": "/CANVAS_VIEWPORT_IMPLEMENTATION.md"
      },
      {
        "text": "CHANGELOG",
        "link": "/CHANGELOG.md"
      },
      {
        "text": "DRAWING TROUBLESHOOTING",
        "link": "/DRAWING_TROUBLESHOOTING.md"
      },
      {
        "text": "EDITING MERGED LAYERS",
        "link": "/EDITING_MERGED_LAYERS.md"
      },
      {
        "text": "ENHANCED DELETE MENU",
        "link": "/ENHANCED_DELETE_MENU.md"
      },
      {
        "text": "EXPORT IMPLEMENTATION",
        "link": "/EXPORT_IMPLEMENTATION.md"
      },
      {
        "text": "EXPORT QUICK REF",
        "link": "/EXPORT_QUICK_REF.md"
      },
      {
        "text": "EXPORT SUMMARY",
        "link": "/EXPORT_SUMMARY.md"
      },
      {
        "text": "JOIN OBJECTS",
        "link": "/JOIN_OBJECTS.md"
      },
      {
        "text": "MERGE NOW WORKING",
        "link": "/MERGE_NOW_WORKING.md"
      },
      {
        "text": "NETWORK ACCESS",
        "link": "/NETWORK_ACCESS.md"
      },
      {
        "text": "OBJECTS PANEL",
        "link": "/OBJECTS_PANEL.md"
      },
      {
        "text": "PHYSICS SYSTEM",
        "link": "/PHYSICS_SYSTEM.md"
      },
      {
        "text": "PRESENTATION SCRIPT",
        "link": "/PRESENTATION_SCRIPT.md"
      },
      {
        "text": "PROJECT MANAGEMENT",
        "link": "/PROJECT_MANAGEMENT.md"
      },
      {
        "text": "QUICK INTEGRATION",
        "link": "/QUICK_INTEGRATION.md"
      },
      {
        "text": "RELEASE NOTES v1.5",
        "link": "/RELEASE_NOTES_v1.5.md"
      },
      {
        "text": "RESEARCH STATE",
        "link": "/RESEARCH_STATE.md"
      },
      {
        "text": "SELECTION ADVANCED",
        "link": "/SELECTION_ADVANCED.md"
      },
      {
        "text": "SESSION SUMMARY",
        "link": "/SESSION_SUMMARY.md"
      },
      {
        "text": "SETTINGS DELETION",
        "link": "/SETTINGS_DELETION.md"
      },
      {
        "text": "SMART COPY",
        "link": "/SMART_COPY.md"
      },
      {
        "text": "SNAPPING AND EXPORT",
        "link": "/SNAPPING_AND_EXPORT.md"
      },
      {
        "text": "SUBDIRECTORY IMPLEMENTATION",
        "link": "/SUBDIRECTORY_IMPLEMENTATION.md"
      },
      {
        "text": "TEXT ROTATION",
        "link": "/TEXT_ROTATION.md"
      },
      {
        "text": "TIMELINE ALT",
        "link": "/TIMELINE_ALT.md"
      },
      {
        "text": "TIMELINE SHORTCUT",
        "link": "/TIMELINE_SHORTCUT.md"
      },
      {
        "text": "TIMELINE ZOOM",
        "link": "/TIMELINE_ZOOM.md"
      },
      {
        "text": "UI ALERTS GONE",
        "link": "/UI_ALERTS_GONE.md"
      },
      {
        "text": "UI CHANGELOG",
        "link": "/UI_CHANGELOG.md"
      },
      {
        "text": "ULTRACREATE DOCUMENTATION",
        "link": "/ULTRACREATE_DOCUMENTATION.md"
      },
      {
        "text": "VIEWPORT QUICKREF",
        "link": "/VIEWPORT_QUICKREF.md"
      }
    ]
  }
],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-repo' }
    ]
  }
})
