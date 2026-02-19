import React, { useState, useMemo } from 'react';
import '../styles/object-properties.css';
import { blendHexColors } from '../utils/canvas';
import {
    Move, Trash2, RotateCw, Merge, Copy, Clipboard, Repeat,
    Layers, ArrowRightFromLine, Scissors, Route, Weight, Scale,
    ChevronDown, ChevronRight, Settings as SettingsIcon, MousePointer2,
    ArrowUpToLine, ArrowDownToLine, ArrowUp, ArrowDown, Layout,
    Sun, Sparkles, Palette, Play, Type, AlignLeft, AlignCenter, AlignRight,
    List, Eye, EyeOff, Layers2, MoreHorizontal
} from 'lucide-react';

export default function ObjectSettings({
    selectedPaths,
    onUpdatePath,
    onUpdatePaths,
    onCommitHistory,
    onDeletePaths,
    onDuplicate,
    onJoin,
    onSeparate,
    onFollowPath,
    onObjectReorder,
    currentLayerIndex,
    canvasColor,
    onUpdateCanvasColor,
    onUpdateProject,
    projectWidth,
    projectHeight,
    brushSettings,
    onBrushSettingsChange,
    // Layer props
    layers,
    onLayerSelect,
    onLayerToggleVisibility,
    onLayerToggleLock,
    onLayerDuplicate,
    onLayerDelete,
    onLayerAdd,
    onLayerReorder,
    onLayerMergeDown,
    onLayerMergeSelected,
    onAssignPath,
    onAnimateAssigned,
    onPickOrigin,
    onResetPivot,
    // Objects list props
    currentFrame,
    selectedPathId,
    selectedPathIds,
    onObjectSelect,
    onObjectsSelect,
    onRemovePath,
    onToolChange
}) {
    const hasSelection = selectedPaths && selectedPaths.length > 0;
    const firstPath = hasSelection ? selectedPaths[0] : null;

    // Paths have stroke.width, opacity, and glow
    const strokeWidth = firstPath?.stroke?.width || 1;
    const opacity = firstPath?.stroke?.opacity !== undefined ? firstPath.stroke.opacity : 1;
    const glow = firstPath?.stroke?.glow || 0;
    const color = firstPath?.stroke?.color || '#000000';

    const [expanded, setExpanded] = useState({
        layers: false,
        properties: false,
        text: false,
        arrange: false,
        actions: false,
        canvas: false,
        brush: false,
        miscellaneous: false,
        objectsList: true
    });

    const toggle = (key) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

    const updateStrokeWidth = (newWidth, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => {
            const strokeUpdates = { ...p.stroke, width: newWidth };
            if (p.tool === 'text') {
                strokeUpdates.fontSize = newWidth * 5;
            }
            return {
                id: p.id,
                path: { ...p, stroke: strokeUpdates }
            };
        });
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateOpacity = (newOpacity, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, opacity: newOpacity } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateGlow = (newGlow, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, glow: newGlow } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateColor = (newColor, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, color: newColor } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const handleMixColors = () => {
        if (!selectedPaths || selectedPaths.length < 2) return;
        const colors = selectedPaths.map(p => p.stroke?.color || '#ffffff');
        const blended = blendHexColors(colors);
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, color: blended } }
        }));
        onUpdatePaths(currentLayerIndex, updates);
        onCommitHistory();
    };

    // Text-specific properties
    const isTextSelected = hasSelection && selectedPaths.every(p => p.tool === 'text');
    const text = firstPath?.stroke?.text || '';
    const fontSize = firstPath?.stroke?.fontSize || 24;
    const fontFamily = firstPath?.stroke?.fontFamily || 'Inter, sans-serif';
    const textAlign = firstPath?.stroke?.textAlign || 'left';

    const updateText = (newText, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, text: newText } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateFontSize = (newSize, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, fontSize: newSize, width: newSize / 5 } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateFontFamily = (newFamily, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => ({
            id: p.id,
            path: { ...p, stroke: { ...p.stroke, fontFamily: newFamily } }
        }));
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    const updateTextAlign = (newAlign, skipHistory = false) => {
        if (!hasSelection) return;
        const updates = selectedPaths.map(p => {
            const oldAlign = p.stroke?.textAlign || 'left';
            const text = p.stroke?.text || '';
            const fontSize = p.stroke?.fontSize || 24;
            const charWidth = fontSize * 0.75;
            const textWidth = text.length * charWidth;

            // Calculate current visual center of text
            const oldX = p.points[0].x;
            let visualCenterX = oldX;

            if (oldAlign === 'center') {
                visualCenterX = oldX; // Already at center
            } else if (oldAlign === 'left') {
                visualCenterX = oldX + textWidth / 2; // Center is halfway to the right
            } else if (oldAlign === 'right') {
                visualCenterX = oldX - textWidth / 2; // Center is halfway to the left
            }

            // Calculate new anchor point for new alignment
            let newX = visualCenterX;

            if (newAlign === 'center') {
                newX = visualCenterX; // Anchor at center
            } else if (newAlign === 'left') {
                newX = visualCenterX - textWidth / 2; // Anchor at left edge
            } else if (newAlign === 'right') {
                newX = visualCenterX + textWidth / 2; // Anchor at right edge
            }

            // Update both alignment and anchor point
            return {
                id: p.id,
                path: {
                    ...p,
                    stroke: { ...p.stroke, textAlign: newAlign },
                    points: [{ ...p.points[0], x: newX }]
                }
            };
        });
        onUpdatePaths(currentLayerIndex, updates, skipHistory);
    };

    return (
        <div className="object-properties-panel animate-fade-in">
            <div className="panel-header" style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border-color)',
                background: 'transparent',
                fontWeight: 600,
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: 'var(--text-primary)'
            }}>
                <SettingsIcon size={18} className="text-indigo-400" /> {hasSelection ? 'Object Properties' : 'Quick Settings'}
            </div>

            <div className="panel-content" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>

                {!hasSelection ? (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Brush Settings */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('brush')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Palette size={14} /> Brush
                                </span>
                                {expanded.brush ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.brush && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Color */}
                                    <div>
                                        <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Color</div>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <input
                                                type="color"
                                                value={brushSettings.color}
                                                onChange={(e) => onBrushSettingsChange({ color: e.target.value })}
                                                style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    padding: '0',
                                                    border: 'none',
                                                    background: 'none',
                                                    cursor: 'pointer'
                                                }}
                                            />
                                            <input
                                                type="text"
                                                value={brushSettings.color}
                                                onChange={(e) => onBrushSettingsChange({ color: e.target.value })}
                                                style={{
                                                    flex: 1,
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid var(--border-color)',
                                                    borderRadius: '4px',
                                                    padding: '6px 8px',
                                                    color: 'white',
                                                    fontSize: '12px',
                                                    textTransform: 'uppercase'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Size */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                            <span>Size</span>
                                            <span>{brushSettings.size}px</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0.1"
                                            max="100"
                                            step="0.5"
                                            value={brushSettings.size}
                                            onChange={(e) => onBrushSettingsChange({ size: parseFloat(e.target.value) })}
                                            style={{ width: '100%', cursor: 'pointer' }}
                                        />
                                    </div>

                                    {/* Opacity */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                            <span>Opacity</span>
                                            <span>{Math.round(brushSettings.opacity * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={brushSettings.opacity}
                                            onChange={(e) => onBrushSettingsChange({ opacity: parseFloat(e.target.value) })}
                                            style={{ width: '100%', cursor: 'pointer' }}
                                        />
                                    </div>

                                    {/* Glow */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Sparkles size={10} /> Glow
                                            </span>
                                            <span>{Math.round((brushSettings.glow || 0) * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="2"
                                            step="0.01"
                                            value={brushSettings.glow || 0}
                                            onChange={(e) => onBrushSettingsChange({ glow: parseFloat(e.target.value) })}
                                            style={{ width: '100%', cursor: 'pointer' }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                ) : (
                    <>
                        {/* Properties Submenu */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('properties')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Weight size={14} /> Properties
                                </span>
                                {expanded.properties ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.properties && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {/* Color */}
                                    <div>
                                        <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Color</div>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <input
                                                type="color"
                                                value={color}
                                                onChange={(e) => updateColor(e.target.value, true)}
                                                onMouseUp={onCommitHistory}
                                                style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    padding: '0',
                                                    border: 'none',
                                                    background: 'none',
                                                    cursor: 'pointer'
                                                }}
                                            />
                                            <input
                                                type="text"
                                                value={color}
                                                onChange={(e) => updateColor(e.target.value, true)}
                                                onKeyUp={(e) => e.key === 'Enter' && onCommitHistory()}
                                                onBlur={onCommitHistory}
                                                style={{
                                                    flex: 1,
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid var(--border-color)',
                                                    borderRadius: '4px',
                                                    padding: '6px 8px',
                                                    color: 'white',
                                                    fontSize: '12px',
                                                    textTransform: 'uppercase'
                                                }}
                                            />
                                        </div>
                                        {selectedPaths.length > 1 && (
                                            <button
                                                className="btn btn-secondary"
                                                onClick={handleMixColors}
                                                style={{
                                                    marginTop: '8px',
                                                    width: '100%',
                                                    fontSize: '11px',
                                                    gap: '6px',
                                                    background: 'rgba(80,120,255,0.1)',
                                                    color: '#5078ff',
                                                    border: '1px solid rgba(80,120,255,0.2)'
                                                }}
                                            >
                                                <Palette size={14} /> Mix Colors of Selected
                                            </button>
                                        )}
                                    </div>

                                    {/* Size / Stroke Width - Hide for text objects */}
                                    {!isTextSelected && (
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                                <span>Size / Width</span>
                                                <span>{strokeWidth}px</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0.1"
                                                max="100"
                                                step="0.5"
                                                value={strokeWidth}
                                                onChange={(e) => updateStrokeWidth(parseFloat(e.target.value), true)}
                                                onMouseUp={onCommitHistory}
                                                onKeyUp={onCommitHistory}
                                                style={{ width: '100%', cursor: 'pointer' }}
                                            />
                                        </div>
                                    )}

                                    {/* Opacity */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                            <span>Opacity</span>
                                            <span>{Math.round(opacity * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={opacity}
                                            onChange={(e) => updateOpacity(parseFloat(e.target.value), true)}
                                            onMouseUp={onCommitHistory}
                                            onKeyUp={onCommitHistory}
                                            style={{ width: '100%', cursor: 'pointer' }}
                                        />
                                    </div>

                                    {/* Neon Glow */}
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Sparkles size={10} /> Neon Glow
                                            </span>
                                            <span>{Math.round(glow * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="2"
                                            step="0.01"
                                            value={glow}
                                            onChange={(e) => updateGlow(parseFloat(e.target.value), true)}
                                            onMouseUp={onCommitHistory}
                                            onKeyUp={onCommitHistory}
                                            style={{ width: '100%', cursor: 'pointer' }}
                                        />
                                    </div>

                                    {/* Segment Colors (Individual Objects after Joining) */}
                                    {selectedPaths.length === 1 && firstPath.points.some(p => p.isGap) && (
                                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                                            <div style={{ fontSize: '11px', marginBottom: '10px', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>
                                                Individual Segment Colors
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                {(() => {
                                                    const segments = [];
                                                    let current = [];
                                                    firstPath.points.forEach((p, i) => {
                                                        if (p.isGap && current.length > 0) {
                                                            segments.push({ points: current, startIndex: i - current.length });
                                                            current = [];
                                                        }
                                                        current.push(p);
                                                    });
                                                    if (current.length > 0) segments.push({ points: current, startIndex: firstPath.points.length - current.length });

                                                    return segments.map((seg, idx) => {
                                                        const segColor = seg.points[0].color || firstPath.stroke?.color || '#ffffff';
                                                        const segFill = seg.points[0].fill || firstPath.stroke?.fill;

                                                        return (
                                                            <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                                    <span style={{ fontSize: '11px', color: '#aaa' }}>Segment {idx + 1}</span>
                                                                </div>
                                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                                    {/* Stroke Color */}
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ fontSize: '9px', color: '#888', marginBottom: '4px' }}>Stroke</div>
                                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                                            <input
                                                                                type="color"
                                                                                value={segColor}
                                                                                onChange={(e) => {
                                                                                    const newColor = e.target.value;
                                                                                    const newPoints = [...firstPath.points];
                                                                                    // Update color for all points in this segment
                                                                                    for (let i = 0; i < seg.points.length; i++) {
                                                                                        newPoints[seg.startIndex + i] = { ...newPoints[seg.startIndex + i], color: newColor };
                                                                                    }
                                                                                    onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, true);
                                                                                }}
                                                                                onBlur={() => onCommitHistory()}
                                                                                style={{ width: '24px', height: '20px', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                                                                            />
                                                                            <input
                                                                                type="text"
                                                                                value={segColor}
                                                                                onChange={(e) => {
                                                                                    const newColor = e.target.value;
                                                                                    if (/^#[0-9A-Fa-f]{6}$/.test(newColor)) {
                                                                                        const newPoints = [...firstPath.points];
                                                                                        for (let i = 0; i < seg.points.length; i++) {
                                                                                            newPoints[seg.startIndex + i] = { ...newPoints[seg.startIndex + i], color: newColor };
                                                                                        }
                                                                                        onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, true);
                                                                                    }
                                                                                }}
                                                                                style={{ flex: 1, fontSize: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', padding: '2px 4px' }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                    {/* Fill Color */}
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ fontSize: '9px', color: '#888', marginBottom: '4px' }}>Fill</div>
                                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                                            <input
                                                                                type="color"
                                                                                value={segFill || '#000000'}
                                                                                onChange={(e) => {
                                                                                    const newFill = e.target.value;
                                                                                    const newPoints = [...firstPath.points];
                                                                                    for (let i = 0; i < seg.points.length; i++) {
                                                                                        newPoints[seg.startIndex + i] = { ...newPoints[seg.startIndex + i], fill: newFill };
                                                                                    }
                                                                                    onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, true);
                                                                                }}
                                                                                onBlur={() => onCommitHistory()}
                                                                                style={{ width: '24px', height: '20px', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', opacity: segFill ? 1 : 0.3 }}
                                                                            />
                                                                            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                                                                                {segFill ? (
                                                                                    <div style={{ display: 'flex', gap: '2px' }}>
                                                                                        <input
                                                                                            type="text"
                                                                                            value={segFill}
                                                                                            onChange={(e) => {
                                                                                                const newFill = e.target.value;
                                                                                                if (/^#[0-9A-Fa-f]{6}$/.test(newFill)) {
                                                                                                    const newPoints = [...firstPath.points];
                                                                                                    for (let i = 0; i < seg.points.length; i++) {
                                                                                                        newPoints[seg.startIndex + i] = { ...newPoints[seg.startIndex + i], fill: newFill };
                                                                                                    }
                                                                                                    onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, true);
                                                                                                }
                                                                                            }}
                                                                                            style={{ flex: 1, fontSize: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', padding: '2px 4px' }}
                                                                                        />
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                const newPoints = [...firstPath.points];
                                                                                                for (let i = 0; i < seg.points.length; i++) {
                                                                                                    const p = { ...newPoints[seg.startIndex + i] };
                                                                                                    delete p.fill;
                                                                                                    newPoints[seg.startIndex + i] = p;
                                                                                                }
                                                                                                onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, false);
                                                                                                onCommitHistory();
                                                                                            }}
                                                                                            style={{ background: 'none', border: 'none', color: '#ff4444', fontSize: '14px', cursor: 'pointer', padding: '0 4px' }}
                                                                                        >×</button>
                                                                                    </div>
                                                                                ) : (
                                                                                    <button
                                                                                        onClick={() => {
                                                                                            const newFill = '#ffffff';
                                                                                            const newPoints = [...firstPath.points];
                                                                                            for (let i = 0; i < seg.points.length; i++) {
                                                                                                newPoints[seg.startIndex + i] = { ...newPoints[seg.startIndex + i], fill: newFill };
                                                                                            }
                                                                                            onUpdatePath(currentLayerIndex, firstPath.id, { ...firstPath, points: newPoints }, false);
                                                                                            onCommitHistory();
                                                                                        }}
                                                                                        style={{ fontSize: '9px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '3px', color: '#aaa', padding: '4px' }}
                                                                                    >+ Add Fill</button>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    });
                                                })()}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Transform / Pivot Section */}
                        <div className="submenu-section" style={{ padding: '12px 16px' }}>
                            <div style={{ fontSize: '11px', marginBottom: '10px', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Rotation & Pivot
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                <button
                                    className="btn btn-secondary"
                                    onClick={onPickOrigin}
                                    title="Click a vertex to set the rotation center"
                                    style={{
                                        justifyContent: 'center', gap: '6px', fontSize: '11px',
                                        background: 'rgba(80,120,255,0.1)', border: '1px solid rgba(80,120,255,0.3)',
                                        color: '#5078ff', padding: '8px'
                                    }}
                                >
                                    <RotateCw size={14} /> Set Origin
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={onResetPivot}
                                    title="Reset origin to selection center"
                                    style={{
                                        justifyContent: 'center', gap: '6px', fontSize: '11px',
                                        padding: '8px'
                                    }}
                                >
                                    Reset Origin
                                </button>
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '8px', textAlign: 'center' }}>
                                Sets the center point for rotation
                            </div>
                        </div>

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Text Properties (only for text objects) */}
                        {isTextSelected && (
                            <>
                                <div className="submenu-section">
                                    <div
                                        onClick={() => toggle('text')}
                                        style={{
                                            padding: '10px 16px',
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                            cursor: 'pointer',
                                            background: 'transparent',
                                            fontSize: '13px',
                                            color: 'var(--text-secondary)',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                                    >
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Type size={14} /> Text Properties
                                        </span>
                                        {expanded.text ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    </div>

                                    {expanded.text && (
                                        <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {/* Text Content */}
                                            <div>
                                                <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Text Content</div>
                                                <textarea
                                                    value={text}
                                                    onChange={(e) => updateText(e.target.value, true)}
                                                    onBlur={() => onCommitHistory()}
                                                    style={{
                                                        width: '100%',
                                                        background: 'rgba(255,255,255,0.05)',
                                                        border: '1px solid var(--border-color)',
                                                        borderRadius: '4px',
                                                        padding: '10px',
                                                        color: 'white',
                                                        fontSize: '13px',
                                                        minHeight: '80px',
                                                        resize: 'vertical',
                                                        fontFamily: 'inherit',
                                                        outline: 'none',
                                                        transition: 'border-color 0.2s'
                                                    }}
                                                    onFocus={(e) => e.target.style.borderColor = '#5078ff'}
                                                />
                                            </div>

                                            {/* Font Size */}
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>
                                                    <span>Font Size</span>
                                                    <span>{fontSize}px</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="8"
                                                    max="200"
                                                    step="1"
                                                    value={fontSize}
                                                    onChange={(e) => updateFontSize(parseFloat(e.target.value), true)}
                                                    onMouseUp={onCommitHistory}
                                                    onKeyUp={onCommitHistory}
                                                    style={{ width: '100%', cursor: 'pointer' }}
                                                />
                                            </div>

                                            {/* Font Family */}
                                            <div>
                                                <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Font Family</div>
                                                <select
                                                    value={fontFamily}
                                                    onChange={(e) => {
                                                        updateFontFamily(e.target.value, true);
                                                        onCommitHistory();
                                                    }}
                                                    style={{
                                                        width: '100%',
                                                        background: 'rgba(255,255,255,0.05)',
                                                        border: '1px solid var(--border-color)',
                                                        borderRadius: '4px',
                                                        padding: '8px',
                                                        color: 'white',
                                                        fontSize: '12px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <option value="Inter, sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Inter</option>
                                                    <option value="Arial, sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Arial</option>
                                                    <option value="Helvetica, sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Helvetica</option>
                                                    <option value="'Times New Roman', serif" style={{ background: '#1a1a1a', color: 'white' }}>Times New Roman</option>
                                                    <option value="Georgia, serif" style={{ background: '#1a1a1a', color: 'white' }}>Georgia</option>
                                                    <option value="'Courier New', monospace" style={{ background: '#1a1a1a', color: 'white' }}>Courier New</option>
                                                    <option value="'Comic Sans MS', cursive" style={{ background: '#1a1a1a', color: 'white' }}>Comic Sans</option>
                                                    <option value="Impact, sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Impact</option>
                                                    <option value="'Trebuchet MS', sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Trebuchet MS</option>
                                                    <option value="Verdana, sans-serif" style={{ background: '#1a1a1a', color: 'white' }}>Verdana</option>
                                                </select>
                                            </div>

                                            {/* Text Alignment */}
                                            <div>
                                                <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Text Alignment</div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                                                    <button
                                                        className={`btn btn-secondary ${textAlign === 'left' ? 'active' : ''}`}
                                                        onClick={() => {
                                                            updateTextAlign('left', true);
                                                            onCommitHistory();
                                                        }}
                                                        style={{ justifyContent: 'center', padding: '8px' }}
                                                    >
                                                        <AlignLeft size={16} />
                                                    </button>
                                                    <button
                                                        className={`btn btn-secondary ${textAlign === 'center' ? 'active' : ''}`}
                                                        onClick={() => {
                                                            updateTextAlign('center', true);
                                                            onCommitHistory();
                                                        }}
                                                        style={{ justifyContent: 'center', padding: '8px' }}
                                                    >
                                                        <AlignCenter size={16} />
                                                    </button>
                                                    <button
                                                        className={`btn btn-secondary ${textAlign === 'right' ? 'active' : ''}`}
                                                        onClick={() => {
                                                            updateTextAlign('right', true);
                                                            onCommitHistory();
                                                        }}
                                                        style={{ justifyContent: 'center', padding: '8px' }}
                                                    >
                                                        <AlignRight size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />
                            </>
                        )}

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Arrange Submenu (Z-Index) */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('arrange')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Layout size={14} /> Arrange
                                </span>
                                {expanded.arrange ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.arrange && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)' }}>
                                    <div className="action-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => onObjectReorder(selectedPaths.map(p => p.id), 'front')}
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}
                                        >
                                            <ArrowUpToLine size={14} /> Front
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => onObjectReorder(selectedPaths.map(p => p.id), 'forward')}
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}
                                        >
                                            <ArrowUp size={14} /> Forward
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => onObjectReorder(selectedPaths.map(p => p.id), 'backward')}
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}
                                        >
                                            <ArrowDown size={14} /> Backward
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => onObjectReorder(selectedPaths.map(p => p.id), 'back')}
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}
                                        >
                                            <ArrowDownToLine size={14} /> Back
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />


                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Interactive Submenu */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('interactive')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <MousePointer2 size={14} /> Interactive
                                </span>
                                {expanded.interactive ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.interactive && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Click Link (URL)</div>
                                        <input
                                            type="text"
                                            placeholder="https://example.com"
                                            value={firstPath?.stroke?.clickUrl || ''}
                                            onChange={(e) => {
                                                const updates = selectedPaths.map(p => ({
                                                    id: p.id,
                                                    path: { ...p, stroke: { ...p.stroke, clickUrl: e.target.value } }
                                                }));
                                                onUpdatePaths(currentLayerIndex, updates, true);
                                            }}
                                            onBlur={() => onCommitHistory()}
                                            style={{
                                                width: '100%',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '4px',
                                                padding: '8px',
                                                color: 'white',
                                                fontSize: '12px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', marginBottom: '8px', color: '#aaa' }}>Custom Trigger Name</div>
                                        <input
                                            type="text"
                                            placeholder="my_button_click"
                                            value={firstPath?.stroke?.triggerName || ''}
                                            onChange={(e) => {
                                                const updates = selectedPaths.map(p => ({
                                                    id: p.id,
                                                    path: { ...p, stroke: { ...p.stroke, triggerName: e.target.value } }
                                                }));
                                                onUpdatePaths(currentLayerIndex, updates, true);
                                            }}
                                            onBlur={() => onCommitHistory()}
                                            style={{
                                                width: '100%',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '4px',
                                                padding: '8px',
                                                color: 'white',
                                                fontSize: '12px'
                                            }}
                                        />
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#666', fontStyle: 'italic' }}>
                                        Interactive properties are active in GSAP Website exports.
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Miscellaneous Submenu */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('miscellaneous')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <MoreHorizontal size={14} /> Miscellaneous
                                </span>
                                {expanded.miscellaneous ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.miscellaneous && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                                        <input
                                            type="checkbox"
                                            checked={firstPath?.showTrail || false}
                                            onChange={(e) => {
                                                const updates = selectedPaths.map(p => ({
                                                    id: p.id,
                                                    path: { ...p, showTrail: e.target.checked }
                                                }));
                                                onUpdatePaths(currentLayerIndex, updates, true);
                                                onCommitHistory();
                                            }}
                                            style={{ accentColor: '#5078ff' }}
                                        />
                                        Show Motion Trail
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="separator" style={{ height: '1px', background: 'var(--border-color)' }} />

                        {/* Actions Submenu */}
                        <div className="submenu-section">
                            <div
                                onClick={() => toggle('actions')}
                                style={{
                                    padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    background: 'transparent',
                                    fontSize: '13px',
                                    color: 'var(--text-secondary)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Move size={14} /> Actions
                                </span>
                                {expanded.actions ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </div>

                            {expanded.actions && (
                                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.1)' }}>
                                    <div className="action-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        {selectedPaths.length > 1 && (
                                            <button className="btn btn-secondary" onClick={onJoin} style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}>
                                                <Merge size={14} /> Join
                                            </button>
                                        )}

                                        {selectedPaths.some(p => p.points.some(pt => pt.isGap)) && (
                                            <button className="btn btn-secondary" onClick={onSeparate} style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}>
                                                <Scissors size={14} /> Separate
                                            </button>
                                        )}

                                        <button className="btn btn-secondary" onClick={onDuplicate} style={{ justifyContent: 'center', gap: '6px', fontSize: '11px' }}>
                                            <Repeat size={14} /> Duplicate
                                        </button>

                                        <button
                                            className="btn btn-secondary"
                                            onClick={onAssignPath}
                                            title="Link selected object to a path"
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px', gridColumn: 'span 2', background: 'rgba(80,120,255,0.1)', border: '1px solid rgba(80,120,255,0.3)', color: '#5078ff' }}
                                        >
                                            <Route size={14} /> Assign Motion Path
                                        </button>

                                        <button
                                            className="btn btn-secondary"
                                            onClick={onAnimateAssigned}
                                            title="Run animation for assigned paths (Selected or All)"
                                            style={{ justifyContent: 'center', gap: '6px', fontSize: '11px', gridColumn: 'span 2', background: '#5078ff', color: 'white' }}
                                        >
                                            <Play size={14} fill="currentColor" /> Animate Assigned
                                        </button>

                                        <button className="btn btn-danger" onClick={() => onDeletePaths(selectedPaths.map(p => p.id))} style={{ justifyContent: 'center', gap: '6px', fontSize: '11px', gridColumn: 'span 2' }}>
                                            <Trash2 size={14} /> Delete
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Always-Visible Objects Panel */}
            {currentFrame && (
                <div style={{
                    borderTop: '2px solid var(--border-color)',
                    background: 'rgba(0,0,0,0.2)',
                    marginTop: 'auto'
                }}>
                    <div
                        onClick={() => toggle('objectsList')}
                        style={{
                            padding: '12px 16px',
                            borderBottom: expanded.objectsList ? '1px solid var(--border-subtle)' : 'none',
                            background: 'transparent',
                            fontWeight: 600,
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            userSelect: 'none'
                        }}
                    >
                        <List size={16} className="text-indigo-400" />
                        <span>Objects in Frame</span>
                        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{
                                fontSize: '11px',
                                backgroundColor: 'rgba(80, 120, 255, 0.2)',
                                color: 'var(--accent-primary)',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                fontWeight: 600
                            }}>
                                {currentFrame.layers.reduce((sum, l) => sum + (l.paths?.length || 0), 0)}
                            </span>
                            {expanded.objectsList ? <ChevronDown size={14} color="#666" /> : <ChevronRight size={14} color="#666" />}
                        </div>
                    </div>

                    {expanded.objectsList && (
                        <div className="no-scrollbar" style={{ padding: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                            {currentFrame.layers.map((layer, layerIndex) => {
                                const isCurrentLayer = layerIndex === currentLayerIndex;
                                const objectCount = layer.paths?.length || 0;

                                if (objectCount === 0) return null;

                                return (
                                    <div key={layer.id} style={{ marginBottom: '8px' }}>
                                        {/* Layer Header */}
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '4px 8px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            color: isCurrentLayer ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                                            borderBottom: '1px solid var(--border-subtle)',
                                            marginBottom: '4px'
                                        }}>
                                            <Layers2 size={12} />
                                            <span>{layer.name}</span>
                                            <span style={{
                                                marginLeft: 'auto',
                                                fontSize: '10px',
                                                backgroundColor: 'rgba(255,255,255,0.1)',
                                                padding: '1px 5px',
                                                borderRadius: '8px'
                                            }}>
                                                {objectCount}
                                            </span>
                                        </div>

                                        {/* Objects in Layer */}
                                        {layer.paths.map((path, pathIndex) => {
                                            const isSelected = path.id === selectedPathId || selectedPathIds.has(path.id);
                                            const isVisible = path.visible !== false;

                                            const getObjectName = () => {
                                                if (path.stroke?.text) {
                                                    return `Text: ${path.stroke.text.substring(0, 15)}${path.stroke.text.length > 15 ? '...' : ''}`;
                                                }
                                                const toolName = {
                                                    'brush': 'Brush',
                                                    'pencil': 'Pencil',
                                                    'pen': 'Pen',
                                                    'circle': 'Circle',
                                                    'rectangle': 'Rectangle',
                                                    'curve': 'Curve',
                                                    'eraser': 'Eraser',
                                                    'text': 'Text'
                                                }[path.tool] || 'Object';
                                                return `${toolName} ${pathIndex + 1}`;
                                            };

                                            return (
                                                <div
                                                    key={path.id}
                                                    onClick={(e) => {
                                                        // Switch to Select mode to show selection outline
                                                        if (onToolChange) onToolChange('select');

                                                        if (e.shiftKey) {
                                                            const newSelected = new Set(selectedPathIds);
                                                            if (newSelected.has(path.id)) {
                                                                newSelected.delete(path.id);
                                                            } else {
                                                                newSelected.add(path.id);
                                                            }
                                                            onObjectsSelect(newSelected);
                                                            onObjectSelect(null);
                                                        } else {
                                                            onObjectSelect(path.id);
                                                            onObjectsSelect(new Set([path.id]));
                                                        }
                                                    }}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        padding: '4px 8px',
                                                        marginBottom: '2px',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        backgroundColor: isSelected ? 'rgba(80, 120, 255, 0.2)' : 'transparent',
                                                        border: isSelected ? '1px solid rgba(80, 120, 255, 0.4)' : '1px solid transparent',
                                                        transition: 'all 0.15s ease',
                                                        fontSize: '11px',
                                                        opacity: isVisible ? 1 : 0.5
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (!isSelected) {
                                                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (!isSelected) {
                                                            e.currentTarget.style.backgroundColor = 'transparent';
                                                        }
                                                    }}
                                                >
                                                    {/* Color indicator */}
                                                    <div style={{
                                                        width: '12px',
                                                        height: '12px',
                                                        borderRadius: '2px',
                                                        backgroundColor: path.stroke?.color || '#5078ff',
                                                        border: '1px solid rgba(255,255,255,0.2)',
                                                        flexShrink: 0
                                                    }} />

                                                    {/* Object name */}
                                                    <span style={{
                                                        flex: 1,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}>
                                                        {getObjectName()}
                                                    </span>

                                                    {/* Controls */}
                                                    <div
                                                        onClick={(e) => e.stopPropagation()}
                                                        style={{ display: 'flex', gap: '2px', flexShrink: 0 }}
                                                    >
                                                        <button
                                                            className="btn btn-icon"
                                                            onClick={() => {
                                                                const newPath = { ...path, visible: !isVisible };
                                                                onUpdatePath(layerIndex, path.id, newPath);
                                                            }}
                                                            title={isVisible ? 'Hide' : 'Show'}
                                                            style={{
                                                                width: '18px',
                                                                height: '18px',
                                                                padding: '2px',
                                                                opacity: 0.7
                                                            }}
                                                        >
                                                            {isVisible ? <Eye size={10} /> : <EyeOff size={10} />}
                                                        </button>
                                                        <button
                                                            className="btn btn-icon"
                                                            onClick={() => onRemovePath(layerIndex, pathIndex)}
                                                            title="Delete"
                                                            style={{
                                                                width: '18px',
                                                                height: '18px',
                                                                padding: '2px',
                                                                color: 'var(--danger)',
                                                                opacity: 0.7
                                                            }}
                                                        >
                                                            <Trash2 size={10} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}

                            {currentFrame.layers.every(l => !l.paths || l.paths.length === 0) && (
                                <div style={{
                                    padding: '20px',
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: 'var(--text-tertiary)',
                                    fontStyle: 'italic'
                                }}>
                                    No objects in this frame
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
