import React, { useState } from 'react';
import { X, Palette, Settings, Trash2, Keyboard, Grid, Info, Command, Monitor, Tablet, Smartphone, HelpCircle, PlayCircle } from 'lucide-react';

export default function SettingsModal({
    isOpen,
    onClose,
    canvasColor,
    onCanvasColorChange,
    project,
    onUpdateProject,
    onDeleteProject,
    uiMode,
    onUiModeChange,
    smoothPlayback,
    onSmoothPlaybackChange,
    onStartTutorial // New prop
}) {
    // Current active tab state
    const [activeTab, setActiveTab] = useState('canvas');

    if (!isOpen) return null;

    const tabs = [
        { id: 'canvas', icon: Palette, label: 'Canvas' },
        { id: 'shortcuts', icon: Keyboard, label: 'Shortcuts' },
        { id: 'project', icon: Settings, label: 'Project' },
        { id: 'tutorial', icon: HelpCircle, label: 'Tutorial' }, // New tab
        { id: 'about', icon: Info, label: 'About' },
    ];

    const shortcuts = [
        { label: 'Select Tool', key: 'V' },
        { label: 'Brush Tool', key: 'B' },
        { label: 'Node Tool', key: 'N' },
        { label: 'Pan Tool', key: 'H / Space' },
        { label: 'Undo', key: 'Ctrl+Z' },
        { label: 'Redo', key: 'Ctrl+Shift+Z' },
        { label: 'Play/Pause', key: 'Space' },
        { label: 'Next Frame', key: '.' },
        { label: 'Prev Frame', key: ',' },
        { label: 'Duplicate Frame', key: 'Ctrl+D' },
        { label: 'Lock to Camera', key: 'L' },
    ];

    return (
        // ... (modal layout same as before)
        <div className="modal-overlay">
            <div className="modal-content" style={{ width: '700px', height: '550px', display: 'flex', flexDirection: 'column', padding: 0 }}>
                {/* Header */}
                <div style={{
                    padding: '16px 24px',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(0,0,0,0.2)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Settings size={20} className="text-primary" />
                        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Settings</h2>
                    </div>
                    <button className="btn btn-icon" onClick={onClose} title="Close">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                    {/* Sidebar */}
                    <div style={{
                        width: '200px',
                        borderRight: '1px solid var(--border-color)',
                        padding: '16px 0',
                        backgroundColor: 'rgba(0, 0, 0, 0.1)'
                    }}>
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        width: '100%',
                                        padding: '12px 24px',
                                        border: 'none',
                                        background: activeTab === tab.id ? 'var(--accent-primary-transparent)' : 'transparent',
                                        color: activeTab === tab.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        fontSize: '14px',
                                        fontWeight: activeTab === tab.id ? 600 : 400,
                                        borderLeft: activeTab === tab.id ? '3px solid var(--accent-primary)' : '3px solid transparent'
                                    }}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Content Area */}
                    <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
                        {activeTab === 'canvas' && (
                            // ... canvas content ...
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>Appearance</h3>
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                                        Customize your workspace environment.
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '16px',
                                        borderRadius: '8px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <div>
                                            <div style={{ fontSize: '14px', fontWeight: 500 }}>Canvas Background</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                                Set the background color of your animation stage.
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '4px',
                                                backgroundColor: canvasColor,
                                                border: '1px solid var(--border-color)',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                            }} />
                                            <input
                                                type="color"
                                                value={canvasColor}
                                                onChange={(e) => onCanvasColorChange(e.target.value)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    width: '40px',
                                                    height: '40px',
                                                    cursor: 'pointer'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div style={{
                                        marginTop: '20px',
                                        padding: '16px',
                                        borderRadius: '8px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '12px' }}>Interface Mode</div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                                            <button
                                                onClick={() => onUiModeChange('desktop')}
                                                className={`btn ${uiMode === 'desktop' ? 'btn-primary' : ''}`}
                                                style={{
                                                    flexDirection: 'column', padding: '12px', height: 'auto',
                                                    background: uiMode === 'desktop' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                                                    color: uiMode === 'desktop' ? 'white' : 'var(--text-secondary)',
                                                    border: uiMode === 'desktop' ? 'none' : '1px solid var(--border-subtle)'
                                                }}
                                            >
                                                <Monitor size={24} />
                                                <span style={{ fontSize: '12px', marginTop: '4px' }}>Desktop</span>
                                            </button>
                                            <button
                                                onClick={() => onUiModeChange('tablet')}
                                                className={`btn ${uiMode === 'tablet' ? 'btn-primary' : ''}`}
                                                style={{
                                                    flexDirection: 'column', padding: '12px', height: 'auto',
                                                    background: uiMode === 'tablet' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                                                    color: uiMode === 'tablet' ? 'white' : 'var(--text-secondary)',
                                                    border: uiMode === 'tablet' ? 'none' : '1px solid var(--border-subtle)'
                                                }}
                                            >
                                                <Tablet size={24} />
                                                <span style={{ fontSize: '12px', marginTop: '4px' }}>Tablet</span>
                                            </button>
                                            <button
                                                onClick={() => onUiModeChange('mobile')}
                                                className={`btn ${uiMode === 'mobile' ? 'btn-primary' : ''}`}
                                                style={{
                                                    flexDirection: 'column', padding: '12px', height: 'auto',
                                                    background: uiMode === 'mobile' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                                                    color: uiMode === 'mobile' ? 'white' : 'var(--text-secondary)',
                                                    border: uiMode === 'mobile' ? 'none' : '1px solid var(--border-subtle)'
                                                }}
                                            >
                                                <Smartphone size={24} />
                                                <span style={{ fontSize: '12px', marginTop: '4px' }}>Mobile</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Playback Settings */}
                                    <div style={{
                                        marginTop: '20px',
                                        padding: '16px',
                                        borderRadius: '8px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>Playback</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                                            Configure how animations act during playback.
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <div>
                                                <div style={{ fontSize: '13px' }}>Smooth Interpolation</div>
                                                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                    Morph between frames for smoother motion.
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={smoothPlayback}
                                                onChange={(e) => onSmoothPlaybackChange && onSmoothPlaybackChange(e.target.checked)}
                                                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Project Dimensions */}
                                    {project && (
                                        <div style={{
                                            marginTop: '20px', padding: '16px', borderRadius: '8px',
                                            backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)'
                                        }}>
                                            <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '12px' }}>Project Resolution</div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                                <div>
                                                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Width</label>
                                                    <input
                                                        type="number"
                                                        value={project.width || 1920}
                                                        onChange={(e) => onUpdateProject(prev => ({ ...prev, width: parseInt(e.target.value) || 1920 }))}
                                                        style={{ width: '100%', padding: '8px', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white' }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Height</label>
                                                    <input
                                                        type="number"
                                                        value={project.height || 1080}
                                                        onChange={(e) => onUpdateProject(prev => ({ ...prev, height: parseInt(e.target.value) || 1080 }))}
                                                        style={{ width: '100%', padding: '8px', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white' }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'shortcuts' && (
                            // ... shortcuts content ...
                            <div>
                                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>Keyboard Shortcuts</h3>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '12px',
                                    marginTop: '16px'
                                }}>
                                    {shortcuts.map((shortcut, index) => (
                                        <div key={index} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '12px',
                                            borderRadius: '6px',
                                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid var(--border-color)'
                                        }}>
                                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{shortcut.label}</span>
                                            <span style={{
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                color: 'var(--accent-primary)',
                                                background: 'rgba(80, 120, 255, 0.1)',
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                border: '1px solid rgba(80, 120, 255, 0.2)'
                                            }}>
                                                {shortcut.key}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'project' && (
                            // ... project content ...
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {project && (
                                    <div>
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>Details</h3>
                                        <div style={{
                                            padding: '16px', borderRadius: '8px',
                                            backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)',
                                            display: 'flex', flexDirection: 'column', gap: '8px'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Project Name</span>
                                                <span>{project.name}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Total Frames</span>
                                                <span>{project.frames.length}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Target FPS</span>
                                                <span>{project.fps}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px', color: 'var(--danger)' }}>Danger Zone</h3>
                                    <div style={{
                                        padding: '16px', borderRadius: '8px',
                                        backgroundColor: 'rgba(255, 50, 50, 0.05)', border: '1px solid rgba(255,50,50,0.2)'
                                    }}>
                                        <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--danger)' }}>Delete Project</div>
                                        <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
                                            Permanently delete this project and all its contents.
                                        </p>
                                        <button className="btn btn-danger"
                                            onClick={onDeleteProject}
                                            style={{
                                                width: '100%', justifyContent: 'center', padding: '10px',
                                                background: 'rgba(255, 50, 50, 0.1)', color: 'var(--danger)',
                                                border: '1px solid var(--danger)', borderRadius: 6,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center'
                                            }}
                                        >
                                            <Trash2 size={16} style={{ marginRight: 8 }} /> Delete Project
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'tutorial' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                <PlayCircle size={64} color="var(--accent-primary)" style={{ opacity: 0.8 }} />
                                <div style={{ textAlign: 'center' }}>
                                    <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>Interactive Walkthrough</h3>
                                    <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto', lineHeight: '1.6' }}>
                                        Learn the basics of the interface, tools, and animation workflow with a guided interactive tour.
                                    </p>
                                </div>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        onClose(); // Close settings modal
                                        if (onStartTutorial) onStartTutorial();
                                    }}
                                    style={{
                                        padding: '12px 32px',
                                        fontSize: '16px',
                                        borderRadius: '8px',
                                        marginTop: '16px'
                                    }}
                                >
                                    Start Tutorial
                                </button>
                            </div>
                        )}

                        {activeTab === 'about' && (
                            // ... about content ...
                            <div>
                                <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>VectorMotion Studio</h3>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '24px' }}>
                                    A professional-grade vector animation tool built for modern web browsers. Designed for fluid motion graphics, frame-by-frame animation, and advanced physics simulations.
                                </p>

                                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>Version</h4>
                                <div style={{
                                    display: 'inline-block',
                                    padding: '4px 8px',
                                    background: 'rgba(255,255,255,0.1)',
                                    borderRadius: '4px',
                                    fontSize: '13px',
                                    fontFamily: 'monospace',
                                    marginBottom: '24px'
                                }}>
                                    v1.0.0-beta
                                </div>

                                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                                    <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                        &copy; 2026 VectorMotion Studio. All rights reserved.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
