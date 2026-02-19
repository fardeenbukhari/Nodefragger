import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sliders } from 'lucide-react';

import Timeline from './components/Timeline';
import Canvas from './components/Canvas';
import CanvasViewport from './components/CanvasViewport';
import AnimationSettings from './components/AnimationSettings';
import NodeEditor from './components/NodeEditor';
import SelectTool from './components/SelectTool';
import ExportModal from './components/ExportModal';
import SettingsModal from './components/SettingsModal';
import CreativeHub from './components/CreativeHub';
import ConfirmDialog from './components/ConfirmDialog';
import PromptDialog from './components/PromptDialog';
import FollowPathDialog from './components/FollowPathDialog';
import ToolsPanel from './components/ToolsPanel';
import ObjectSettings from './components/ObjectSettings';


import MenuBar from './components/MenuBar'; // Import MenuBar
import IconLibrary from './components/IconLibrary';
import TutorialOverlay from './components/TutorialOverlay';
import { useHistory, useKeyboardShortcuts } from './hooks/useCanvas';
import WebsiteToolsPanel from './components/WebsiteToolsPanel';
import {
  createNewProject,
  createNewFrame,
  createNewLayer,
  duplicateFrame,
  duplicateLayer,
  saveProjectToStorage,
  saveProjectAsFAR,
  loadProjectFromFAR,
  loadProjectFromStorage,
  getProjectList,
  exportProjectAsJSON
} from './utils/project';
import {
  exportCurrentFrameAsPNG,
  exportAllFramesAsPNG,
  exportCurrentFrameAsSVG,
  exportAllFramesSVG,
  exportAsGIF,
  exportAsMP4,
  exportAsWebM,
  exportAsGSAPWebsite
} from './utils/export';
import { generateZwischens, interpolateFrames } from './utils/morph';
import { generateMotionFrames, generateMultipleMotionFrames } from './utils/motion';
import './styles/index.css';
import { generateZwischens, interpolateFrames } from './utils/morph';

function App() {
  // Project state
  const [project, setProject] = useState(() => {
    // Try to restore latest project
    try {
      const list = getProjectList();
      if (list.length > 0) {
        list.sort((a, b) => (b.modifiedAt || 0) - (a.modifiedAt || 0));
        const latest = loadProjectFromStorage(list[0].id);

        // Validate project structure before returning
        if (latest && Array.isArray(latest.frames) && latest.frames.length > 0) {
          return latest;
        } else {
          console.warn("Restored project is invalid (missing frames). Creating new one.");
        }
      }
    } catch (e) {
      console.error('Failed to restore project', e);
    }
    return createNewProject();
  });

  // Follow Path State
  const [followPathState, setFollowPathState] = useState({ isOpen: false, selectedPaths: [], motionPath: null });

  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [currentLayerIndex, setCurrentLayerIndex] = useState(0);

  // History management
  const history = useHistory(project);

  // Project operations
  const updateProject = useCallback((updater, skipHistory = false) => {
    setProject(prev => {
      const updated = typeof updater === 'function' ? updater(prev) : updater;
      if (!skipHistory) {
        history.push(updated);
      }
      return updated;
    });
  }, [history]);

  // Tool state
  const [currentTool, setCurrentTool] = useState('brush');
  const [brushSettings, setBrushSettings] = useState({
    color: '#000000', // Black color for visibility on white canvas
    size: 4,
    opacity: 1,
    glow: 0 // New property for neon glow effect (0-1 range)
  });

  // Node editor state
  const [selectedPathId, setSelectedPathId] = useState(null);
  const [selectedNodeIndices, setSelectedNodeIndices] = useState(new Set());

  // Select tool state
  const [selectedPathIds, setSelectedPathIds] = useState(new Set());
  const [clipboard, setClipboard] = useState([]);

  const selectedPaths = React.useMemo(() => {
    const layer = project?.frames?.[currentFrameIndex]?.layers?.[currentLayerIndex];
    if (!layer) return [];
    return layer.paths.filter(p => selectedPathIds.has(p.id) || p.id === selectedPathId);
  }, [project, currentFrameIndex, currentLayerIndex, selectedPathIds, selectedPathId]);

  // View state
  const [viewTransform, setViewTransform] = useState({
    x: 0,
    y: 0,
    zoom: 1
  });

  // Sync camera to frame whenever frame index changes
  useEffect(() => {
    // Default to enabled if the property is missing (migration for old projects)
    if (project && project.cameraEnabled === undefined) {
      updateProject(prev => ({ ...prev, cameraEnabled: true }));
    }

    if (!project?.cameraEnabled) return;
    const currentFrame = project?.frames?.[currentFrameIndex];
    if (currentFrame?.camera) {
      setViewTransform(currentFrame.camera);
    }
  }, [currentFrameIndex, project?.cameraEnabled, project === null]);

  // Modal states
  const [showExportModal, setShowExportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showProjectsModal, setShowProjectsModal] = useState(() => {
    return !localStorage.getItem('hasSeenWelcome');
  });

  // Prevent welcome screen from showing on refresh/future sessions
  useEffect(() => {
    localStorage.setItem('hasSeenWelcome', 'true');
  }, []);

  const [showIconLibrary, setShowIconLibrary] = useState(false);

  const handleCaptureCamera = () => {
    const dim = viewportRef.current?.getDimensions ? viewportRef.current.getDimensions() : { width: window.innerWidth, height: window.innerHeight };
    const vpW = dim.width;
    const vpH = dim.height;

    // Calculate the point on the canvas that is currently at the center of the viewport
    const centerX = (vpW / 2 - viewTransform.x) / viewTransform.zoom;
    const centerY = (vpH / 2 - viewTransform.y) / viewTransform.zoom;

    updateProject(prev => {
      const frames = [...prev.frames];
      if (frames[currentFrameIndex]) {
        frames[currentFrameIndex] = {
          ...frames[currentFrameIndex],
          camera: {
            zoom: viewTransform.zoom,
            centerX,
            centerY,
            // Legacy / Debug values (screen relative) - keep x,y for potential fallback or UI restore
            x: viewTransform.x,
            y: viewTransform.y
          }
        };
      }
      return { ...prev, frames };
    });
  };

  const handleClearCamera = () => {
    updateProject(prev => {
      const frames = [...prev.frames];
      if (frames[currentFrameIndex]) {
        frames[currentFrameIndex] = {
          ...frames[currentFrameIndex],
          camera: null
        };
      }
      return { ...prev, frames };
    });
  };

  // Confirm Dialog State
  const [confirmState, setConfirmState] = useState({
    isOpen: false, title: '', message: '', onConfirm: () => { },
    showCancel: true, confirmLabel: 'Confirm'
  });

  const requestConfirm = (title, message, callback) => {
    setConfirmState({
      isOpen: true, title, message, onConfirm: callback,
      showCancel: true, confirmLabel: 'Confirm'
    });
  };

  const showInfo = (title, message) => {
    setConfirmState({
      isOpen: true, title, message, onConfirm: () => { },
      showCancel: false, confirmLabel: 'OK'
    });
  };


  // Prompt Dialog State
  const [promptState, setPromptState] = useState({
    isOpen: false, title: '', message: '', defaultValue: '', onConfirm: () => { }
  });

  const requestPrompt = (title, message, defaultValue, callback) => {
    setPromptState({
      isOpen: true, title, message, defaultValue, onConfirm: callback
    });
  };

  // Animation state
  const [isPlaying, setIsPlaying] = useState(false);
  const [showOnionSkin, setShowOnionSkin] = useState(true);
  const [onionSkinOpacity, setOnionSkinOpacity] = useState(0.25);
  const [showAnimSettings, setShowAnimSettings] = useState(false);
  const [motionSpeed, setMotionSpeed] = useState(1.0); // Playback speed multiplier for recorded tracks
  const [smoothPlayback, setSmoothPlayback] = useState(true); // Smoothly interpolates between frames during playback
  const [playbackT, setPlaybackT] = useState(0); // Fractional progress between keyframes (0.0 to 1.0)
  const [playbackClock, setPlaybackClock] = useState(0); // Total accumulated time in ms for the current playback session
  const [frameStartTime, setFrameStartTime] = useState(0); // Time in ms when the current frame started
  const [showWebsiteTools, setShowWebsiteTools] = useState(false);

  // Settings state
  const [canvasColor, setCanvasColor] = useState('#ffffff');
  const [showGrid, setShowGrid] = useState(true);
  const [showMotionTrails, setShowMotionTrails] = useState(false);
  const [isSnappingEnabled, setIsSnappingEnabled] = useState(false);
  const [uiMode, setUiMode] = useState('desktop'); // 'desktop', 'tablet', 'mobile'
  const [showMobileProperties, setShowMobileProperties] = useState(false);
  const [isCameraLocked, setIsCameraLocked] = useState(false);
  const viewportRef = useRef(null);

  // Auto-capture camera when locked (Blender-style "Lock Camera to View")
  useEffect(() => {
    if (isCameraLocked && !isPlaying) {
      handleCaptureCamera();
    }
  }, [viewTransform.x, viewTransform.y, viewTransform.zoom, isCameraLocked, currentFrameIndex]);

  // Auto-center view when entering frame mode
  useEffect(() => {
    if (isCameraLocked) {
      viewportRef.current?.resetView();
    }
  }, [isCameraLocked]);

  // Website Tool Handlers
  const handleAddScrollTrigger = () => {
    requestPrompt('Add Scroll Trigger', 'Enter the frame number where this trigger should fire:', '10', (frameStr) => {
      const frameNum = parseInt(frameStr);
      if (isNaN(frameNum)) return showInfo('Error', 'Please enter a valid frame number.');

      requestPrompt('Trigger Message', 'Enter the message to display on scroll:', 'Milestone reached!', (message) => {
        if (!message) return;

        updateProject(prev => ({
          ...prev,
          scrollTriggers: [...(prev.scrollTriggers || []), { frame: frameNum, message }]
        }));
        showInfo('Trigger Added', `Global trigger set for frame ${frameNum}`);
      });
    });
  };

  const handleRemoveScrollTrigger = (index) => {
    updateProject(prev => ({
      ...prev,
      scrollTriggers: (prev.scrollTriggers || []).filter((_, i) => i !== index)
    }));
  };

  // History management (moved up)

  // Auto-save
  const projectRef = useRef(project);
  useEffect(() => { projectRef.current = project; }, [project]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (projectRef.current) {
        saveProjectToStorage(projectRef.current);
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(timer);
  }, []);

  // Animation playback (Smooth interpolation support)
  const playbackRef = useRef();
  useEffect(() => {
    if (!isPlaying) {
      setPlaybackT(0);
      setPlaybackClock(0);
      setFrameStartTime(0);
      if (playbackRef.current) cancelAnimationFrame(playbackRef.current);
      return;
    }

    let lastTime = performance.now();
    const fps = (project && project.fps) || 12;
    const frameDuration = 1000 / fps;

    const animate = (time) => {
      const delta = time - lastTime;
      lastTime = time;

      // Cap delta to prevent massive jumps from backgrounding (max 5 frames catchup)
      const cappedDelta = Math.min(delta, frameDuration * 5);
      const step = cappedDelta / frameDuration;

      setPlaybackClock(prev => prev + cappedDelta);
      setPlaybackT(prev => {
        const nextT = prev + step;

        if (nextT >= 1) {
          const framesToAdvance = Math.floor(nextT);
          const remainder = nextT % 1;

          setCurrentFrameIndex(idx => {
            const nextIdx = idx + framesToAdvance;
            // When we advance a frame, we reset the frame-local start time
            // We use functional update to get the latest clock if possible, 
            // but since we are in a hook, we'll use a local variable.
            return nextIdx % project.frames.length;
          });
          setFrameStartTime(prev => prev + (framesToAdvance * frameDuration));
          return remainder;
        }
        return nextT;
      });

      playbackRef.current = requestAnimationFrame(animate);
    };

    playbackRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(playbackRef.current);
  }, [isPlaying, project.fps, project.frames.length]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    'shift+arrowleft': () => setCurrentFrameIndex(0),
    'shift+arrowright': () => setCurrentFrameIndex(project.frames.length - 1),
    'arrowleft': () => goToPreviousFrame(),
    'arrowright': () => goToNextFrame(),
    'ctrl+z': () => handleUndo(),
    'ctrl+shift+z': () => handleRedo(),
    'ctrl+s': (e) => {
      e.preventDefault();
      handleSave();
    },
    'ctrl+b': () => setCurrentTool('brush'),
    'ctrl+p': () => setCurrentTool('pencil'),
    'ctrl+e': () => setCurrentTool('eraser'),
    'v': () => setCurrentTool('select'), // Standard shortcut
    'ctrl+v': (e) => {
      e.preventDefault();
      handlePaste();
    },
    'ctrl+c': (e) => {
      e.preventDefault();
      handleCopy();
    },
    'ctrl+n': () => setCurrentTool('node'),
    'ctrl+t': () => setCurrentTool('text'),
    'ctrl+a': () => handleFrameAdd(),
    'ctrl+d': (e) => {
      e.preventDefault();
      handleFrameDuplicate(currentFrameIndex); // Fix: allow Ctrl+D
    },
    'space': () => setIsPlaying(prev => !prev),
    'delete': () => {
      const ids = Array.from(selectedPathIds);
      if (selectedPathId) ids.push(selectedPathId);
      if (ids.length > 0) {
        handleDeletePaths(ids);
        setSelectedPathIds(new Set());
        setSelectedPathId(null);
      }
    },
    'backspace': () => {
      const ids = Array.from(selectedPathIds);
      if (selectedPathId) ids.push(selectedPathId);
      if (ids.length > 0) {
        handleDeletePaths(ids);
        setSelectedPathIds(new Set());
        setSelectedPathId(null);
      }
    }
  });

  // Clear path selection when switching away from node/select tools
  useEffect(() => {
    if (currentTool !== 'node') {
      setSelectedPathId(null);
    }
    if (currentTool !== 'select') {
      setSelectedPathIds(new Set());
    }
  }, [currentTool]);

  // Flag to preserve selections during frame duplication
  const preserveSelectionRef = useRef(false);
  const selectToolRef = useRef(null); // Ref to access Select Tool methods
  const canvasComponentRef = useRef(null);
  const idMappingRef = useRef({}); // Not used in the provided snippet, but kept for context

  // Clear path selection when switching frames or layers (unless preserving)
  useEffect(() => {
    if (!preserveSelectionRef.current) {
      setSelectedPathId(null);
      setSelectedPathIds(new Set());
      setSelectedNodeIndices(new Set());
    }
    preserveSelectionRef.current = false; // Reset flag
  }, [currentFrameIndex, currentLayerIndex]);

  // Project operations (moved up)

  const commitToHistory = useCallback(() => {
    setProject(prev => {
      history.push(prev);
      return prev;
    });
  }, [history]);

  const handleUndo = () => {
    const previousState = history.undo();
    if (previousState) {
      setProject(previousState);
    }
  };

  const handleRedo = () => {
    const nextState = history.redo();
    if (nextState) {
      setProject(nextState);
    }
  };

  const handleSave = () => {
    saveProjectToStorage(project); // Also save to local storage backup
    saveProjectAsFAR(project); // Download as .far file
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.far,.json';
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        const loadedProject = await loadProjectFromFAR(file);
        setProject(loadedProject);
        setCurrentFrameIndex(0);
        setCurrentLayerIndex(0);
        // Reset history with the new project
        history.clear(loadedProject);
        // Save immediately so refresh restores this project
        saveProjectToStorage(loadedProject);
      } catch (err) {
        showInfo('Import Failed', err.message);
      }
    };
    input.click();
  };

  const handleExport = () => {
    setShowExportModal(true);
  };

  // Export handlers
  const handleExportJSON = () => {
    exportProjectAsJSON(project);
  };

  const handleExportCurrentFramePNG = async (settings) => {
    await exportCurrentFrameAsPNG(project, currentFrameIndex, { ...settings, backgroundColor: canvasColor });
  };

  const handleExportAllFramesPNG = async (settings) => {
    await exportAllFramesAsPNG(project, { ...settings, backgroundColor: canvasColor });
  };

  const handleLoadProject = (id) => {
    const loaded = loadProjectFromStorage(id);
    if (loaded) {
      setProject(loaded);
      setCurrentFrameIndex(0);
      setCurrentLayerIndex(0);
      history.clear(loaded);
    }
  };

  const handleCreateNewProject = () => {
    requestConfirm(
      'Create New Project',
      'Current project will be saved. Create a new notebook?',
      () => {
        saveProjectToStorage(project);

        const newProj = createNewProject();
        setProject(newProj);
        setCurrentFrameIndex(0);
        setCurrentLayerIndex(0);
        history.clear(newProj);
        saveProjectToStorage(newProj);
      }
    );
  };

  const handleDeleteActiveProject = () => {
    requestConfirm(
      'Delete Project',
      'Are you sure you want to delete this project? This cannot be undone.',
      () => {
        deleteProjectFromStorage(project.id);
        const newProj = createNewProject();
        setProject(newProj);
        setCurrentFrameIndex(0);
        setCurrentLayerIndex(0);
        history.clear(newProj);
        saveProjectToStorage(newProj);
        setShowSettingsModal(false);
      }
    );
  };

  const handleExportCurrentFrameSVG = (settings) => {
    exportCurrentFrameAsSVG(project, currentFrameIndex, { ...settings, backgroundColor: canvasColor });
  };

  const handleExportAllFramesSVG = (settings) => {
    exportAllFramesSVG(project, { ...settings, backgroundColor: canvasColor });
  };

  const handleExportGIF = async (settings) => {
    if (project.frames.length < 2) {
      showInfo('Animation Error', 'Need at least 2 frames to create an animation');
      return;
    }
    saveProjectToStorage(project);
    try {
      await exportAsGIF(project, { ...settings, backgroundColor: canvasColor });
      // exportAsGIF might still use alert internally if we didn't fix it. 
      // Assuming we fixed Video only. GIF library usually handles itself.
      // If GIF uses alert, we should fix it too. But prioritizing MP4 as per request logic.
    } catch (e) {
      showInfo('Export Failed', e.message);
    }
  };

  const handleExportMP4 = async (settings) => {
    if (project.frames.length < 2) {
      showInfo('Animation Error', 'Need at least 2 frames to create an animation');
      return;
    }
    saveProjectToStorage(project);
    try {
      const res = await exportAsMP4(project, { ...settings, backgroundColor: canvasColor });
      if (res && res.success) {
        showInfo('Export Complete', `Video saved as ${res.file}`);
      }
    } catch (e) {
      showInfo('Export Failed', e.message);
    }
  };

  const handleExportWebM = async (settings) => {
    if (project.frames.length < 2) {
      showInfo('Animation Error', 'Need at least 2 frames to create an animation');
      return;
    }
    saveProjectToStorage(project);
    try {
      const res = await exportAsWebM(project, { ...settings, backgroundColor: canvasColor });
      if (res && res.success) {
        showInfo('Export Complete', `Video saved as ${res.file}`);
      }
    } catch (e) {
      showInfo('Export Failed', e.message);
    }
  };

  const handleExportGSAPWebsite = async (settings) => {
    saveProjectToStorage(project);
    try {
      await exportAsGSAPWebsite(project, {
        ...settings,
        backgroundColor: canvasColor,
        triggers: project.scrollTriggers || []
      });
      showInfo('Export Complete', 'Interactive GSAP Website generated matching your animation!');
    } catch (e) {
      showInfo('Export Failed', e.message);
    }
  };

  const handleExportRuntimeScene = async (settings) => {
    saveProjectToStorage(project);
    try {
      const { exportAsRuntimeScene } = await import('./utils/export');
      await exportAsRuntimeScene(project, {
        ...settings,
        backgroundColor: canvasColor
      });
      showInfo('Export Complete', 'Interactive Runtime Scene generated!');
    } catch (e) {
      showInfo('Export Failed', e.message);
    }
  };

  // Animation settings
  const handleFpsChange = (fps) => {
    updateProject(prev => ({ ...prev, fps }));
  };

  // Frame navigation
  const goToPreviousFrame = useCallback(() => {
    setCurrentFrameIndex(prev => Math.max(0, prev - 1));
  }, []);

  const goToNextFrame = useCallback(() => {
    setCurrentFrameIndex(prev => Math.min(project.frames.length - 1, prev + 1));
  }, [project.frames.length]);



  // Frame operations
  const handleFrameAdd = () => {
    const nextIndex = project?.frames?.length || 0;
    updateProject(prev => ({
      ...prev,
      frames: [...prev.frames, createNewFrame()]
    }));
    setCurrentFrameIndex(nextIndex);
  };

  const handleDuplicateLastTwo = () => {
    if (project.frames.length < 2) {
      showInfo('Duplicate Error', 'Need at least 2 frames to duplicate the pattern');
      return;
    }

    updateProject(prev => {
      const frames = prev.frames;
      const secondLast = frames[frames.length - 2];
      const last = frames[frames.length - 1];

      // Duplicate in order: SecondLast -> Last
      const newFrame1 = duplicateFrame(secondLast);
      const newFrame2 = duplicateFrame(last);

      return {
        ...prev,
        frames: [...frames, newFrame1, newFrame2]
      };
    });

    // Move selection to the newly created last frame
    // Frame count increases by 2. New last index is old_length - 1 + 2 = old_length + 1.
    setCurrentFrameIndex(project.frames.length + 1);
  };

  const handleSmartMorph = () => {
    const startFrame = project.frames[currentFrameIndex];

    // Find next keyframe (frame with content)
    let targetIndex = -1;
    for (let i = currentFrameIndex + 1; i < project.frames.length; i++) {
      const frame = project.frames[i];
      // Check if frame has any paths in any visible layer
      const hasContent = frame.layers.some(l => l.paths && l.paths.length > 0);
      if (hasContent) {
        targetIndex = i;
        break;
      }
    }

    // If no future content found, check if we just want to create an auto-out animation? 
    // For now, strict requirement: need a target keyframe.
    if (targetIndex === -1) {
      showInfo('Smart Morph', 'No end frame found. Draw the final shape in a later frame first.');
      return;
    }

    let steps = targetIndex - currentFrameIndex - 1;
    let mode = 'fill'; // 'fill' or 'insert'

    const executeMorph = (numSteps, morphMode) => {
      try {
        const intermediates = generateZwischens(startFrame, project.frames[targetIndex], numSteps);

        updateProject(prev => {
          const newFrames = [...prev.frames];

          if (morphMode === 'fill') {
            newFrames.splice(currentFrameIndex + 1, numSteps, ...intermediates);
          } else {
            newFrames.splice(currentFrameIndex + 1, 0, ...intermediates);
          }

          return { ...prev, frames: newFrames };
        });

        const msg = morphMode === 'fill'
          ? `Generated ${numSteps} transition frames into the gap.`
          : `Inserted ${numSteps} new transition frames.`;
        showInfo('Smart Morph', msg);

      } catch (e) {
        console.error(e);
        showInfo('Smart Morph Error', 'Failed to generate frames. ' + e.message);
      }
    };

    // If adjacent frames (steps == 0), we switch to INSERT mode automatically
    if (steps <= 0) {
      requestPrompt(
        'Smart Morph - Insert Frames',
        'No empty frames found between these keyframes. How many transition frames do you want to insert?',
        '5',
        (value) => {
          const num = parseInt(value, 10);
          if (num && num > 0) {
            executeMorph(num, 'insert');
          }
        }
      );
    } else {
      // Just fill the existing gap
      executeMorph(steps, 'fill');
    }
  };

  const handleFollowPath = (selectedPaths, motionPath) => {
    // Handle the hacky trigger addition from AnimationSettings
    if (selectedPaths && selectedPaths.type === 'add_trigger') {
      const trigger = { frame: selectedPaths.frame, message: selectedPaths.message };
      updateProject(prev => ({
        ...prev,
        scrollTriggers: [...(prev.scrollTriggers || []), trigger]
      }));
      showInfo('Trigger Added', `Global trigger set for frame ${selectedPaths.frame}`);
      return;
    }

    // Open Dialog instead of simple prompt
    setFollowPathState({
      isOpen: true,
      selectedPaths,
      motionPath
    });
  };

  const handleFollowPathConfirm = (options) => {
    const { duration, mode, rotate, stagger, alignment } = options;
    const { isMulti, motionGroups } = followPathState;
    const { selectedPaths, motionPath } = followPathState; // Ensure these are destructured if not multi

    // Generate the frames
    const baseLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
    let newFrames = [];

    if (isMulti && motionGroups) {
      // Apply options to all groups (global setting for now)
      const groupsWithOptions = motionGroups.map(g => ({
        ...g,
        options: { duration, mode, rotate, stagger, alignment }
      }));
      newFrames = generateMultipleMotionFrames(groupsWithOptions, duration, baseLayer);
    } else {
      if (!selectedPaths || !motionPath) return; // Should not happen

      // Pass options object to utility
      newFrames = generateMotionFrames(
        selectedPaths,
        motionPath.points,
        duration,
        { rotate, mode, stagger, alignment },
        baseLayer
      );
    }

    // Insert them into the project
    updateProject(prev => {
      const updatedFrames = [...prev.frames];
      updatedFrames.splice(currentFrameIndex + 1, 0, ...newFrames);
      return { ...prev, frames: updatedFrames };
    });

    showInfo('Follow Path', `Generated ${newFrames.length} frames of motion!`);
    setIsPlaying(true);
  };

  const handleAssignPickedPath = (selectedPaths, targetPath) => {
    if (!selectedPaths.length || !targetPath) return;

    const updates = selectedPaths.map(p => ({
      id: p.id,
      path: { ...p, assignedMotionPathId: targetPath.id }
    }));

    handleUpdatePaths(currentLayerIndex, updates);
    showInfo('Path Assigned', `Linked ${selectedPaths.length} objects to motion path.`);
  };

  const handleExecuteMotionPaths = () => {
    const layer = project.frames[currentFrameIndex].layers[currentLayerIndex];
    const allPaths = layer.paths;

    // Priority: Animate Selected objects if they have assignments
    // Fallback: Animate ALL objects with assignments if no specific selection
    const selectedAssigned = selectedPaths.filter(p => p.assignedMotionPathId);

    let objectsWithPaths = [];
    if (selectedAssigned.length > 0) {
      objectsWithPaths = selectedAssigned;
    } else {
      objectsWithPaths = allPaths.filter(p => p.assignedMotionPathId);
    }

    if (objectsWithPaths.length === 0) {
      const anyAssigned = allPaths.some(p => p.assignedMotionPathId);
      if (anyAssigned && selectedPaths.length > 0) {
        showInfo('Selection Error', 'Selected objects do not have assigned paths.');
      } else {
        showInfo('No Assignments', 'Assign paths to objects first using "Assign Motion Path".');
      }
      return;
    }

    // Group by Path ID
    const groups = {};
    objectsWithPaths.forEach(p => {
      const pathId = p.assignedMotionPathId;
      const motionPath = allPaths.find(mp => mp.id === pathId);

      if (!motionPath) return; // Path might have been deleted

      if (!groups[pathId]) {
        groups[pathId] = {
          motionPathPoints: motionPath.points,
          objectPaths: []
        };
      }
      groups[pathId].objectPaths.push(p);
    });

    const motionGroups = Object.values(groups);

    if (motionGroups.length === 0) {
      showInfo('Invalid Assignments', 'Assigned motion paths not found in current layer.');
      return;
    }

    setFollowPathState({
      isOpen: true,
      isMulti: true, // Flag for multi-execution
      motionGroups
    });
  };

  const handleInsertIcon = useCallback((svgContent) => {
    // robust SVG path parsing using browsers built-in SVG engine
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, 'image/svg+xml');
    const pathElements = doc.querySelectorAll('path');

    // Canvas Center
    const canvasCenterX = 1920 / 2;
    const canvasCenterY = 1080 / 2;
    // Default size (scale up significantly as icons are usually 24px)
    const scale = 8;

    // Temporarily append to body to use getTotalLength
    const tempSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    tempSvg.style.position = 'absolute';
    tempSvg.style.visibility = 'hidden';
    document.body.appendChild(tempSvg);

    const extractedPaths = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    // 1. Extract all points and find total bounds
    pathElements.forEach(originalPath => {
      const p = originalPath.cloneNode(true);
      tempSvg.appendChild(p);

      const length = p.getTotalLength();
      const points = [];
      const samples = Math.max(20, Math.floor(length)); // Adaptive resolution

      for (let i = 0; i <= samples; i++) {
        const pt = p.getPointAtLength((i / samples) * length);
        // Apply scale immediately
        const x = pt.x * scale;
        const y = pt.y * scale;

        points.push({ x, y, pressure: 0.5 });

        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }

      extractedPaths.push(points);
      tempSvg.removeChild(p); // Cleanup as we go
    });

    document.body.removeChild(tempSvg);

    if (extractedPaths.length === 0) {
      showInfo('Error', 'No paths found in this icon.');
      return;
    }

    // 2. Calculate centering offset
    const iconWidth = maxX - minX;
    const iconHeight = maxY - minY;
    const offsetX = canvasCenterX - (minX + iconWidth / 2);
    const offsetY = canvasCenterY - (minY + iconHeight / 2);

    // 3. Create final paths with offset
    const newPaths = extractedPaths.map(points => ({
      id: Date.now().toString() + Math.random(),
      points: points.map(p => ({
        x: p.x + offsetX,
        y: p.y + offsetY,
        pressure: 0.5
      })),
      tool: 'brush',
      stroke: {
        color: brushSettings.color,
        width: brushSettings.size,
        opacity: 1,
        fill: null,
        glow: brushSettings.glow || 0
      }
    }));

    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];

      // Add to current layer
      layers[currentLayerIndex] = {
        ...layers[currentLayerIndex],
        paths: [...layers[currentLayerIndex].paths, ...newPaths]
      };

      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });

    showInfo('Icon Inserted', 'Icon added to center of canvas.');
  }, [currentFrameIndex, currentLayerIndex, brushSettings]);



  const handleFrameDuplicate = (index) => {
    // 1. Get current data synchronously to build mapping immediately
    const frameToDuplicate = project.frames[index];
    if (!frameToDuplicate) return;

    const newFrame = duplicateFrame(frameToDuplicate); // Creates new IDs

    // 2. Build ID Mapping (Old ID -> New ID)
    const idMap = {};
    frameToDuplicate.layers.forEach((layer, lIdx) => {
      const newLayer = newFrame.layers[lIdx];
      if (newLayer) {
        layer.paths.forEach((path, pIdx) => {
          if (newLayer.paths[pIdx]) {
            idMap[path.id] = newLayer.paths[pIdx].id;
          }
        });
      }
    });

    // 3. Update Project
    updateProject(prev => {
      const newFrames = [...prev.frames];
      newFrames.splice(index + 1, 0, newFrame);
      return { ...prev, frames: newFrames };
    });

    // 4. Preserve Selection (Prevent Effect from clearing)
    preserveSelectionRef.current = true;
    setCurrentFrameIndex(index + 1);

    // 5. Apply New Selection (Mapped IDs)
    // using setTimeout to ensure it runs after the Frame Switch effect logic
    setTimeout(() => {
      if (selectedPathId && idMap[selectedPathId]) {
        setSelectedPathId(idMap[selectedPathId]);
      }

      if (selectedPathIds.size > 0) {
        const newIds = new Set();
        selectedPathIds.forEach(id => {
          if (idMap[id]) newIds.add(idMap[id]);
        });
        if (newIds.size > 0) {
          setSelectedPathIds(newIds);
        }
      }
    }, 0);
  };

  const handleFrameDelete = (index) => {
    if (project.frames.length <= 1) {
      // Single frame case: Clear it
      requestConfirm('Clear Frame', 'This is the last frame. Do you want to clear its content?', () => {
        updateProject(prev => {
          const frame = prev.frames[0];
          // Reset to one empty layer
          const clearedFrame = {
            ...frame,
            layers: [{ id: 'Layer 1', visible: true, locked: false, opacity: 1, paths: [] }]
          };
          return { ...prev, frames: [clearedFrame] };
        });
        setCurrentLayerIndex(0); // Reset layer selection
      });
      return;
    }

    updateProject(prev => ({
      ...prev,
      frames: prev.frames.filter((_, i) => i !== index)
    }));

    if (currentFrameIndex >= project.frames.length - 1) {
      setCurrentFrameIndex(Math.max(0, currentFrameIndex - 1));
    }
  };

  const handleFrameReorder = (sourceIndex, targetIndex) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const [removed] = newFrames.splice(sourceIndex, 1);
      newFrames.splice(targetIndex, 0, removed);
      return { ...prev, frames: newFrames };
    });

    // Update current frame index if the dragged frame was the active one
    if (currentFrameIndex === sourceIndex) {
      setCurrentFrameIndex(targetIndex);
    } else if (sourceIndex < currentFrameIndex && targetIndex >= currentFrameIndex) {
      setCurrentFrameIndex(currentFrameIndex - 1);
    } else if (sourceIndex > currentFrameIndex && targetIndex <= currentFrameIndex) {
      setCurrentFrameIndex(currentFrameIndex + 1);
    }
  };

  const handleClearAllFrames = () => {
    requestConfirm(
      'Clear Frames',
      'Are you sure you want to delete all frames except the first one? This cannot be undone.',
      () => {
        updateProject(prev => {
          // Keep first frame but clear all its content
          const firstFrame = prev.frames[0];
          const clearedFrame = {
            ...firstFrame,
            layers: firstFrame.layers.map(layer => ({
              ...layer,
              paths: [] // Clear all paths from each layer
            }))
          };
          return {
            ...prev,
            frames: [clearedFrame]
          };
        });
        setCurrentFrameIndex(0);
      }
    );
  };

  const handleClearFramesRight = () => {
    requestConfirm(
      'Clear Frames Right',
      'Are you sure you want to delete all frames AFTER the current frame? This cannot be undone.',
      () => {
        // Keep from 0 up to currentFrameIndex (inclusive)
        updateProject(prev => {
          const newFrames = prev.frames.slice(0, currentFrameIndex + 1);
          return { ...prev, frames: newFrames };
        });
        // No need to update index as we are cleaning up *future* frames
      }
    );
  };

  // Layer operations
  const handleLayerAdd = () => {
    updateProject(prev => {
      const frame = prev.frames[currentFrameIndex];
      if (!frame) return prev;
      const newFrames = [...prev.frames];
      newFrames[currentFrameIndex] = {
        ...frame,
        layers: [
          ...frame.layers,
          createNewLayer(`Layer ${frame.layers.length + 1}`)
        ]
      };
      return { ...prev, frames: newFrames };
    });

    const frame = project?.frames?.[currentFrameIndex];
    if (frame) {
      setCurrentLayerIndex(frame.layers.length);
    }
  };

  const handleLayerDuplicate = (index) => {
    updateProject(prev => {
      const frame = prev.frames[currentFrameIndex];
      if (!frame) return prev;
      const newFrames = [...prev.frames];
      const newLayers = [...frame.layers];
      if (!newLayers[index]) return prev;
      newLayers.splice(index + 1, 0, duplicateLayer(frame.layers[index]));
      newFrames[currentFrameIndex] = { ...frame, layers: newLayers };
      return { ...prev, frames: newFrames };
    });
    setCurrentLayerIndex(index + 1);
  };

  const handleLayerDelete = (index) => {
    const currentFrame = project?.frames?.[currentFrameIndex];
    if (!currentFrame || currentFrame.layers.length <= 1) return;

    updateProject(prev => {
      const frame = prev.frames[currentFrameIndex];
      if (!frame) return prev;
      const newFrames = [...prev.frames];
      newFrames[currentFrameIndex] = {
        ...frame,
        layers: frame.layers.filter((_, i) => i !== index)
      };
      return { ...prev, frames: newFrames };
    });

    if (currentLayerIndex >= currentFrame.layers.length - 1) {
      setCurrentLayerIndex(Math.max(0, currentLayerIndex - 1));
    }
  };


  const handleLayerMergeSelected = (indices) => {
    if (indices.length < 2) return;

    const targetIndex = Math.min(...indices);

    updateProject(prev => {
      const newFrames = [...prev.frames];
      const currentFrame = newFrames[currentFrameIndex];

      // Collect all paths from selected layers
      const allPaths = [];
      indices.forEach(index => {
        if (currentFrame.layers[index]) {
          allPaths.push(...currentFrame.layers[index].paths);
        }
      });

      // Create new layers array with merged layer
      const newLayers = currentFrame.layers
        .map((layer, index) => {
          if (index === targetIndex) {
            // This is the target layer - merge all paths here
            return {
              ...layer,
              paths: allPaths,
              name: 'Merged Layer'
            };
          }
          return layer;
        })
        .filter((layer, index) => {
          // Keep only layers that are not in the indices to remove
          return index === targetIndex || !indices.includes(index);
        });

      // Update the frame with new layers
      newFrames[currentFrameIndex] = {
        ...currentFrame,
        layers: newLayers
      };

      return { ...prev, frames: newFrames };
    });

    // Calculate new layer index after deletion
    const deletedBeforeTarget = indices.filter(i => i < targetIndex).length;
    setCurrentLayerIndex(targetIndex - deletedBeforeTarget);
  };

  const handleLayerToggleVisibility = (index) => {
    updateProject(prev => {
      const frame = prev.frames[currentFrameIndex];
      if (!frame) return prev;
      const newFrames = [...prev.frames];
      const layers = [...frame.layers];
      if (!layers[index]) return prev;
      layers[index] = { ...layers[index], visible: !layers[index].visible };
      newFrames[currentFrameIndex] = { ...frame, layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleLayerToggleLock = (index) => {
    updateProject(prev => {
      const frame = prev.frames[currentFrameIndex];
      if (!frame) return prev;
      const newFrames = [...prev.frames];
      const layers = [...frame.layers];
      if (!layers[index]) return prev;
      layers[index] = { ...layers[index], locked: !layers[index].locked };
      newFrames[currentFrameIndex] = { ...frame, layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleLayerReorder = (sourceIndex, targetIndex) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      const [movedLayer] = layers.splice(sourceIndex, 1);
      layers.splice(targetIndex, 0, movedLayer);
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });
    // Update selection index if necessary
    if (currentLayerIndex === sourceIndex) {
      setCurrentLayerIndex(targetIndex);
    } else if (sourceIndex < currentLayerIndex && targetIndex >= currentLayerIndex) {
      setCurrentLayerIndex(currentLayerIndex - 1);
    } else if (sourceIndex > currentLayerIndex && targetIndex <= currentLayerIndex) {
      setCurrentLayerIndex(currentLayerIndex + 1);
    }
  };

  const handleLayerMergeDown = (index) => {
    const layers = project.frames[currentFrameIndex].layers;
    if (index >= layers.length - 1) return; // Cannot merge bottom-most layer down (if visual order is top-down list but bottom-up rendering? Usually Merge Down means merge with layer[index+1])
    // Layers array: usually index 0 is bottom? Or top?
    // In Canvas: layers.map... renders 0 first (bottom).
    // In Panel: typically list shows 0 at bottom or top.
    // If Merge Down means merging with the layer structurally "below", it depends on list order.
    // Assuming UI list is top-down (last index at top?), "Merge Down" usually means merge with index-1.
    // Let's implement generic merge logic: merge with index-1.
    if (index > 0) {
      handleLayerMergeSelected([index, index - 1]);
    }
  };

  const handleObjectReorder = (pathIds, action) => {
    if (!pathIds || pathIds.length === 0) return;

    updateProject(prev => {
      const newFrames = [...prev.frames];
      const frame = { ...newFrames[currentFrameIndex] };
      const layer = { ...frame.layers[currentLayerIndex] };
      const paths = [...layer.paths];

      // Sort selected path indices to maintain relative order when moving
      const selectedIndices = pathIds
        .map(id => paths.findIndex(p => p.id === id))
        .filter(idx => idx !== -1)
        .sort((a, b) => a - b);

      if (selectedIndices.length === 0) return prev;

      const selectedPathsToMove = selectedIndices.map(idx => paths[idx]);
      const remainingPaths = paths.filter((_, idx) => !selectedIndices.includes(idx));

      let newPaths = [];

      switch (action) {
        case 'front':
          newPaths = [...remainingPaths, ...selectedPathsToMove];
          break;
        case 'back':
          newPaths = [...selectedPathsToMove, ...remainingPaths];
          break;
        case 'forward':
          // Move each selected path one step forward if possible
          newPaths = [...paths];
          for (let i = selectedIndices.length - 1; i >= 0; i--) {
            const oldIdx = selectedIndices[i];
            const newIdx = Math.min(newPaths.length - 1, oldIdx + 1);
            if (oldIdx !== newIdx) {
              const [item] = newPaths.splice(oldIdx, 1);
              newPaths.splice(newIdx, 0, item);
            }
          }
          break;
        case 'backward':
          // Move each selected path one step backward if possible
          newPaths = [...paths];
          for (let i = 0; i < selectedIndices.length; i++) {
            const oldIdx = selectedIndices[i];
            const newIdx = Math.max(0, oldIdx - 1);
            if (oldIdx !== newIdx) {
              const [item] = newPaths.splice(oldIdx, 1);
              newPaths.splice(newIdx, 0, item);
            }
          }
          break;
        default:
          return prev;
      }

      layer.paths = newPaths;
      frame.layers = [...frame.layers];
      frame.layers[currentLayerIndex] = layer;
      newFrames[currentFrameIndex] = frame;
      return { ...prev, frames: newFrames };
    });
  };

  // Drawing operations
  const handleAddPath = (layerIndex, path) => handleAddPaths(layerIndex, [path]);

  const handleAddPaths = (layerIndex, paths) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      layers[layerIndex] = {
        ...layers[layerIndex],
        paths: [...layers[layerIndex].paths, ...paths]
      };
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleRemovePath = (layerIndex, pathIndex) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      layers[layerIndex] = {
        ...layers[layerIndex],
        paths: layers[layerIndex].paths.filter((_, i) => i !== pathIndex)
      };
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleUpdatePath = (layerIndex, pathId, updatedPath, skipHistory = false) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      layers[layerIndex] = {
        ...layers[layerIndex],
        paths: layers[layerIndex].paths.map(p =>
          p.id === pathId ? updatedPath : p
        )
      };
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    }, skipHistory);
  };

  const handleUpdatePaths = (layerIndex, updates, skipHistory = false) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      const updateMap = new Map();
      updates.forEach(u => updateMap.set(u.id, u.path));

      layers[layerIndex] = {
        ...layers[layerIndex],
        paths: layers[layerIndex].paths.map(p =>
          updateMap.has(p.id) ? updateMap.get(p.id) : p
        )
      };
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    }, skipHistory);
  };

  const handleBatchUpdate = (layerIndex, { adds = [], deletes = [], updates = [] }) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      const layer = { ...layers[layerIndex] };
      let paths = [...layer.paths];

      // 1. Deletes
      if (deletes.length > 0) {
        paths = paths.filter(p => !deletes.includes(p.id));
      }

      // 2. Updates
      if (updates.length > 0) {
        const updateMap = new Map();
        updates.forEach(u => updateMap.set(u.id, u.path));
        paths = paths.map(p => updateMap.has(p.id) ? updateMap.get(p.id) : p);
      }

      // 3. Adds
      if (adds.length > 0) {
        paths = [...paths, ...adds];
      }

      layer.paths = paths;
      layers[layerIndex] = layer;
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleDeletePaths = (pathIds) => {
    updateProject(prev => {
      const newFrames = [...prev.frames];
      const layers = [...newFrames[currentFrameIndex].layers];
      layers[currentLayerIndex] = {
        ...layers[currentLayerIndex],
        paths: layers[currentLayerIndex].paths.filter(p => !pathIds.includes(p.id))
      };
      newFrames[currentFrameIndex] = { ...newFrames[currentFrameIndex], layers };
      return { ...prev, frames: newFrames };
    });
  };

  const handleDeleteFromAllFrames = (pathIds) => {
    // No confirmation - direct deletion

    // 1. Identify indices of to-be-deleted paths in the current frame/layer
    // (We assume selection is from currentLayerIndex)
    const currentLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
    const indicesToDelete = new Set();
    currentLayer.paths.forEach((p, idx) => {
      if (pathIds.includes(p.id)) indicesToDelete.add(idx);
    });

    updateProject(prev => {
      const newFrames = prev.frames.map((frame, fIndex) => {
        // Only process the current layer index for "Track Deletion" to be safe
        // (ID deletion can work across all layers, but Index fallback must be strict)
        const newLayers = frame.layers.map((layer, lIdx) => {
          if (layer.locked) return layer;

          // Strategy 1: Delete by ID (Best)
          const pathsAfterIdDelete = layer.paths.filter(p => !pathIds.includes(p.id));
          const deletedById = layer.paths.length - pathsAfterIdDelete.length;

          if (deletedById > 0) {
            return { ...layer, paths: pathsAfterIdDelete };
          }

          // Strategy 2: Delete by Index (Fallback for animation tracks)
          // Only if:
          // 1. We are modifying the same layer index as the source
          // 2. The layer has the SAME number of paths as the source frame (Safe heuristic for generated anims)
          // 3. We actually found indices to delete
          if (lIdx === currentLayerIndex &&
            layer.paths.length === currentLayer.paths.length &&
            indicesToDelete.size > 0 &&
            fIndex !== currentFrameIndex) { // Don't re-delete current frame if ID match failed (weird, but safe)

            const newPaths = layer.paths.filter((_, idx) => !indicesToDelete.has(idx));
            return { ...layer, paths: newPaths };
          }

          return layer;
        });
        return { ...frame, layers: newLayers };
      });
      return { ...prev, frames: newFrames };
    });
    setSelectedPathIds(new Set());
    showInfo('Deleted', 'Objects removed from all frames');
  };

  const handleDeleteFromNextFrames = (pathIds) => {
    // No confirmation - direct deletion
    const frameCount = project.frames.length - currentFrameIndex;

    // 1. Identify indices of to-be-deleted paths in the current frame/layer
    const currentLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
    const indicesToDelete = new Set();
    currentLayer.paths.forEach((p, idx) => {
      if (pathIds.includes(p.id)) indicesToDelete.add(idx);
    });

    updateProject(prev => {
      const newFrames = prev.frames.map((frame, fIndex) => {
        // Only process frames from current frame onwards
        if (fIndex < currentFrameIndex) return frame;

        const newLayers = frame.layers.map((layer, lIdx) => {
          if (layer.locked) return layer;

          // Strategy 1: Delete by ID (Best)
          const pathsAfterIdDelete = layer.paths.filter(p => !pathIds.includes(p.id));
          const deletedById = layer.paths.length - pathsAfterIdDelete.length;

          if (deletedById > 0) {
            return { ...layer, paths: pathsAfterIdDelete };
          }

          // Strategy 2: Delete by Index (Fallback for animation tracks)
          if (lIdx === currentLayerIndex &&
            layer.paths.length === currentLayer.paths.length &&
            indicesToDelete.size > 0 &&
            fIndex !== currentFrameIndex) {

            const newPaths = layer.paths.filter((_, idx) => !indicesToDelete.has(idx));
            return { ...layer, paths: newPaths };
          }

          return layer;
        });
        return { ...frame, layers: newLayers };
      });
      return { ...prev, frames: newFrames };
    });
    setSelectedPathIds(new Set());
    showInfo('Deleted', `Objects removed from ${frameCount} frames (current + next)`);
  };

  const handleDeleteFromPreviousFrames = (pathIds) => {
    // No confirmation - direct deletion
    const frameCount = currentFrameIndex;
    if (frameCount === 0) {
      showInfo('Info', 'No previous frames to delete from');
      return;
    }

    // Identify indices of to-be-deleted paths in the current frame/layer
    const currentLayer = project.frames[currentFrameIndex].layers[currentLayerIndex];
    const indicesToDelete = new Set();
    currentLayer.paths.forEach((p, idx) => {
      if (pathIds.includes(p.id)) indicesToDelete.add(idx);
    });

    updateProject(prev => {
      const newFrames = prev.frames.map((frame, fIndex) => {
        // Only process frames before current frame
        if (fIndex >= currentFrameIndex) return frame;

        const newLayers = frame.layers.map((layer, lIdx) => {
          if (layer.locked) return layer;

          // Strategy 1: Delete by ID (Best)
          const pathsAfterIdDelete = layer.paths.filter(p => !pathIds.includes(p.id));
          const deletedById = layer.paths.length - pathsAfterIdDelete.length;

          if (deletedById > 0) {
            return { ...layer, paths: pathsAfterIdDelete };
          }

          // Strategy 2: Delete by Index (Fallback for animation tracks)
          if (lIdx === currentLayerIndex &&
            layer.paths.length === currentLayer.paths.length &&
            indicesToDelete.size > 0) {

            const newPaths = layer.paths.filter((_, idx) => !indicesToDelete.has(idx));
            return { ...layer, paths: newPaths };
          }

          return layer;
        });
        return { ...frame, layers: newLayers };
      });
      return { ...prev, frames: newFrames };
    });
    setSelectedPathIds(new Set());
    showInfo('Deleted', `Objects removed from ${frameCount} previous frames`);
  };



  const handleAddToFrames = (pathsToCopy, mode = 'all') => {
    updateProject(prev => {
      const newFrames = prev.frames.map((frame, fIndex) => {
        if (fIndex === currentFrameIndex) return frame;

        // Strict Future Check: Only frames AFTER current
        if (mode === 'future' && fIndex <= currentFrameIndex) return frame;

        // Ensure target layer exists
        if (!frame.layers[currentLayerIndex]) return frame;

        const newLayer = { ...frame.layers[currentLayerIndex] };

        const newPaths = pathsToCopy.map(p => ({
          ...p,
          id: Date.now().toString() + Math.random().toString().slice(2)
        }));

        newLayer.paths = [...newLayer.paths, ...newPaths];

        const layers = [...frame.layers];
        layers[currentLayerIndex] = newLayer;

        return { ...frame, layers };
      });
      return { ...prev, frames: newFrames };
    });
    const msg = mode === 'future' ? 'all next frames' : 'entire project';
    showInfo('Copied to Frames', `Copied ${pathsToCopy.length} object(s) to ${msg}.`);
  };

  const handleSelectPath = (id) => {
    if (id !== selectedPathId) {
      setSelectedPathId(id);
      setSelectedNodeIndices(new Set());
    }
  };

  const currentFrame = project?.frames?.[currentFrameIndex];
  const previousFrame = showOnionSkin && currentFrameIndex > 0
    ? project?.frames?.[currentFrameIndex - 1]
    : null;
  const nextFrame = showOnionSkin && currentFrameIndex < project?.frames?.length - 1
    ? project?.frames?.[currentFrameIndex + 1]
    : null;

  // Integrated Frame Interpolation for Smooth Playback
  const displayFrame = React.useMemo(() => {
    if (!isPlaying) return currentFrame;

    // Use current frame as both start and end if only one frame exists
    const nextIdx = project.frames.length > 1 ? (currentFrameIndex + 1) % project.frames.length : currentFrameIndex;
    const start = project.frames[currentFrameIndex];
    const end = project.frames[nextIdx];

    if (!start || !end) return currentFrame;

    // If smooth playback is off, we still want to interpolate to see recorded tracks,
    // but we want the base transition (morphing) to stay at the start of the frame.
    const morphT = smoothPlayback ? playbackT : 0;

    // Use relative frame time for sampling recorded tracks (Real-time speed, synced to frame start)
    const relativeTime = playbackClock - frameStartTime;
    return interpolateFrames(start, end, morphT, motionSpeed, relativeTime);
  }, [isPlaying, smoothPlayback, playbackT, playbackClock, frameStartTime, currentFrameIndex, project.frames, currentFrame, motionSpeed, project.fps]);


  const handleStartFollowPath = () => {
    const hasSelection = (selectedPathIds.size > 0 || selectedPathId);

    if (!hasSelection) {
      setCurrentTool('select');
      showInfo('Follow Path', 'First, select the object(s) you want to animate.');
      return;
    }

    setCurrentTool('select');
    // We use a small timeout to ensure the tool switch has processed if needed,
    // though since it's the same render cycle it might work directly.
    setTimeout(() => {
      if (selectToolRef.current) {
        selectToolRef.current.handleStartFollowPath();
      }
    }, 50);
  };



  const handleGlowChange = (newGlow) => {
    setBrushSettings(prev => ({ ...prev, glow: newGlow }));

    if (currentTool === 'select' && selectedPathIds.size > 0) {
      updateProject(prev => {
        const frame = prev.frames[currentFrameIndex];
        if (!frame) return prev;
        const newFrames = [...prev.frames];
        const currentFrame = { ...frame };
        const layers = [...currentFrame.layers];
        const layer = layers[currentLayerIndex];

        if (layer && !layer.locked) {
          const newPaths = layer.paths.map(p => {
            if (selectedPathIds.has(p.id)) {
              return { ...p, stroke: { ...p.stroke, glow: newGlow } };
            }
            return p;
          });
          layers[currentLayerIndex] = { ...layer, paths: newPaths };
          newFrames[currentFrameIndex] = { ...currentFrame, layers };
          return { ...prev, frames: newFrames };
        }
        return prev;
      });
    }
  };





  // Copy/Paste Handlers
  const handleCopy = useCallback(() => {
    const layer = project?.frames?.[currentFrameIndex]?.layers?.[currentLayerIndex];
    if (!layer || selectedPathIds.size === 0) return;

    const pathsToCopy = layer.paths.filter(p => selectedPathIds.has(p.id));

    if (pathsToCopy.length > 0) {
      setClipboard(pathsToCopy);
      // showInfo('Copied', `Copied ${pathsToCopy.length} object${pathsToCopy.length !== 1 ? 's' : ''}`);
    }
  }, [project, currentFrameIndex, currentLayerIndex, selectedPathIds]);

  const handlePaste = useCallback(() => {
    if (clipboard.length === 0) return;

    const offset = 20;

    const newPaths = clipboard.map(p => ({
      ...p,
      id: Date.now().toString() + Math.random().toString().slice(2),
      points: p.points.map(pt => ({
        ...pt,
        x: pt.x + offset,
        y: pt.y + offset
      }))
    }));

    handleAddPaths(currentLayerIndex, newPaths);

    // Select new paths
    const newIds = new Set(newPaths.map(p => p.id));
    setSelectedPathIds(newIds);
    // showInfo('Pasted', `Pasted ${newPaths.length} object${newPaths.length !== 1 ? 's' : ''}`);

    // Commit history
    // Since handleAddPaths uses updateProject, we might want to manually commit if undo is granular
    // But for now, we rely on the main state update. If implemented with useHistory properly, it might track changes.
    // If not, we might need to expose onCommitHistory.
  }, [clipboard, currentLayerIndex, handleAddPaths, showInfo]);





  return (
    <div className="app-container">
      <div className="app-header">
        <MenuBar
          onNewProject={handleCreateNewProject}
          onOpenProjects={() => setShowProjectsModal(true)}
          onSave={handleSave}
          onImport={handleImport}
          onExport={handleExport}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onDuplicateFrame={() => handleFrameDuplicate(currentFrameIndex)}
          canUndo={history.canUndo()}
          canRedo={history.canRedo()}
          onOpenSettings={() => setShowSettingsModal(true)}
          isSnappingEnabled={isSnappingEnabled}
          onToggleSnapping={() => setIsSnappingEnabled(prev => !prev)}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          onSmartMorph={handleSmartMorph}
          onFollowPathClick={handleStartFollowPath}
          onPickOrigin={() => selectToolRef.current?.handleStartPickOrigin()}

          onToggleMotionTrails={() => setShowMotionTrails(!showMotionTrails)}
          showMotionTrails={showMotionTrails}
          isCameraLocked={isCameraLocked}
          onToggleCameraLock={() => {
            if (isCameraLocked) {
              handleClearCamera();
            }
            setIsCameraLocked(!isCameraLocked);
          }}
          onToggleWebsiteTools={() => setShowWebsiteTools(prev => !prev)}
        />
      </div>

      <div className="app-main">
        {/* Left Toolbar */}
        <div className="app-toolbar-area">
          <ToolsPanel
            currentTool={currentTool}
            onToolChange={setCurrentTool}
            onInsertIcon={() => setShowIconLibrary(true)}
            onUndo={handleUndo}
            onRedo={handleRedo}
          />
        </div>

        {/* Center Viewport */}
        <div className="app-viewport-area">
          {/* Animation Overlay */}
          <AnimationSettings
            fps={project.fps}
            onFpsChange={handleFpsChange}
            showOnionSkin={showOnionSkin}
            onToggleOnionSkin={() => setShowOnionSkin(prev => !prev)}
            onionSkinOpacity={onionSkinOpacity}
            onOnionSkinOpacityChange={setOnionSkinOpacity}
            onFollowPath={handleStartFollowPath}
            motionSpeed={motionSpeed}
            onMotionSpeedChange={setMotionSpeed}
            isOpen={showAnimSettings}
            onToggle={() => setShowAnimSettings(prev => !prev)}
          />

          <WebsiteToolsPanel
            isOpen={showWebsiteTools}
            onClose={() => setShowWebsiteTools(false)}
            project={project}
            onAddTrigger={handleAddScrollTrigger}
            onRemoveTrigger={handleRemoveScrollTrigger}
            onExportGSAP={() => handleExportGSAPWebsite({})}
          />

          <CanvasViewport
            viewTransform={viewTransform}
            onViewTransformChange={setViewTransform}
            canvasWidth={project.width || 1920}
            canvasHeight={project.height || 1080}
            canvasColor={canvasColor}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid(!showGrid)}
            showMotionTrails={showMotionTrails}
            onToggleMotionTrails={() => setShowMotionTrails(!showMotionTrails)}
            isCameraLocked={isCameraLocked}
            ref={viewportRef}
          >

            <Canvas
              key={project.id}
              ref={canvasComponentRef}
              currentFrame={displayFrame}
              currentLayerIndex={currentLayerIndex}
              currentTool={currentTool}
              brushSettings={brushSettings}
              onAddPath={handleAddPath}
              onUpdatePath={handleUpdatePath}
              onRemovePath={handleRemovePath}
              showOnionSkin={showOnionSkin}
              onionSkinOpacity={onionSkinOpacity}
              previousFrame={previousFrame}
              nextFrame={nextFrame}
              viewTransform={viewTransform}
              canvasColor={canvasColor}
              showGrid={showGrid}
              showMotionTrails={showMotionTrails}
              frames={project.frames}
              currentFrameIndex={currentFrameIndex}
              width={project.width || 1920}
              height={project.height || 1080}
              selectedPathIds={selectedPathIds}
            />

            <NodeEditor
              currentFrame={currentFrame}
              currentLayerIndex={currentLayerIndex}
              selectedPathId={selectedPathId}
              onSelectPath={handleSelectPath}
              selectedNodes={selectedNodeIndices}
              onSelectNodes={setSelectedNodeIndices}
              onUpdatePath={handleUpdatePath}
              onUpdatePaths={handleUpdatePaths}
              onAddPath={handleAddPath}
              onSetCustomPivot={(p) => selectToolRef.current?.setCustomPivot(p)}
              viewTransform={viewTransform}
              isActive={currentTool === 'node'}
              onFinish={() => setCurrentTool('select')}
            />

            <SelectTool
              ref={selectToolRef}
              currentFrame={currentFrame}
              currentLayerIndex={currentLayerIndex}
              selectedPathIds={selectedPathIds}
              onSelectPaths={setSelectedPathIds}
              onAddPath={handleAddPath}
              onAddPaths={handleAddPaths}
              onAddToFrames={handleAddToFrames}
              onUpdatePath={handleUpdatePath}
              onUpdatePaths={handleUpdatePaths}
              onDeletePaths={handleDeletePaths}
              onDeleteFromAllFrames={handleDeleteFromAllFrames}
              onDeleteFromNextFrames={handleDeleteFromNextFrames}
              onDeleteFromPreviousFrames={handleDeleteFromPreviousFrames}
              onBatchUpdate={handleBatchUpdate}
              onEditText={(path) => canvasComponentRef.current?.openTextEditor(path)}
              viewTransform={viewTransform}
              isActive={currentTool === 'select' || currentTool === 'follow_path'}
              canvasWidth={project.width || 1920}
              canvasHeight={project.height || 1080}
              snappingEnabled={isSnappingEnabled}
              onFollowPath={handleFollowPath}
              onAssignPath={handleAssignPickedPath}
            />
          </CanvasViewport>
        </div>

        {/* Right Sidebar (Properties) */}
        <div className="app-sidebar-area">
          <ObjectSettings
            // Layer Props
            layers={project?.frames?.[currentFrameIndex]?.layers || []}
            onLayerSelect={setCurrentLayerIndex}
            onLayerToggleVisibility={handleLayerToggleVisibility}
            onLayerToggleLock={handleLayerToggleLock}
            onLayerDuplicate={handleLayerDuplicate}
            onLayerDelete={handleLayerDelete}
            onLayerAdd={handleLayerAdd}
            onLayerReorder={handleLayerReorder}
            onLayerMergeDown={handleLayerMergeDown}
            onLayerMergeSelected={handleLayerMergeSelected}
            // Object Props
            selectedPaths={selectedPaths}
            onUpdatePath={handleUpdatePath}
            onUpdatePaths={handleUpdatePaths}
            onCommitHistory={commitToHistory}
            onDeletePaths={handleDeletePaths}
            onDuplicate={() => selectToolRef.current?.handleDuplicate()}
            onJoin={() => selectToolRef.current?.handleJoin()}
            onSeparate={() => selectToolRef.current?.handleSeparate()}
            onFollowPath={() => selectToolRef.current?.handleStartFollowPath()}
            onAssignPath={() => selectToolRef.current?.handleStartAssignPath()}
            onPickOrigin={() => selectToolRef.current?.handleStartPickOrigin()}
            onResetPivot={() => selectToolRef.current?.handleResetPivot()}
            onAnimateAssigned={handleExecuteMotionPaths}
            onObjectReorder={handleObjectReorder}
            currentLayerIndex={currentLayerIndex}
            canvasColor={canvasColor}
            onUpdateCanvasColor={setCanvasColor}
            onUpdateProject={(settings) => updateProject(prev => ({ ...prev, ...settings }))}
            projectWidth={project.width || 1920}
            projectHeight={project.height || 1080}
            brushSettings={brushSettings}
            onBrushSettingsChange={(updates) => setBrushSettings(prev => ({ ...prev, ...updates }))}
            // Objects list props
            currentFrame={project?.frames?.[currentFrameIndex]}
            selectedPathId={selectedPathId}
            selectedPathIds={selectedPathIds}
            onObjectSelect={setSelectedPathId}
            onObjectsSelect={setSelectedPathIds}
            onRemovePath={handleRemovePath}
            onToolChange={setCurrentTool}
          />
        </div>
      </div>

      <div className="app-footer">
        <Timeline
          frames={project.frames}
          currentFrameIndex={currentFrameIndex}
          onFrameSelect={setCurrentFrameIndex}
          onFrameAdd={handleFrameAdd}
          onFrameDuplicate={handleFrameDuplicate}
          onFrameDelete={handleFrameDelete}
          onFrameReorder={handleFrameReorder}
          onClearAllFrames={handleClearAllFrames}
          onClearFramesRight={handleClearFramesRight}
          fps={project.fps}
          onPreviousFrame={goToPreviousFrame}
          onNextFrame={goToNextFrame}
          onSmartMorph={handleSmartMorph}
          isPlaying={isPlaying}
          isCameraLocked={isCameraLocked}
          onTogglePlay={() => setIsPlaying(prev => !prev)}
        />
      </div>

      {/* Modals and Overlays */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        project={project}
        currentFrameIndex={currentFrameIndex}
        onExportJSON={handleExportJSON}
        onExportCurrentFramePNG={handleExportCurrentFramePNG}
        onExportAllFramesPNG={handleExportAllFramesPNG}
        onExportCurrentFrameSVG={handleExportCurrentFrameSVG}
        onExportAllFramesSVG={handleExportAllFramesSVG}
        onExportGIF={handleExportGIF}
        onExportMP4={handleExportMP4}
        onExportWebM={handleExportWebM}
        onExportGSAPWebsite={handleExportGSAPWebsite}
        onExportRuntimeScene={handleExportRuntimeScene}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        canvasColor={canvasColor}
        onCanvasColorChange={setCanvasColor}
        project={project}
        onUpdateProject={setProject}
        onDeleteProject={handleDeleteActiveProject}
        uiMode={uiMode}
        onUiModeChange={setUiMode}
        smoothPlayback={smoothPlayback}
        onSmoothPlaybackChange={setSmoothPlayback}
        onStartTutorial={() => setShowTutorial(true)}
      />

      <TutorialOverlay
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
      />

      <IconLibrary
        isOpen={showIconLibrary}
        onClose={() => setShowIconLibrary(false)}
        onSelectIcon={handleInsertIcon}
      />

      <CreativeHub
        isOpen={showProjectsModal}
        onClose={() => setShowProjectsModal(false)}
        onLoadProject={handleLoadProject}
        onCreateNew={handleCreateNewProject}
        currentProjectId={project.id}
      />

      <FollowPathDialog
        isOpen={followPathState.isOpen}
        motionGroups={followPathState.motionGroups}
        onConfirm={handleFollowPathConfirm}
        onCancel={() => setFollowPathState({ isOpen: false, selectedPaths: [], motionPath: null, isMulti: false, motionGroups: null })}
      />

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
        showCancel={confirmState.showCancel}
        confirmLabel={confirmState.confirmLabel}
      />

      <PromptDialog
        isOpen={promptState.isOpen}
        title={promptState.title}
        message={promptState.message}
        defaultValue={promptState.defaultValue}
        onConfirm={promptState.onConfirm}
        onCancel={() => setPromptState(prev => ({ ...prev, isOpen: false }))}
      />



    </div>
  );
}

export default App;
