/**
 * Export utilities
 * Handles various export formats: PNG, SVG, GIF, MP4, WebM
 */

import { renderPathToCanvas } from './canvas';

/**
 * Render a complete frame to canvas
 */
/**
 * Render a complete frame to canvas
 */
export function renderFrameToCanvas(ctx, frame, width = 1920, height = 1080, backgroundColor = '#ffffff', srcWidth = 1920, srcHeight = 1080) {
    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Draw defaults to 0,0 top-left, matching the internal data model
    ctx.save();

    // 1. Apply Scale if target differs from source (for 4K export etc)
    if (srcWidth && srcHeight) {
        const scaleX = width / srcWidth;
        const scaleY = height / srcHeight;
        if (scaleX !== 1 || scaleY !== 1) {
            ctx.scale(scaleX, scaleY);
        }
    }

    // 2. Apply Camera Transform if it exists on the frame
    // This allows the export to follow the "Lock View to Camera" movements
    if (frame && frame.camera) {
        if (typeof frame.camera.centerX === 'number' && typeof frame.camera.centerY === 'number') {
            // New Center-Based Camera Logic (Resolution Independent)
            const zoom = frame.camera.zoom || 1;
            const tx = width / 2 - frame.camera.centerX * zoom;
            const ty = height / 2 - frame.camera.centerY * zoom;
            ctx.translate(tx, ty);
            ctx.scale(zoom, zoom);
        } else {
            // Legacy Screen-Relative Logic (Might be off-center on export)
            ctx.translate(frame.camera.x, frame.camera.y);
            ctx.scale(frame.camera.zoom, frame.camera.zoom);
        }
    }

    // Render all visible layers
    if (frame && frame.layers) {
        frame.layers.forEach(layer => {
            if (!layer.visible) return;

            ctx.globalAlpha = layer.opacity || 1;

            // Optimization: Separate Fluid Particles from Regular Paths to Batch Render them
            const fluidParticles = [];
            const regularPaths = [];

            layer.paths.forEach(p => {
                if (p.isFluidParticle) fluidParticles.push(p);
                else regularPaths.push(p);
            });

            // 1. Draw Regular Paths
            regularPaths.forEach(path => {
                renderPathToCanvas(ctx, path);
            });

            // 2. Batch Draw Fluid Particles
            // Group by color to minimize state changes
            const particlesByColor = new Map();
            fluidParticles.forEach(p => {
                const color = p.stroke.color;
                if (!particlesByColor.has(color)) particlesByColor.set(color, []);
                particlesByColor.get(color).push(p);
            });

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            particlesByColor.forEach((particles, color) => {
                // Fast batch render
                ctx.fillStyle = color;
                ctx.beginPath();

                particles.forEach(p => {
                    // Optimization: Just draw a true Circle at the centroid!
                    if (p.points.length > 0) {
                        const pt = p.points[0];
                        const ptMid = p.points[Math.floor(p.points.length / 2)];
                        const cx = (pt.x + ptMid.x) / 2;
                        const cy = (pt.y + ptMid.y) / 2;
                        const r = Math.hypot(pt.x - ptMid.x, pt.y - ptMid.y) / 2;

                        ctx.moveTo(cx + r, cy);
                        ctx.arc(cx, cy, r, 0, Math.PI * 2);
                    }
                });

                ctx.fill();
            });

            ctx.globalAlpha = 1;
        });
    }

    ctx.restore();
}

/**
 * Export current frame as PNG
 */
export async function exportCurrentFrameAsPNG(project, frameIndex, settings = {}) {
    const canvas = document.createElement('canvas');
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    const frame = project.frames[frameIndex];

    renderFrameToCanvas(ctx, frame, width, height, settings.backgroundColor, project.width || 1920, project.height || 1080);

    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${sanitizeFilename(project.name)}_frame_${frameIndex + 1}.png`;
            link.click();
            URL.revokeObjectURL(url);
            resolve();
        }, 'image/png', settings.imageQuality || 1.0);
    });
}

/**
 * Export all frames as PNG sequence
 */
export async function exportAllFramesAsPNG(project, settings = {}) {
    const canvas = document.createElement('canvas');
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    for (let i = 0; i < project.frames.length; i++) {
        renderFrameToCanvas(ctx, project.frames[i], width, height, settings.backgroundColor, project.width || 1920, project.height || 1080);

        await new Promise((resolve) => {
            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${sanitizeFilename(project.name)}_frame_${String(i + 1).padStart(4, '0')}.png`;
                link.click();
                URL.revokeObjectURL(url);

                // Small delay between downloads
                setTimeout(resolve, 150);
            }, 'image/png', settings.imageQuality || 1.0);
        });
    }
}

/**
 * Export current frame as SVG
 */
export function exportCurrentFrameAsSVG(project, frameIndex, settings = {}) {
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;
    const frame = project.frames[frameIndex];

    const svg = generateSVGFromFrame(frame, width, height, settings);

    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFilename(project.name)}_frame_${frameIndex + 1}.svg`;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Export all frames as SVG sequence
 */
export function exportAllFramesSVG(project, settings = {}) {
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;

    project.frames.forEach((frame, i) => {
        const svg = generateSVGFromFrame(frame, width, height, settings);

        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${sanitizeFilename(project.name)}_frame_${String(i + 1).padStart(4, '0')}.svg`;
        link.click();
        URL.revokeObjectURL(url);

        // Small delay between downloads
        if (i < project.frames.length - 1) {
            setTimeout(() => { }, 100);
        }
    });
}

/**
 * Generate SVG string from frame
 */
function generateSVGFromFrame(frame, width, height, settings = {}) {
    const centerX = width / 2;
    const centerY = height / 2;

    let transformAttr = '';
    if (frame && frame.camera) {
        if (typeof frame.camera.centerX === 'number') {
            const zoom = frame.camera.zoom || 1;
            const tx = width / 2 - frame.camera.centerX * zoom;
            const ty = height / 2 - frame.camera.centerY * zoom;
            transformAttr = `transform="translate(${tx}, ${ty}) scale(${zoom})"`;
        } else {
            transformAttr = `transform="translate(${frame.camera.x}, ${frame.camera.y}) scale(${frame.camera.zoom})"`;
        }
    }

    let svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${settings.backgroundColor || '#ffffff'}"/>
    <g ${transformAttr}>
`;

    if (frame && frame.layers) {
        frame.layers.forEach((layer, layerIndex) => {
            if (!layer.visible) return;

            svgContent += `        <g id="layer-${layerIndex}" opacity="${layer.opacity || 1}">\n`;

            layer.paths.forEach((path, pathIndex) => {
                const pathData = generateSVGPath(path);
                const stroke = path.stroke || {};

                svgContent += `            <path id="path-${layerIndex}-${pathIndex}" d="${pathData}" `;
                svgContent += `stroke="${stroke.color || '#ffffff'}" `;
                svgContent += `stroke-width="${stroke.width || 4}" `;
                svgContent += `stroke-opacity="${stroke.opacity || 1}" `;
                svgContent += `fill="none" `;
                svgContent += `stroke-linecap="round" `;
                svgContent += `stroke-linejoin="round"/>\n`;
            });

            svgContent += `        </g>\n`;
        });
    }

    svgContent += `    </g>
</svg>`;

    return svgContent;
}

/**
 * Generate SVG path data from points
 */
function generateSVGPath(path) {
    if (!path.points || path.points.length === 0) return '';

    let pathData = `M ${path.points[0].x} ${path.points[0].y}`;

    for (let i = 1; i < path.points.length; i++) {
        pathData += ` L ${path.points[i].x} ${path.points[i].y}`;
    }

    return pathData;
}

/**
 * Export animation as GIF
 * Note: This requires the gif.js library
 */
export async function exportAsGIF(project, settings = {}) {
    // Check if GIF.js is available
    if (typeof GIF === 'undefined') {
        alert('GIF export requires the gif.js library. This feature is experimental and may not work in all browsers.');
        console.error('GIF.js library not loaded');
        return;
    }

    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;
    const fps = settings.gifFps || project.fps || 12;

    const gif = new GIF({
        workers: 2,
        quality: settings.gifQuality === 'high' ? 10 : 20,
        width,
        height,
        workerScript: '/gif.worker.js' // You'll need to add this
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Add each frame
    project.frames.forEach(frame => {
        renderFrameToCanvas(ctx, frame, width, height, settings.backgroundColor);
        gif.addFrame(ctx, { copy: true, delay: 1000 / fps });
    });

    gif.on('finished', (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${sanitizeFilename(project.name)}.gif`;
        link.click();
        URL.revokeObjectURL(url);
    });

    gif.render();
}

/**
 * Export animation as MP4 using MediaRecorder API
 */
export async function exportAsMP4(project, settings = {}) {
    return exportAsVideo(project, 'video/mp4', settings);
}

/**
 * Export animation as WebM using MediaRecorder API
 */
export async function exportAsWebM(project, settings = {}) {
    return exportAsVideo(project, 'video/webm', settings);
}

/**
 * Generic video export function with improved timing and error handling
 */
async function exportAsVideo(project, mimeType, settings = {}) {
    return new Promise((resolve, reject) => {
        try {
            const width = settings.width || project.width || 1920;
            const height = settings.height || project.height || 1080;
            const fps = settings.videoFps || project.fps || 12;

            // Try different codec variations
            const codecVariations = [
                mimeType,
                `${mimeType};codecs=vp9`,
                `${mimeType};codecs=vp8`,
                `${mimeType};codecs=h264`,
                `${mimeType};codecs=avc1`
            ];

            let supportedMimeType = null;
            for (const variant of codecVariations) {
                if (MediaRecorder.isTypeSupported(variant)) {
                    supportedMimeType = variant;
                    console.log('Using codec:', variant);
                    break;
                }
            }

            if (!supportedMimeType) {
                reject(new Error(`Browser does not support ${mimeType}.\nTry WebM format or use Chrome.`));
                return;
            }

            // Show progress message
            const progressDiv = document.createElement('div');
            progressDiv.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.9);
                color: white;
                padding: 24px 32px;
                border-radius: 12px;
                z-index: 10000;
                font-family: sans-serif;
                text-align: center;
            `;
            progressDiv.innerHTML = `
                <div style="font-size: 18px; margin-bottom: 12px;">🎬 Creating Video...</div>
                <div style="font-size: 14px; color: #aaa;">Please wait, this may take a moment</div>
                <div id="video-progress" style="margin-top: 12px; font-size: 12px; color: #5078ff;">Preparing...</div>
            `;
            document.body.appendChild(progressDiv);

            const updateProgress = (message) => {
                const progressEl = document.getElementById('video-progress');
                if (progressEl) progressEl.textContent = message;
            };

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { alpha: false });

            // Capture stream from canvas
            const stream = canvas.captureStream(fps);

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: supportedMimeType,
                videoBitsPerSecond: settings.videoQuality === 'high' ? 8000000 : 4000000
            });

            const chunks = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                    updateProgress(`Recording... ${Math.round(chunks.length / 10)}%`);
                }
            };

            mediaRecorder.onstop = () => {
                updateProgress('Finalizing video...');

                setTimeout(() => {
                    const blob = new Blob(chunks, { type: supportedMimeType });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    const extension = mimeType.split('/')[1].split(';')[0];
                    link.download = `${sanitizeFilename(project.name)}.${extension}`;
                    link.click();
                    URL.revokeObjectURL(url);

                    document.body.removeChild(progressDiv);

                    // Resolve instead of alert
                    resolve({ success: true, file: link.download });
                }, 500);
            };

            mediaRecorder.onerror = (e) => {
                console.error('MediaRecorder error:', e);
                if (document.body.contains(progressDiv)) document.body.removeChild(progressDiv);
                reject(new Error('Video export failed.'));
            };

            // Start recording
            updateProgress('Starting recording...');
            mediaRecorder.start(100); // Collect data every 100ms

            // Render frames with proper timing
            const frameDuration = 1000 / fps;
            const totalFrames = project.frames.length; // Run once
            let currentFrameIndex = 0;

            const renderFrame = () => {
                const frameNum = currentFrameIndex % project.frames.length;
                updateProgress(`Rendering frame ${currentFrameIndex + 1}/${totalFrames}...`);

                renderFrameToCanvas(ctx, project.frames[frameNum], width, height, settings.backgroundColor || '#ffffff', project.width || 1920, project.height || 1080);
                currentFrameIndex++;

                if (currentFrameIndex < totalFrames) {
                    setTimeout(renderFrame, frameDuration);
                } else {
                    // Wait a bit before stopping to ensure last frame is captured
                    updateProgress('Finishing recording...');
                    setTimeout(() => {
                        mediaRecorder.stop();
                    }, frameDuration * 2);
                }
            };

            // Start rendering after a short delay
            setTimeout(renderFrame, 100);

        } catch (error) {
            console.error('Video export error:', error);
            reject(error);
        }
    });
}

/**
 * Export animation as GSAP Scroll-Triggered Website
 */
export async function exportAsGSAPWebsite(project, settings = {}) {
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;
    const projectName = project.name || 'My Animation';
    const sanitizedName = sanitizeFilename(projectName);

    // Prepare project data for embedding
    const projectData = JSON.stringify({
        frames: project.frames,
        width,
        height,
        fps: project.fps || 12,
        triggers: settings.triggers || [
            { frame: 5, message: "Welcome to the experience!" },
            { frame: 15, message: "Phase 2 Unlocked" }
        ]
    });

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>\${projectName} - Interactive SVG Animation</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js"></script>
    <style>
        :root {
            --bg-color: #ffffff;
            --accent-color: #5078ff;
            --text-color: #000000;
        }

        body, html {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            background-color: var(--bg-color);
            color: var(--text-color);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        #page-wrapper {
            position: relative;
            width: 100%;
            height: calc(100vh + \${project.frames.length * 100}px);
        }

        #sticky-viewport {
            position: sticky;
            top: 0;
            left: 0;
            width: 100%;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            z-index: 1;
        }

        svg {
            width: 100%;
            height: 100%;
            display: block;
            pointer-events: none; /* Let clicks pass through to paths */
        }

        .anim-path {
            vector-effect: non-scaling-stroke;
            transition: opacity 0.2s ease;
            pointer-events: auto; /* Re-enable for paths */
        }

        .anim-path[data-clickable="true"] {
            cursor: pointer;
        }

        .anim-path[data-clickable="true"]:hover {
            filter: brightness(1.2) drop-shadow(0 0 8px var(--accent-color));
        }

        .scroll-indicator {
            position: fixed;
            bottom: 40px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            opacity: 0.4;
            z-index: 10;
            color: #000;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            pointer-events: none;
        }

        .mouse {
            width: 20px;
            height: 32px;
            border: 2px solid black;
            border-radius: 10px;
            position: relative;
        }

        .wheel {
            width: 2px;
            height: 6px;
            background: black;
            border-radius: 1px;
            position: absolute;
            top: 4px;
            left: 50%;
            transform: translateX(-50%);
            animation: scroll-anim 1.5s infinite;
        }

        @keyframes scroll-anim {
            0% { transform: translate(-50%, 0); opacity: 1; }
            100% { transform: translate(-50%, 10px); opacity: 0; }
        }

        .progress-bar {
            position: fixed;
            top: 0;
            left: 0;
            height: 3px;
            background: var(--accent-color);
            z-index: 100;
            width: 0%;
        }

        #event-overlay {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            padding: 20px 40px;
            background: rgba(255, 255, 255, 0.95);
            border: 2px solid var(--accent-color);
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            font-weight: 600;
            display: none;
            z-index: 1000;
            pointer-events: none;
        }
    </style>
</head>
<body>
    <div class="progress-bar" id="progress"></div>
    <div id="event-overlay"></div>
    
    <div id="page-wrapper">
        <div id="sticky-viewport">
            <div id="animation-container">
                <svg id="svg-root" viewBox="0 0 \${width} \${height}" preserveAspectRatio="xMidYMid meet">
                    <g id="viewport-group"></g>
                </svg>
            </div>
        </div>
    </div>

    <div class="scroll-indicator">
        <div class="mouse"><div class="wheel"></div></div>
        <span>Scroll to Explore</span>
    </div>

    <script>
        const projectData = \${projectData};
        const svgRoot = document.getElementById('svg-root');
        const viewportGroup = document.getElementById('viewport-group');
        const progressBar = document.getElementById('progress');
        const eventOverlay = document.getElementById('event-overlay');
        
        const pathElements = new Map();
        const layerGroups = new Map();
        const frameTriggers = new Set();

        function setupDOM() {
            const uniqueLayers = new Set();
            projectData.frames.forEach(f => f.layers.forEach(l => uniqueLayers.add(l.id)));

            uniqueLayers.forEach(id => {
                const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
                g.setAttribute("id", "layer-" + id);
                viewportGroup.appendChild(g);
                layerGroups.set(id, g);
            });

            projectData.frames.forEach(frame => {
                frame.layers.forEach(layer => {
                    const group = layerGroups.get(layer.id);
                    layer.paths.forEach(path => {
                        if (pathElements.has(path.id)) return;
                        const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
                        el.setAttribute("id", "path-" + path.id);
                        el.setAttribute("class", "anim-path");
                        const s = path.stroke || {};
                        el.setAttribute("stroke", s.color || "#000");
                        el.setAttribute("stroke-width", s.width || 4);
                        el.setAttribute("fill", s.fill || "none");
                        el.setAttribute("stroke-linecap", "round");
                        el.setAttribute("stroke-linejoin", "round");
                        el.style.opacity = 0;

                        if (s.clickUrl || s.triggerName) {
                            el.setAttribute("data-clickable", "true");
                            el.onclick = () => {
                                if (s.clickUrl) window.open(s.clickUrl, '_blank');
                                if (s.triggerName) showNotification("Trigger: " + s.triggerName);
                            };
                        }
                        group.appendChild(el);
                        pathElements.set(path.id, el);
                    });
                });
            });
        }

        function showNotification(msg) {
            eventOverlay.textContent = msg;
            eventOverlay.style.display = 'block';
            gsap.fromTo(eventOverlay, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3 });
            setTimeout(() => {
                gsap.to(eventOverlay, { opacity: 0, scale: 0.8, duration: 0.3, onComplete: () => {
                    eventOverlay.style.display = 'none';
                }});
            }, 2000);
        }

        function getPathData(pts) {
            if (!pts || pts.length === 0) return "";
            let d = "M " + pts[0].x + "," + pts[0].y;
            for (let i = 1; i < pts.length; i++) {
                d += pts[i].isGap ? " M " + pts[i].x + "," + pts[i].y : " L " + pts[i].x + "," + pts[i].y;
            }
            return d;
        }

        function lerp(a, b, t) { return a + (b - a) * t; }

        function renderFrame(fIdx, t = 0) {
            const idxA = Math.max(0, Math.min(Math.floor(fIdx), projectData.frames.length - 1));
            const idxB = Math.min(idxA + 1, projectData.frames.length - 1);
            const frameA = projectData.frames[idxA];
            const frameB = projectData.frames[idxB];
            
            if (frameA.camera) {
                const z = lerp(frameA.camera.zoom || 1, (frameB.camera?.zoom || frameA.camera.zoom), t);
                const cx = lerp(frameA.camera.centerX || 0, (frameB.camera?.centerX || frameA.camera.centerX), t);
                const cy = lerp(frameA.camera.centerY || 0, (frameB.camera?.centerY || frameA.camera.centerY), t);
                const tx = projectData.width / 2 - cx * z;
                const ty = projectData.height / 2 - cy * z;
                viewportGroup.setAttribute("transform", "translate(" + tx + "," + ty + ") scale(" + z + ")");
            }

            const activeIds = new Set();
            frameA.layers.forEach((lA, lIdx) => {
                const lB = frameB.layers[lIdx] || lA;
                const group = layerGroups.get(lA.id);
                group.style.opacity = lerp(lA.opacity || 1, lB.opacity || 1, t);

                lA.paths.forEach(pA => {
                    const el = pathElements.get(pA.id);
                    if (!el) return;
                    activeIds.add(pA.id);
                    const pB = lB.paths.find(p => p.id === pA.id) || pA;
                    let pts = pA.points;
                    if (pA.points.length === pB.points.length && t > 0) {
                        pts = pA.points.map((p, i) => ({
                            x: lerp(p.x, pB.points[i].x, t),
                            y: lerp(p.y, pB.points[i].y, t),
                            isGap: p.isGap
                        }));
                    }
                    el.setAttribute("d", getPathData(pts));
                    const sA = pA.stroke || {}, sB = pB.stroke || {};
                    el.setAttribute("stroke", sA.color);
                    el.setAttribute("stroke-width", lerp(sA.width, sB.width, t));
                    el.style.opacity = 1;
                    if (sA.glow > 0) {
                        const b = lerp(sA.glow, sB.glow || 0, t) * 10;
                        el.style.filter = "drop-shadow(0 0 " + b + "px " + sA.color + ")";
                    } else el.style.filter = "none";
                });
            });

            pathElements.forEach((el, id) => { if (!activeIds.has(id)) el.style.opacity = 0; });
            
            // Triggers
            projectData.triggers.forEach(trig => {
                if (idxA === trig.frame && !frameTriggers.has(trig.frame)) {
                    showNotification(trig.message);
                    frameTriggers.add(trig.frame);
                }
            });
        }

        gsap.registerPlugin(ScrollTrigger);
        setupDOM();
        const state = { frame: 0 };
        gsap.to(state, {
            frame: projectData.frames.length - 1,
            ease: "none",
            scrollTrigger: {
                trigger: "#page-wrapper",
                start: "top top",
                end: "bottom bottom",
                scrub: 0.1,
                onUpdate: (self) => {
                    renderFrame(state.frame, state.frame % 1);
                    progressBar.style.width = (self.progress * 100) + "%";
                    if (self.progress < 0.01) frameTriggers.clear();
                }
            }
        });

        renderFrame(0, 0);
        window.addEventListener('resize', () => renderFrame(state.frame, state.frame % 1));
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizedName}_scroll.html`;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Export as Standalone Runtime Scene (Interactive Playback)
 */
export async function exportAsRuntimeScene(project, settings = {}) {
    const width = settings.width || project.width || 1920;
    const height = settings.height || project.height || 1080;
    const projectName = project.name || 'NodeFragger Scene';
    const sanitizedName = sanitizeFilename(projectName);

    // Prepare project data
    const projectData = JSON.stringify({
        name: projectName,
        width,
        height,
        fps: project.fps || 12,
        frames: project.frames,
        backgroundColor: settings.backgroundColor || '#ffffff'
    });

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>\${projectName} - NodeFragger Runtime</title>
    <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #111; display: flex; align-items: center; justify-content: center; font-family: sans-serif; }
        #runtime-container { position: relative; width: 100%; height: 100%; max-width: \${width}px; max-height: \${height}px; background: \${settings.backgroundColor || '#fff'}; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
        svg { width: 100%; height: 100%; display: block; }
        .controls { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; background: rgba(0,0,0,0.6); padding: 10px 20px; border-radius: 30px; backdrop-filter: blur(10px); z-index: 100; transition: opacity 0.3s; }
        .controls:hover { opacity: 1; }
        .controls button { background: none; border: none; color: white; cursor: pointer; font-size: 14px; font-weight: 600; padding: 5px 10px; outline: none; }
        .controls button:hover { color: #5078ff; }
        .status { position: absolute; top: 20px; right: 20px; color: rgba(255,255,255,0.5); font-size: 10px; text-transform: uppercase; letter-spacing: 2px; }
    </style>
</head>
<body>
    <div class="status">NodeFragger Runtime</div>
    <div id="runtime-container">
        <svg id="svg-root" viewBox="0 0 \${width} \${height}" preserveAspectRatio="xMidYMid meet">
            <g id="viewport-group"></g>
        </svg>
        <div class="controls">
            <button id="btn-play">PLAY</button>
            <button id="btn-pause">PAUSE</button>
            <button id="btn-reset">RESET</button>
        </div>
    </div>

    <script>
        const project = \${projectData};
        
        // --- Runtime Engine ---
        class NodeFraggerRuntime {
            constructor(data) {
                this.data = data;
                this.container = document.getElementById('viewport-group');
                this.pathMap = new Map();
                this.currentFrameIdx = 0;
                this.playbackT = 0;
                this.isPlaying = false;
                this.lastTime = 0;
                
                this.init();
            }

            init() {
                // Create unique path elements
                const uniqueIds = new Set();
                this.data.frames.forEach(f => f.layers.forEach(l => l.paths.forEach(p => uniqueIds.add(p.id))));
                
                uniqueIds.forEach(id => {
                    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
                    el.style.display = 'none';
                    el.setAttribute('stroke-linecap', 'round');
                    el.setAttribute('stroke-linejoin', 'round');
                    this.container.appendChild(el);
                    this.pathMap.set(id, el);
                });

                this.render(0, 0);
                this.startLoop();
            }

            startLoop() {
                const step = (time) => {
                    if (this.isPlaying) {
                        const delta = time - this.lastTime;
                        const frameDuration = 1000 / this.data.fps;
                        const progress = delta / frameDuration;
                        
                        this.playbackT += progress;
                        if (this.playbackT >= 1) {
                            this.currentFrameIdx = (this.currentFrameIdx + Math.floor(this.playbackT)) % this.data.frames.length;
                            this.playbackT %= 1;
                        }
                        this.render(this.currentFrameIdx, this.playbackT);
                    }
                    this.lastTime = time;
                    requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            }

            render(fIdx, t) {
                const idxA = fIdx;
                const idxB = (fIdx + 1) % this.data.frames.length;
                const frameA = this.data.frames[idxA];
                const frameB = this.data.frames[idxB];

                // Camera
                if (frameA.camera) {
                    const z = this.lerp(frameA.camera.zoom || 1, (frameB.camera?.zoom || frameA.camera.zoom), t);
                    const cx = this.lerp(frameA.camera.centerX || 0, (frameB.camera?.centerX || frameA.camera.centerX), t);
                    const cy = this.lerp(frameA.camera.centerY || 0, (frameB.camera?.centerY || frameA.camera.centerY), t);
                    const tx = this.data.width/2 - cx * z;
                    const ty = this.data.height/2 - cy * z;
                    this.container.setAttribute("transform", \`translate(\${tx}, \${ty}) scale(\${z})\`);
                }

                const visibleInThisFrame = new Set();

                frameA.layers.forEach((lA, lIdx) => {
                    const lB = frameB.layers[lIdx] || lA;
                    const opacity = this.lerp(lA.opacity || 1, lB.opacity || 1, t);
                    
                    lA.paths.forEach(pA => {
                        const el = this.pathMap.get(pA.id);
                        if (!el) return;
                        visibleInThisFrame.add(pA.id);
                        
                        const pB = lB.paths.find(p => p.id === pA.id) || pA;
                        let pts = pA.points;
                        
                        if (pA.points.length === pB.points.length) {
                             pts = pA.points.map((p, i) => ({
                                x: this.lerp(p.x, pB.points[i].x, t),
                                y: this.lerp(p.y, pB.points[i].y, t),
                                isGap: p.isGap
                            }));
                        }

                        // Apply Recording Tracks
                        if (frameA.animationTracks && frameA.animationTracks[pA.id]) {
                            const track = frameA.animationTracks[pA.id];
                            const transform = this.sampleTrack(track, t);
                            const centroid = this.getCentroid(pts);
                            pts = this.applyTransform(pts, transform, centroid);
                        }

                        el.style.display = 'block';
                        el.style.opacity = opacity;
                        el.setAttribute('d', this.getPathData(pts));
                        const s = pA.stroke || {};
                        el.setAttribute('stroke', s.color || '#000');
                        el.setAttribute('stroke-width', s.width || 2);
                        el.setAttribute('fill', 'none');
                    });
                });

                this.pathMap.forEach((el, id) => {
                    if (!visibleInThisFrame.has(id)) el.style.display = 'none';
                });
            }

            lerp(a, b, t) { return a + (b - a) * t; }

            getPathData(pts) {
                if (!pts.length) return "";
                let d = \`M \${pts[0].x} \${pts[0].y}\`;
                for (let i = 1; i < pts.length; i++) {
                    d += pts[i].isGap ? \` M \${pts[i].x} \${pts[i].y}\` : \` L \${pts[i].x} \${pts[i].y}\`;
                }
                return d;
            }

            sampleTrack(track, t) {
                const result = { x: 0, y: 0, scale: 1, rotation: 0 };
                Object.keys(result).forEach(key => {
                    const samples = track[key];
                    if (!samples || !samples.length) return;
                    const maxT = samples[samples.length - 1].t;
                    const targetT = t * maxT;
                    let i = 0;
                    while (i < samples.length - 1 && samples[i + 1].t < targetT) i++;
                    const s1 = samples[i], s2 = samples[i + 1] || s1;
                    const factor = (s2.t === s1.t) ? 0 : (targetT - s1.t) / (s2.t - s1.t);
                    result[key] = s1[key] + (s2[key] - s1[key]) * factor;
                });
                return result;
            }

            getCentroid(pts) {
                let x = 0, y = 0;
                pts.forEach(p => { x += p.x; y += p.y; });
                return { x: x / pts.length, y: y / pts.length };
            }

            applyTransform(pts, transform, pivot) {
                const { x: tx, y: ty, scale, rotation } = transform;
                const cos = Math.cos(rotation), sin = Math.sin(rotation);
                return pts.map(p => {
                    let px = (p.x - pivot.x) * scale, py = (p.y - pivot.y) * scale;
                    return { ...p, x: (px * cos - py * sin) + pivot.x + tx, y: (px * sin + py * cos) + pivot.y + ty };
                });
            }
        }

        const runtime = new NodeFraggerRuntime(project);
        
        document.getElementById('btn-play').onclick = () => runtime.isPlaying = true;
        document.getElementById('btn-pause').onclick = () => runtime.isPlaying = false;
        document.getElementById('btn-reset').onclick = () => {
            runtime.currentFrameIdx = 0;
            runtime.playbackT = 0;
            runtime.render(0, 0);
        };
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizedName}_runtime.html`;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Sanitize filename
 */
function sanitizeFilename(name) {
    return name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}

/**
 * Export project metadata
 */
export function exportProjectMetadata(project) {
    const metadata = {
        name: project.name,
        id: project.id,
        createdAt: project.createdAt,
        modifiedAt: project.modifiedAt,
        fps: project.fps,
        width: project.width,
        height: project.height,
        frameCount: project.frames.length,
        totalLayers: project.frames.reduce((sum, frame) => sum + frame.layers.length, 0),
        totalPaths: project.frames.reduce((sum, frame) =>
            sum + frame.layers.reduce((layerSum, layer) => layerSum + layer.paths.length, 0), 0
        )
    };

    const dataStr = JSON.stringify(metadata, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFilename(project.name)}_metadata.json`;
    link.click();

    URL.revokeObjectURL(url);
}
