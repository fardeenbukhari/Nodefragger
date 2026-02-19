import React, { useEffect, useState } from 'react';
import { X, Folder, Plus, Trash2, FileText, Clock } from 'lucide-react';
import { getProjectList, deleteProjectFromStorage } from '../utils/project';
import ConfirmDialog from './ConfirmDialog';

export default function ProjectsModal({
    isOpen,
    onClose,
    onLoadProject,
    onCreateNew,
    currentProjectId
}) {
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        if (isOpen) {
            setProjects(getProjectList().sort((a, b) => b.modifiedAt - a.modifiedAt));
        }
    }, [isOpen]);

    const [confirmState, setConfirmState] = useState({
        isOpen: false, title: '', message: '', onConfirm: () => { }
    });

    const handleDelete = (e, id) => {
        e.stopPropagation();
        setConfirmState({
            isOpen: true,
            title: 'Delete Notebook',
            message: 'Are you sure you want to delete this project? This cannot be undone.',
            onConfirm: () => {
                deleteProjectFromStorage(id);
                setProjects(prev => prev.filter(p => p.id !== id));
            }
        });
    }

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-overlay" style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }} onClick={onClose}>
                <div className="glass-panel modal-content" style={{
                    width: 600, maxHeight: '80vh', display: 'flex', flexDirection: 'column',
                    background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12
                }} onClick={e => e.stopPropagation()}>
                    <div className="modal-header" style={{
                        padding: '16px 20px', borderBottom: '1px solid var(--border-color)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center' }}>
                            <Folder size={20} style={{ marginRight: 8, color: 'var(--accent-primary)' }} /> Projects
                        </h2>
                        <button className="btn btn-icon" onClick={onClose}><X size={20} /></button>
                    </div>

                    <div className="projects-list" style={{ overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <button className="btn btn-primary" onClick={() => { onCreateNew(); onClose(); }} style={{
                            justifyContent: 'center', padding: '12px 24px', background: 'var(--accent-primary)', color: '#fff', fontWeight: 600
                        }}>
                            <Plus size={18} style={{ marginRight: 8 }} /> Create New Notebook
                        </button>

                        <div style={{ height: 1, background: 'var(--border-color)', margin: '4px 0' }} />

                        {projects.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-tertiary)' }}>No saved projects</div>}

                        {projects.map(p => (
                            <div key={p.id} className="project-item" onClick={() => { onLoadProject(p.id); onClose(); }}
                                style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '12px 16px', borderRadius: 8,
                                    background: p.id === currentProjectId ? ('rgba(0, 0, 0, 0.05)') : 'rgba(0,0,0,0.02)',
                                    border: '1px solid ' + (p.id === currentProjectId ? 'var(--accent-primary)' : 'var(--border-color)'),
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.05)'}
                                onMouseLeave={e => e.currentTarget.style.background = p.id === currentProjectId ? 'rgba(0, 0, 0, 0.05)' : 'rgba(0,0,0,0.02)'}
                            >
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text-primary)' }}>{p.name || 'Untitled Project'}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4, display: 'flex', gap: 12 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FileText size={12} /> {p.frameCount || 1} Frames</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {new Date(p.modifiedAt).toLocaleDateString()} {new Date(p.modifiedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    {p.id === currentProjectId && <span style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 600 }}>Active</span>}
                                    {p.id !== currentProjectId && (
                                        <button className="btn btn-icon" onClick={(e) => handleDelete(e, p.id)}
                                            style={{ color: 'var(--text-tertiary)', padding: 6 }}
                                            onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
                                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}
                                            title="Delete Project"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                isOpen={confirmState.isOpen}
                title={confirmState.title}
                message={confirmState.message}
                onConfirm={confirmState.onConfirm}
                onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
            />
        </>
    );
}
