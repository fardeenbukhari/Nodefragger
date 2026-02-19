import React from 'react';
import { Settings, Eye, EyeOff, Route } from 'lucide-react';

export default function AnimationSettings({
    fps,
    onFpsChange,
    showOnionSkin,
    onToggleOnionSkin,
    onionSkinOpacity,
    onOnionSkinOpacityChange,
    onFollowPath,
    motionSpeed,
    onMotionSpeedChange,
    isOpen,
    onToggle
}) {
    if (!isOpen) {
        return (
            <button
                className="btn btn-icon"
                onClick={onToggle}
                title="Animation Settings"
                style={{
                    position: 'absolute',
                    right: '16px',
                    top: '60px',
                    zIndex: 30
                }}
            >
                <Settings size={20} />
            </button>
        );
    }

    return (
        <div
            className="glass-panel animate-fade-in"
            style={{
                position: 'absolute',
                right: '16px',
                top: '60px',
                width: '280px',
                zIndex: 30,
                padding: '16px'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>
                    Animation Settings
                </h3>
                <button
                    className="btn btn-icon"
                    onClick={onToggle}
                    style={{ width: '32px', height: '32px' }}
                >
                    ×
                </button>
            </div>

            {/* FPS Setting */}
            <div className="slider-group" style={{ marginBottom: '20px' }}>
                <div className="slider-label">
                    <span>Frames Per Second</span>
                    <span style={{ fontWeight: 600 }}>{fps} FPS</span>
                </div>
                <input
                    type="range"
                    min="1"
                    max="60"
                    value={fps}
                    onChange={(e) => onFpsChange(Number(e.target.value))}
                    className="slider"
                />
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'var(--text-tertiary)',
                    marginTop: '4px'
                }}>
                    <span>1</span>
                    <span>12</span>
                    <span>24</span>
                    <span>60</span>
                </div>
            </div>

            {/* Onion Skin Toggle */}
            <div style={{ marginBottom: '16px' }}>
                <button
                    className="btn"
                    onClick={onToggleOnionSkin}
                    style={{
                        width: '100%',
                        justifyContent: 'space-between',
                        background: showOnionSkin ? 'var(--bg-active)' : 'transparent',
                        border: `1px solid ${showOnionSkin ? 'var(--border-focus)' : 'var(--border-subtle)'}`,
                        padding: '12px'
                    }}
                >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {showOnionSkin ? <Eye size={16} /> : <EyeOff size={16} />}
                        Onion Skinning
                    </span>
                    <span style={{
                        fontSize: '12px',
                        color: showOnionSkin ? 'var(--accent-primary)' : 'var(--text-tertiary)'
                    }}>
                        {showOnionSkin ? 'ON' : 'OFF'}
                    </span>
                </button>
            </div>

            {/* Onion Skin Opacity */}
            {showOnionSkin && (
                <div className="slider-group animate-fade-in">
                    <div className="slider-label">
                        <span>Onion Skin Opacity</span>
                        <span>{Math.round(onionSkinOpacity * 100)}%</span>
                    </div>
                    <input
                        type="range"
                        min="0.05"
                        max="0.5"
                        step="0.05"
                        value={onionSkinOpacity}
                        onChange={(e) => onOnionSkinOpacityChange(Number(e.target.value))}
                        className="slider"
                    />
                </div>
            )}

            <div style={{
                marginTop: '12px',
                padding: '12px',
                background: 'rgba(80, 120, 255, 0.1)',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                lineHeight: '1.5'
            }}>
                <strong style={{ color: 'var(--accent-primary)' }}>Tip:</strong> Lower FPS (8-12) is great for traditional animation. Higher FPS (24-60) creates smoother motion.
            </div>

            {/* Motion Speed Setting */}
            <div className="slider-group" style={{ marginTop: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
                <div className="slider-label">
                    <span>Motion Playback Speed</span>
                    <span style={{ fontWeight: 600 }}>{motionSpeed || 1.0}x</span>
                </div>
                <input
                    type="range"
                    min="0.1"
                    max="5.0"
                    step="0.1"
                    value={motionSpeed || 1.0}
                    onChange={(e) => onMotionSpeedChange(Number(e.target.value))}
                    className="slider"
                />
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'var(--text-tertiary)',
                    marginTop: '4px'
                }}>
                    <span>0.1x</span>
                    <span>1.0x</span>
                    <span>5.0x</span>
                </div>
            </div>



        </div>
    );
}
