import React from 'react';
import {
    Brush,
    PenTool,
    PaintBucket,
    Eraser,
    Move
} from 'lucide-react';

export default function Toolbar({
    currentTool, // Only used for contextual properties now
    brushSize,
    onBrushSizeChange,
    brushOpacity,
    onBrushOpacityChange,
    currentColor,
    onColorChange,
    glow,
    onGlowChange
}) {
    return (
        <div className="toolbar skeuo-toolbar">

            {/* Color Picker - Most important property */}
            <div className="toolbar-section" style={{ padding: '0 8px' }}>
                <input
                    type="color"
                    value={currentColor}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="color-picker-button"
                    title="Color"
                />
            </div>

            {/* Brush Controls - Conditionally Rendered */}
            {['brush', 'pen', 'eraser', 'circle', 'curve', 'text'].includes(currentTool) && (
                <div className="toolbar-section" style={{ minWidth: '200px', padding: '12px' }}>
                    <div className="slider-group">
                        <div className="slider-label">
                            <span>Size</span>
                            <span>{brushSize}px</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={brushSize}
                            onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                            className="slider"
                        />
                    </div>
                    <div className="slider-group" style={{ marginTop: '12px' }}>
                        <div className="slider-label">
                            <span>Opacity</span>
                            <span>{Math.round(brushOpacity * 100)}%</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={brushOpacity}
                            onChange={(e) => onBrushOpacityChange(Number(e.target.value))}
                            className="slider"
                        />
                    </div>
                </div>
            )}

            {/* Contextual Glow Property for Select Tool */}
            {currentTool === 'select' && (
                <div className="toolbar-section" style={{ minWidth: '200px', padding: '12px' }}>
                    <div className="slider-group">
                        <div className="slider-label">
                            <span>Opacity</span>
                            <span>{Math.round(brushOpacity * 100)}%</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={brushOpacity}
                            onChange={(e) => onBrushOpacityChange(Number(e.target.value))}
                            className="slider"
                        />
                    </div>
                    <div className="slider-group" style={{ marginTop: '12px' }}>
                        <div className="slider-label">
                            <span>Neon Glow</span>
                            <span>{Math.round((glow || 0) * 100)}%</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={glow || 0}
                            onChange={(e) => onGlowChange(Number(e.target.value))}
                            className="slider"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

