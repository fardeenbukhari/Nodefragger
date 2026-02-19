import React from 'react';

export default function ConfirmDialog({
    isOpen, title, message, onConfirm, onCancel,
    showCancel = true,
    confirmLabel = 'Confirm'
}) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={onCancel}>
            <div className="glass-panel modal-content" style={{
                width: 400, padding: 24, borderRadius: 12,
                background: 'var(--bg-panel)', border: '1px solid var(--border-color)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                animation: 'fadeIn 0.2s ease'
            }} onClick={e => e.stopPropagation()}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: 18, color: 'var(--text-primary)' }}>{title || 'Confirm Action'}</h3>
                <p style={{ margin: '0 0 24px 0', color: 'var(--text-primary)', lineHeight: 1.5, opacity: 0.9 }}>
                    {message || 'Are you sure you want to proceed?'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    {showCancel && (
                        <button className="btn" onClick={onCancel} style={{
                            padding: '8px 16px',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            background: 'transparent'
                        }}>
                            Cancel
                        </button>
                    )}
                    <button className="btn" onClick={() => { onConfirm && onConfirm(); onCancel(); }} style={{
                        padding: '8px 24px', background: 'var(--accent-primary)', color: '#000', border: 'none', fontWeight: 600
                    }}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
