import React, { useState } from 'react';
import {
    X,
    FileJson,
    Image,
    Film,
    FileCode,
    Download,
    Layers,
    FileImage,
    Globe,
    Cpu
} from 'lucide-react';

/**
 * ExportModal Component
 * Provides multiple export options for the project
 */
export default function ExportModal({
    isOpen,
    onClose,
    project,
    currentFrameIndex,
    onExportJSON,
    onExportCurrentFramePNG,
    onExportAllFramesPNG,
    onExportCurrentFrameSVG,
    onExportAllFramesSVG,
    onExportGIF,
    onExportMP4,
    onExportWebM,
    onExportGSAPWebsite,
    onExportRuntimeScene
}) {
    const [selectedResolution, setSelectedResolution] = useState(1080);
    const [exportSettings, setExportSettings] = useState({
        imageFormat: 'png',
        imageQuality: 0.95,
        gifFps: project.fps || 12,
        gifQuality: 'high',
        videoFps: project.fps || 12,
        videoQuality: 'high',
        svgOptimize: true,
        includeMetadata: true
    });

    if (!isOpen) return null;

    const aspect = project.width / project.height;

    const handleExport = (action) => {
        if (action) {
            // Calculate final dimensions based on resolution
            const height = selectedResolution;
            const width = Math.round(height * aspect);

            action({
                ...exportSettings,
                width,
                height
            });
            // Don't close modal automatically - let user export multiple formats
        }
    };

    // Resolution Options
    const resolutions = [
        { label: '360p', val: 360 },
        { label: '720p', val: 720 },
        { label: '1080p (FHD)', val: 1080 },
        { label: '2K (QHD)', val: 1440 },
        { label: '4K (UHD)', val: 2160 },
    ];

    const exportOptions = [
        {
            category: 'Project',
            options: [
                {
                    id: 'json',
                    icon: FileJson,
                    title: 'Export as JSON',
                    description: 'Save complete project file with all frames and layers',
                    action: onExportJSON,
                    color: '#5078ff'
                }
            ]
        },
        {
            category: 'Current Frame',
            options: [
                {
                    id: 'current-png',
                    icon: Image,
                    title: 'Export as PNG',
                    description: 'Export current frame as high-quality PNG image',
                    action: onExportCurrentFramePNG,
                    color: '#4ade80'
                },
                {
                    id: 'current-svg',
                    icon: FileCode,
                    title: 'Export as SVG',
                    description: 'Export current frame as scalable vector graphics',
                    action: onExportCurrentFrameSVG,
                    color: '#f59e0b'
                }
            ]
        },
        {
            category: 'All Frames',
            options: [
                {
                    id: 'sequence-png',
                    icon: Layers,
                    title: 'PNG Sequence',
                    description: `Export all ${project.frames.length} frames as numbered PNG files`,
                    action: onExportAllFramesPNG,
                    color: '#8b5cf6'
                },
                {
                    id: 'sequence-svg',
                    icon: FileCode,
                    title: 'SVG Sequence',
                    description: `Export all ${project.frames.length} frames as SVG files`,
                    action: onExportAllFramesSVG,
                    color: '#ec4899'
                }
            ]
        },
        {
            category: 'Animation',
            options: [
                {
                    id: 'gif',
                    icon: Film,
                    title: 'Export as GIF',
                    description: 'Create animated GIF from all frames',
                    action: onExportGIF,
                    color: '#06b6d4',
                    badge: project.frames.length > 1 ? null : 'Need 2+ frames'
                },
                {
                    id: 'mp4',
                    icon: Film,
                    title: 'Export as MP4',
                    description: 'Create MP4 video (requires browser support)',
                    action: onExportMP4,
                    color: '#f87171',
                    badge: 'Experimental'
                },
                {
                    id: 'webm',
                    icon: Film,
                    title: 'Export as WebM',
                    description: 'Create WebM video (better browser support)',
                    action: onExportWebM,
                    color: '#a78bfa',
                    badge: 'Recommended'
                },
                {
                    id: 'gsap-website',
                    icon: Globe,
                    title: 'GSAP Scroll Website',
                    description: 'Export as interactive website where scrolling runs the animation',
                    action: onExportGSAPWebsite,
                    color: '#f472b6',
                    badge: 'New & Rich'
                },
                {
                    id: 'runtime',
                    icon: Cpu,
                    title: 'NodeFragger Runtime',
                    description: 'Full interactive playback engine with recorded motion support',
                    action: onExportRuntimeScene,
                    color: '#fbbf24',
                    badge: 'Interactive'
                }
            ]
        }
    ];

    return (
        <div
            className="modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                animation: 'fadeIn 0.2s ease-out'
            }}
        >
            <div
                className="glass-panel"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '90%',
                    maxWidth: '700px',
                    maxHeight: '85vh',
                    overflow: 'auto',
                    padding: '24px',
                    animation: 'slideUp 0.3s ease-out'
                }}
            >
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '24px'
                }}>
                    <div>
                        <h2 style={{
                            margin: 0,
                            fontSize: '24px',
                            fontWeight: 600,
                            color: 'var(--text-primary)'
                        }}>
                            Export Options
                        </h2>
                        <p style={{
                            margin: '4px 0 0 0',
                            fontSize: '14px',
                            color: 'var(--text-secondary)'
                        }}>
                            {project.name} • Frame {currentFrameIndex + 1}/{project.frames.length}
                        </p>
                    </div>
                    <button
                        className="btn btn-icon"
                        onClick={onClose}
                        title="Close"
                        style={{ width: '40px', height: '40px' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Video Settings */}
                <div style={{ marginBottom: 24, padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Export Settings
                    </h3>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>Resolution</label>
                            <select
                                value={selectedResolution}
                                onChange={e => setSelectedResolution(Number(e.target.value))}
                                style={{
                                    width: '100%', padding: '10px', borderRadius: 8,
                                    background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: '#fff', fontSize: 14
                                }}
                            >
                                {resolutions.map(r => <option key={r.val} value={r.val}>{r.label}</option>)}
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>Framerate</label>
                            <select
                                value={exportSettings.videoFps}
                                onChange={e => setExportSettings({ ...exportSettings, videoFps: Number(e.target.value), gifFps: Number(e.target.value) })}
                                style={{
                                    width: '100%', padding: '10px', borderRadius: 8,
                                    background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: '#fff', fontSize: 14
                                }}
                            >
                                <option value={12}>12 FPS</option>
                                <option value={24}>24 FPS</option>
                                <option value={30}>30 FPS</option>
                                <option value={60}>60 FPS</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Export Options */}
                {exportOptions.map((category, categoryIndex) => (
                    <div key={categoryIndex} style={{ marginBottom: '24px' }}>
                        <h3 style={{
                            margin: '0 0 12px 0',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            {category.category}
                        </h3>
                        <div style={{
                            display: 'grid',
                            gap: '12px'
                        }}>
                            {category.options.map((option) => {
                                const Icon = option.icon;
                                const isDisabled = option.badge === 'Need 2+ frames' && project.frames.length < 2;

                                return (
                                    <button
                                        key={option.id}
                                        className="export-option-card"
                                        onClick={() => !isDisabled && handleExport(option.action)}
                                        disabled={isDisabled}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '16px',
                                            padding: '16px',
                                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '12px',
                                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s ease',
                                            opacity: isDisabled ? 0.5 : 1,
                                            textAlign: 'left'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isDisabled) {
                                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                                                e.currentTarget.style.borderColor = option.color;
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: '48px',
                                                height: '48px',
                                                borderRadius: '10px',
                                                backgroundColor: `${option.color}20`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0
                                            }}
                                        >
                                            <Icon size={24} style={{ color: option.color }} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                marginBottom: '4px'
                                            }}>
                                                <span style={{
                                                    fontSize: '16px',
                                                    fontWeight: 600,
                                                    color: 'var(--text-primary)'
                                                }}>
                                                    {option.title}
                                                </span>
                                                {option.badge && (
                                                    <span style={{
                                                        fontSize: '11px',
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        backgroundColor: isDisabled ? 'rgba(248, 113, 113, 0.2)' : 'rgba(80, 120, 255, 0.2)',
                                                        color: isDisabled ? '#f87171' : '#5078ff',
                                                        fontWeight: 600
                                                    }}>
                                                        {option.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{
                                                margin: 0,
                                                fontSize: '13px',
                                                color: 'var(--text-secondary)',
                                                lineHeight: '1.4'
                                            }}>
                                                {option.description}
                                            </p>
                                        </div>
                                        <Download size={20} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Footer Info */}
                <div style={{
                    marginTop: '24px',
                    padding: '16px',
                    backgroundColor: 'rgba(80, 120, 255, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(80, 120, 255, 0.2)'
                }}>
                    <p style={{
                        margin: 0,
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                        lineHeight: '1.6'
                    }}>
                        <strong style={{ color: 'var(--accent-primary)' }}>💡 Tip:</strong> For animations,
                        WebM format is recommended for best quality and browser compatibility.
                        If video export doesn't work, try PNG sequence and import into video editing software.
                        GIF is great for quick sharing but has limited colors.
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .export-option-card:active {
                    transform: translateY(0) !important;
                }
            `}</style>
        </div>
    );
}
