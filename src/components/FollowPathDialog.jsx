import React, { useState, useEffect } from 'react';
import { Settings, Play, Move, Layers } from 'lucide-react';

export default function FollowPathDialog({
    isOpen,
    onConfirm,
    onCancel,
    motionGroups // New Prop: Array of groups for multi-path execution
}) {
    const [duration, setDuration] = useState(60);
    const [mode, setMode] = useState('group'); // 'group' or 'individual'
    const [rotate, setRotate] = useState(true);
    const [stagger, setStagger] = useState(0);
    const [alignment, setAlignment] = useState('center'); // 'center', 'top', 'bottom'

    if (!isOpen) return null;

    const handleSubmit = () => {
        onConfirm({
            duration: parseInt(duration, 10),
            mode,
            rotate,
            stagger: parseInt(stagger, 10),
            alignment
        });
        onCancel();
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={onCancel}>
            <div className="glass-panel modal-content" style={{
                width: 440, padding: 24, borderRadius: 16,
                background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                color: 'white',
                animation: 'fadeIn 0.2s ease'
            }} onClick={e => e.stopPropagation()}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <div style={{ background: '#5078ff', padding: 8, borderRadius: 8 }}>
                        <Move size={20} color="white" />
                    </div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                        {motionGroups ? `Follow Path (${motionGroups.length} Paths)` : 'Follow Path Options'}
                    </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Duration */}
                    <div className="control-group">
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 13, color: '#aaa', fontWeight: 500 }}>
                            DURATION (FRAMES)
                        </label>
                        <input
                            type="number"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            min="2"
                            style={{
                                width: '100%', background: '#2a2a2a', border: '1px solid #444',
                                borderRadius: 6, padding: '10px', color: 'white', outline: 'none'
                            }}
                        />
                    </div>

                    {/* Mode Selection */}
                    <div className="control-group">
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 13, color: '#aaa', fontWeight: 500 }}>
                            MOVEMENT MODE
                        </label>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                onClick={() => setMode('group')}
                                style={{
                                    flex: 1, padding: '10px', borderRadius: 6,
                                    border: mode === 'group' ? '1px solid #5078ff' : '1px solid #444',
                                    background: mode === 'group' ? 'rgba(80,120,255,0.2)' : 'transparent',
                                    color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                                }}
                            >
                                <Layers size={14} /> Group
                            </button>
                            <button
                                onClick={() => setMode('individual')}
                                style={{
                                    flex: 1, padding: '10px', borderRadius: 6,
                                    border: mode === 'individual' ? '1px solid #5078ff' : '1px solid #444',
                                    background: mode === 'individual' ? 'rgba(80,120,255,0.2)' : 'transparent',
                                    color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                                }}
                            >
                                <Move size={14} /> Individual
                            </button>
                        </div>
                        <p style={{ margin: '6px 0 0', fontSize: 11, color: '#666' }}>
                            {mode === 'group'
                                ? 'Objects maintain their relative positions.'
                                : 'All objects snap to the path center.'}
                        </p>
                    </div>

                    {/* Alignment Selection */}
                    <div className="control-group">
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 13, color: '#aaa', fontWeight: 500 }}>
                            ALIGNMENT
                        </label>
                        <div style={{ display: 'flex', gap: 10 }}>
                            {['top', 'center', 'bottom'].map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => setAlignment(opt)}
                                    style={{
                                        flex: 1, padding: '8px', borderRadius: 6,
                                        border: alignment === opt ? '1px solid #5078ff' : '1px solid #444',
                                        background: alignment === opt ? 'rgba(80,120,255,0.2)' : 'transparent',
                                        color: 'white', cursor: 'pointer', textTransform: 'capitalize', fontSize: 13
                                    }}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Stagger (Only for Individual) */}
                    {mode === 'individual' && (
                        <div className="control-group" style={{ animation: 'slideDown 0.2s ease' }}>
                            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: '#aaa', fontWeight: 500 }}>
                                STAGGER DELAY (FRAMES)
                                <span style={{ color: '#5078ff' }}>{stagger}f</span>
                            </label>
                            <input
                                type="range"
                                min="0" max="20"
                                value={stagger}
                                onChange={(e) => setStagger(e.target.value)}
                                style={{ width: '100%', accentColor: '#5078ff' }}
                            />
                        </div>
                    )}

                    {/* Rotate Toggle */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <input
                            type="checkbox"
                            checked={rotate}
                            onChange={(e) => setRotate(e.target.checked)}
                            id="rotate-check"
                            style={{ width: 16, height: 16, accentColor: '#5078ff' }}
                        />
                        <label htmlFor="rotate-check" style={{ fontSize: 14, cursor: 'pointer', selectUser: 'none' }}>
                            Rotate Objects Along Path
                        </label>
                    </div>
                </div>

                {/* Multiple Objects Log / Summary */}
                {motionGroups && motionGroups.length > 0 && (
                    <div className="control-group" style={{ animation: 'slideDown 0.2s ease' }}>
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 13, color: '#aaa', fontWeight: 500 }}>
                            ASSIGNMENT SUMMARY
                        </label>
                        <div style={{
                            background: 'rgba(0,0,0,0.2)',
                            border: '1px solid #333',
                            borderRadius: 6,
                            padding: 8,
                            maxHeight: 120,
                            overflowY: 'auto',
                            fontSize: 12
                        }}>
                            {motionGroups.map((group, i) => (
                                <div key={i} style={{ marginBottom: 6, borderBottom: '1px solid #333', paddingBottom: 6 }}>
                                    <div style={{ color: '#5078ff', fontWeight: 600, marginBottom: 2 }}>
                                        Path {i + 1} (Motion Path)
                                    </div>
                                    <div style={{ paddingLeft: 8, color: '#ccc' }}>
                                        • {group.objectPaths.length} Object(s) assigned
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                    <button onClick={onCancel} style={{
                        padding: '8px 16px', borderRadius: 6,
                        border: '1px solid #444', color: '#ccc',
                        background: 'transparent', cursor: 'pointer'
                    }}>
                        Cancel
                    </button>
                    <button onClick={handleSubmit} style={{
                        padding: '8px 24px', borderRadius: 6,
                        background: '#5078ff', color: 'white', border: 'none', fontWeight: 600,
                        cursor: 'pointer', boxShadow: '0 4px 12px rgba(80,120,255,0.3)'
                    }}>
                        Generate Animation
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </div>
    );
}
