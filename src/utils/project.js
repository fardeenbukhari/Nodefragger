/**
 * Project data utilities
 * Handles project state, serialization, and local storage
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Create a new empty project
 */
export function createNewProject() {
    return {
        id: uuidv4(),
        name: 'Untitled Project',
        createdAt: Date.now(),
        modifiedAt: Date.now(),
        fps: 12,
        width: 1920,
        height: 1080,
        frames: [createNewFrame()],
        cameraEnabled: true // Enable camera animation feature
    };
}

/**
 * Create a new frame
 */
export function createNewFrame() {
    return {
        id: uuidv4(),
        layers: [createNewLayer('Layer 1')],
        camera: null // Optional viewport override { x, y, zoom }
    };
}

/**
 * Create a new layer
 */
export function createNewLayer(name = 'New Layer') {
    return {
        id: uuidv4(),
        name,
        visible: true,
        locked: false,
        opacity: 1,
        paths: []
    };
}

/**
 * Create a new path/stroke
 */
export function createNewPath(points, stroke, tool = 'brush') {
    return {
        id: uuidv4(),
        tool,
        points,
        stroke: {
            color: stroke.color || '#ffffff',
            width: stroke.width || 4,
            opacity: stroke.opacity || 1
        }
    };
}

/**
 * Duplicate a frame
 */
export function duplicateFrame(frame) {
    return {
        ...frame,
        id: uuidv4(),
        camera: frame.camera ? { ...frame.camera } : null,
        layers: frame.layers.map(layer => ({
            ...layer,
            // Preserve layer ID to allow tracking across frames for motion trails
            id: layer.id,
            paths: layer.paths.map(path => ({
                ...path,
                // Keep original ID to allow tracking object across frames
                id: path.id,
                // Deep clone points array
                points: path.points.map(point => ({ ...point })),
                // Deep clone stroke object
                stroke: { ...path.stroke }
            }))
        }))
    };
}

/**
 * Duplicate a layer
 */
export function duplicateLayer(layer) {
    return {
        ...layer,
        id: uuidv4(),
        name: `${layer.name} Copy`,
        paths: layer.paths.map(path => ({
            ...path,
            id: uuidv4(),
            // Deep clone points array
            points: path.points.map(point => ({ ...point })),
            // Deep clone stroke object
            stroke: { ...path.stroke }
        }))
    };
}

/**
 * Save project to localStorage
 */
export function saveProjectToStorage(project) {
    try {
        const serialized = JSON.stringify(project);
        localStorage.setItem(`nodefragger_project_${project.id}`, serialized);

        // Update project list
        const projectList = getProjectList();
        const existingIndex = projectList.findIndex(p => p.id === project.id);

        const projectMeta = {
            id: project.id,
            name: project.name,
            modifiedAt: Date.now(),
            frameCount: project.frames.length
        };

        if (existingIndex >= 0) {
            projectList[existingIndex] = projectMeta;
        } else {
            projectList.push(projectMeta);
        }

        localStorage.setItem('nodefragger_projects', JSON.stringify(projectList));

        return true;
    } catch (error) {
        console.error('Failed to save project:', error);
        return false;
    }
}

/**
 * Load project from localStorage
 */
export function loadProjectFromStorage(projectId) {
    try {
        const serialized = localStorage.getItem(`nodefragger_project_${projectId}`);
        if (!serialized) return null;

        return JSON.parse(serialized);
    } catch (error) {
        console.error('Failed to load project:', error);
        return null;
    }
}

/**
 * Get list of all projects
 */
export function getProjectList() {
    try {
        const list = localStorage.getItem('nodefragger_projects');
        return list ? JSON.parse(list) : [];
    } catch (error) {
        console.error('Failed to get project list:', error);
        return [];
    }
}

/**
 * Delete project from storage
 */
export function deleteProjectFromStorage(projectId) {
    try {
        localStorage.removeItem(`nodefragger_project_${projectId}`);

        const projectList = getProjectList();
        const filtered = projectList.filter(p => p.id !== projectId);
        localStorage.setItem('nodefragger_projects', JSON.stringify(filtered));

        return true;
    } catch (error) {
        console.error('Failed to delete project:', error);
        return false;
    }
}

/**
 * Export project as JSON file
 */
export function exportProjectAsJSON(project) {
    const dataStr = JSON.stringify(project, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/[^a-z0-9]/gi, '_')}.nodefragger.json`;
    link.click();

    URL.revokeObjectURL(url);
}

/**
 * Import project from JSON file
 */
/**
 * Save project as .far file
 */
export function saveProjectAsFAR(project) {
    try {
        const dataStr = JSON.stringify(project, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.far`;
        link.click();

        URL.revokeObjectURL(url);
        return true;
    } catch (error) {
        console.error('Failed to save .far file:', error);
        return false;
    }
}

/**
 * Load project from .far file
 */
export function loadProjectFromFAR(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const project = JSON.parse(e.target.result);

                // Validate project structure
                if (!project.frames || !Array.isArray(project.frames)) {
                    throw new Error('Invalid project structure');
                }

                resolve(project);
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
}

/**
 * Render frame to canvas and export as PNG
 */
export function exportFrameAsPNG(canvas, fileName = 'frame.png') {
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
    });
}

/**
 * Export all frames as image sequence
 */
export async function exportFramesAsSequence(frames, renderFrame) {
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    for (let i = 0; i < frames.length; i++) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        renderFrame(ctx, frames[i]);

        await new Promise(resolve => {
            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `frame_${String(i + 1).padStart(4, '0')}.png`;
                link.click();
                URL.revokeObjectURL(url);

                // Small delay between downloads
                setTimeout(resolve, 100);
            });
        });
    }
}

/**
 * Auto-save functionality
 */
let autoSaveTimer = null;

export function enableAutoSave(project, interval = 30000) {
    if (autoSaveTimer) {
        clearInterval(autoSaveTimer);
    }

    autoSaveTimer = setInterval(() => {
        saveProjectToStorage(project);
        console.log('Auto-saved project');
    }, interval);
}

export function disableAutoSave() {
    if (autoSaveTimer) {
        clearInterval(autoSaveTimer);
        autoSaveTimer = null;
    }
}
