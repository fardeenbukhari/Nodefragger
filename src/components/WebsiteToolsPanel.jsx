import React, { useState } from 'react';
import { Globe, Plus, Trash2, ExternalLink } from 'lucide-react';

/**
 * WebsiteToolsPanel Component
 * Dedicated panel for managing web-export specific features like GSAP triggers.
 */
export default function WebsiteToolsPanel({
    isOpen,
    onClose,
    project,
    onAddTrigger,
    onRemoveTrigger,
    onExportGSAP
}) {
    if (!isOpen) return null;

    const triggers = project?.scrollTriggers || [];

    return (
        <div
            className="skeuo-panel animate-slide-up"
            style={{
                position: 'fixed',
                right: '16px',
                top: '320px', // Below Animation Settings
                width: '300px',
                zIndex: 30,
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '400px',
                overflow: 'hidden'
            }}
        >
            <div style={{
                padding: '16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(0,0,0,0.1)'
            }}>
                <h3 style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: 'var(--text-secondary)'
                }}>
                    <Globe size={16} />
                    Website Tools
                </h3>
                <button
                    className="btn btn-icon"
                    onClick={onClose}
                    style={{ width: '24px', height: '24px' }}
                >
                    ×
                </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                <div style={{ marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '8px' }}>
                        GSAP Scroll Triggers
                    </h4>

                    <button
                        className="btn btn-primary"
                        onClick={onAddTrigger}
                        style={{ width: '100%', gap: '8px', fontSize: '13px', marginBottom: '12px' }}
                    >
                        <Plus size={16} />
                        Add Scroll Trigger
                    </button>

                    {triggers.length === 0 ? (
                        <div style={{
                            padding: '20px',
                            textAlign: 'center',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: '8px',
                            border: '1px dashed var(--border-subtle)',
                            fontSize: '12px',
                            color: 'var(--text-tertiary)'
                        }}>
                            No triggers defined for this project.
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {triggers.map((trigger, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        background: 'var(--bg-panel-light)',
                                        border: '1px solid var(--border-subtle)',
                                        borderRadius: '8px',
                                        padding: '10px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '4px'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--accent-primary)' }}>
                                            Frame {trigger.frame}
                                        </span>
                                        <button
                                            onClick={() => onRemoveTrigger(idx)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                color: 'var(--danger)',
                                                cursor: 'pointer',
                                                padding: '4px'
                                            }}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        {trigger.message}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
                    <button
                        className="btn"
                        onClick={onExportGSAP}
                        style={{ width: '100%', gap: '8px', justifyContent: 'center' }}
                    >
                        <ExternalLink size={16} />
                        Preview Website Export
                    </button>
                    <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '8px', textAlign: 'center' }}>
                        Export your animation as an interactive scroll-triggered website using GSAP.
                    </p>
                </div>
            </div>
        </div>
    );
}
