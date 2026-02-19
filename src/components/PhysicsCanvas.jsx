import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import * as PIXI from 'pixi.js';
import { createPhysicsEngine, initializePhysicsWorld } from '../utils/physicsUtils';
import { drawStroke, getStrokeBounds } from '../utils/canvas';

const PhysicsCanvas = ({
    currentFrame,
    width,
    height,
    viewTransform,
    selectedPathIds, // Set of IDs
    onStop,
    canvasColor,
    showGrid,
    showMotionTrails
}) => {
    const containerRef = useRef(null);
    const engineRef = useRef(null);
    const appRef = useRef(null);
    const bodyMapRef = useRef(null);

    // Track view transform to update Pixi container
    useEffect(() => {
        if (!appRef.current) return;
        // Search for the world container. We added it to stage.
        // It should be the first child if we cleaned up.
        const stage = appRef.current.stage.children[0];
        if (stage) {
            stage.position.set(viewTransform.x, viewTransform.y);
            stage.scale.set(viewTransform.zoom);
        }

        // Update Mouse Constraint offset if changed
        if (engineRef.current) {
            const mouse = engineRef.current.world.constraints.find(c => c.label === "Mouse Constraint")?.mouse;
            if (mouse) {
                Matter.Mouse.setScale(mouse, { x: 1 / viewTransform.zoom, y: 1 / viewTransform.zoom });
                Matter.Mouse.setOffset(mouse, {
                    x: -viewTransform.x / viewTransform.zoom,
                    y: -viewTransform.y / viewTransform.zoom
                });
            }
        }

    }, [viewTransform]);

    // Handle Resize
    useEffect(() => {
        if (!appRef.current || !containerRef.current) return;
        appRef.current.renderer.resize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    }, [width, height]);

    // Track showMotionTrails in ref for loop access
    const showTrailsRef = useRef(showMotionTrails);
    useEffect(() => {
        showTrailsRef.current = showMotionTrails;
    }, [showMotionTrails]);

    useEffect(() => {
        if (!containerRef.current || !currentFrame) return;

        // 1. Setup Pixi Application
        const app = new PIXI.Application();

        // Init async to allow awaiting
        const initApp = async () => {
            await app.init({
                resizeTo: containerRef.current,
                backgroundColor: canvasColor || '#ffffff',
                antialias: true,
                preference: 'webgl',
                backgroundAlpha: 1
            });

            if (!containerRef.current) {
                app.destroy();
                return;
            }
            containerRef.current.appendChild(app.canvas);
            appRef.current = app;

            // Container for World
            const worldContainer = new PIXI.Container();
            worldContainer.position.set(viewTransform.x, viewTransform.y);
            worldContainer.scale.set(viewTransform.zoom);
            app.stage.addChild(worldContainer);

            // Trail Graphics (Behind objects)
            const trailGraphics = new PIXI.Graphics();
            worldContainer.addChild(trailGraphics);

            // Container for Objects (Above trails)
            const objectContainer = new PIXI.Container();
            worldContainer.addChild(objectContainer);

            // 2. Setup Matter Engine
            const engine = createPhysicsEngine(1);
            engineRef.current = engine;

            // 3. Initialize World & Bodies
            const bodyMap = initializePhysicsWorld(engine, currentFrame, selectedPathIds);
            bodyMapRef.current = bodyMap;

            // History for trails: bodyId -> Array<{x, y}>
            const trailHistory = new Map();

            // 4. Generate Visuals
            const createTextureFromPath = (path) => {
                const bounds = getStrokeBounds(path);
                const buffer = (path.stroke?.width || 5) * 2 + (path.stroke?.glow ? 20 : 0);
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.ceil(bounds.width + buffer));
                canvas.height = Math.max(1, Math.ceil(bounds.height + buffer));
                const ctx = canvas.getContext('2d');
                const offsetX = -bounds.x + buffer / 2;
                const offsetY = -bounds.y + buffer / 2;
                ctx.translate(offsetX, offsetY);
                drawStroke(ctx, path.points, { ...path.stroke, tool: path.tool });
                return {
                    texture: PIXI.Texture.from(canvas),
                    originX: bounds.x - buffer / 2,
                    originY: bounds.y - buffer / 2
                };
            };

            currentFrame.layers.forEach(layer => {
                if (!layer.visible) return;
                layer.paths.forEach(path => {
                    const isDynamic = selectedPathIds.has(path.id);
                    if (isDynamic) {
                        let associatedBodyId = null;
                        for (const [bId, data] of bodyMap.entries()) {
                            if (data.path.id === path.id) {
                                associatedBodyId = bId;
                                break;
                            }
                        }
                        if (associatedBodyId) {
                            const { texture, originX, originY } = createTextureFromPath(path);
                            const sprite = new PIXI.Sprite(texture);
                            const data = bodyMap.get(associatedBodyId);
                            const worldCentroidX = data.initialBodyPos.x;
                            const worldCentroidY = data.initialBodyPos.y;
                            sprite.pivot.set(worldCentroidX - originX, worldCentroidY - originY);
                            sprite.position.set(worldCentroidX, worldCentroidY);
                            sprite.rotation = data.initialBodyAngle;
                            data.sprite = sprite;
                            objectContainer.addChild(sprite);

                            // Init Trail History
                            trailHistory.set(associatedBodyId, []);
                        }
                    } else {
                        const { texture, originX, originY } = createTextureFromPath(path);
                        const sprite = new PIXI.Sprite(texture);
                        sprite.position.set(originX, originY);
                        objectContainer.addChild(sprite);
                    }
                });
            });

            // 5. Setup Mouse Constraint
            const mouse = Matter.Mouse.create(containerRef.current);
            const mouseConstraint = Matter.MouseConstraint.create(engine, {
                mouse: mouse,
                constraint: { stiffness: 0.2, render: { visible: false } }
            });
            Matter.World.add(engine.world, mouseConstraint);
            Matter.Mouse.setScale(mouse, { x: 1 / viewTransform.zoom, y: 1 / viewTransform.zoom });
            Matter.Mouse.setOffset(mouse, { x: -viewTransform.x / viewTransform.zoom, y: -viewTransform.y / viewTransform.zoom });
            mouse.pixelRatio = window.devicePixelRatio || 1;

            // 6. Ticker
            app.ticker.add(() => {
                if (!engineRef.current) return;
                Matter.Engine.update(engineRef.current, app.ticker.deltaMS);

                const activeTrails = showTrailsRef.current;

                trailGraphics.clear();

                bodyMapRef.current.forEach((data, bodyId) => {
                    const body = Matter.Composite.get(engineRef.current.world, bodyId, 'body');
                    if (body && data.sprite) {
                        data.sprite.position.set(body.position.x, body.position.y);
                        data.sprite.rotation = body.angle;

                        const showForThis = activeTrails || data.path?.showTrail;

                        // Trail Logic
                        if (showForThis && trailHistory.has(bodyId)) {
                            const history = trailHistory.get(bodyId);
                            // Add current pos
                            history.push({ x: body.position.x, y: body.position.y });
                            if (history.length > 30) history.shift(); // Max 30 frames trail

                            // Draw
                            if (history.length > 1) {
                                trailGraphics.moveTo(history[0].x, history[0].y);
                                for (let i = 1; i < history.length; i++) {
                                    const point = history[i];
                                    const alpha = i / history.length; // Fade in
                                    trailGraphics.lineStyle(2, 0x333333, alpha * 0.6); // Dark Gray trail
                                    trailGraphics.lineTo(point.x, point.y);
                                }
                            }
                        } else if (!showForThis && trailHistory.has(bodyId) && trailHistory.get(bodyId).length > 0) {
                            trailHistory.set(bodyId, []); // Clear history if off
                        }
                    }
                });
            });
        };

        initApp();

        // Cleanup
        return () => {
            if (appRef.current) {
                appRef.current.destroy(true, { children: true, texture: true, baseTexture: true });
                appRef.current = null;
            }
            if (engineRef.current) {
                Matter.World.clear(engineRef.current.world);
                Matter.Engine.clear(engineRef.current);
                engineRef.current = null;
            }
        };
    }, []); // Run once on mount

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'auto' }}>
            <div
                ref={containerRef}
                style={{ width: '100%', height: '100%', touchAction: 'none' }}
            />

            {/* Overlay UI */}
            <div style={{
                position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
                display: 'flex', gap: '15px', alignItems: 'center'
            }}>
                <div style={{
                    background: 'rgba(0,0,0,0.8)', padding: '10px 20px', borderRadius: '30px',
                    color: 'white', display: 'flex', gap: '15px', alignItems: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                    <span style={{ fontWeight: 600, color: '#4ade80', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        ⚡ GPU Active
                    </span>
                    <button
                        onClick={onStop}
                        style={{
                            background: '#f87171', border: 'none', borderRadius: '20px',
                            padding: '6px 12px', color: 'white', fontWeight: 'bold', cursor: 'pointer'
                        }}
                    >
                        Stop
                    </button>
                </div>
            </div>

            <div style={{
                position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(255,255,255,0.9)', padding: '8px 16px', borderRadius: '8px',
                color: '#333', fontSize: '14px', pointerEvents: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
                Drag objects to interact!
            </div>
        </div>
    );
};

export default PhysicsCanvas;
