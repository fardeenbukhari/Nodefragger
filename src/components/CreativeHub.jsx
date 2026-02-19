import React, { useEffect, useState } from 'react';
import {
    X, Folder, Plus, Trash2, FileText, Clock,
    Layout, Settings, Play, Grid, Star, Search
} from 'lucide-react';
import { getProjectList, deleteProjectFromStorage } from '../utils/project';
import '../styles/creative-hub.css';
import Logo from '../assets/logo.svg';

export default function CreativeHub({
    isOpen,
    onClose,
    onLoadProject,
    onCreateNew,
    currentProjectId
}) {
    const [projects, setProjects] = useState([]);
    const [activeTab, setActiveTab] = useState('projects');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (isOpen) {
            setProjects(getProjectList().sort((a, b) => b.modifiedAt - a.modifiedAt));
        }
    }, [isOpen]);

    const handleDelete = (e, id) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this project?')) {
            deleteProjectFromStorage(id);
            setProjects(prev => prev.filter(p => p.id !== id));
        }
    };

    const filteredProjects = projects.filter(p =>
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        'Untitled Project'.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="hub-overlay" onClick={onClose}>
            <div className="hub-container" onClick={e => e.stopPropagation()}>
                {/* Decorative Orbs */}
                <div className="hub-bg-orb hub-orb-1" />
                <div className="hub-bg-orb hub-orb-2" />

                <button className="hub-close-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                {/* Sidebar */}
                <div className="hub-sidebar">
                    <div className="hub-logo">
                        <img src={Logo} alt="Logo" style={{ width: '32px', height: '32px' }} />
                        <span>NodeFragger</span>
                    </div>

                    <div
                        className={`hub-nav-item ${activeTab === 'projects' ? 'active' : ''}`}
                        onClick={() => setActiveTab('projects')}
                    >
                        <Grid size={20} /> My Projects
                    </div>
                    <div
                        className={`hub-nav-item ${activeTab === 'templates' ? 'active' : ''}`}
                        onClick={() => setActiveTab('templates')}
                    >
                        <Star size={20} /> Templates
                    </div>
                    <div
                        className={`hub-nav-item ${activeTab === 'tutorials' ? 'active' : ''}`}
                        onClick={() => setActiveTab('tutorials')}
                    >
                        <Play size={20} /> Tutorials
                    </div>
                </div>

                {/* Main Content */}
                <div className="hub-grid">
                    <div className="hub-header">
                        <h1 className="hub-title">
                            {activeTab === 'projects' && 'Recent Projects'}
                            {activeTab === 'templates' && 'Start from Template'}
                            {activeTab === 'tutorials' && 'Learn NodeFragger'}
                        </h1>

                        {activeTab === 'projects' && (
                            <div style={{ position: 'relative' }}>
                                <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--hub-text-secondary)' }} />
                                <input
                                    type="text"
                                    placeholder="Search projects..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        padding: '10px 10px 10px 40px',
                                        borderRadius: '8px',
                                        border: '1px solid var(--hub-border)',
                                        background: '#f4f4f5',
                                        color: 'var(--hub-text-primary)',
                                        outline: 'none',
                                        minWidth: '240px'
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="hub-content-container">
                        {activeTab === 'projects' && (
                            <>
                                <div
                                    className="hub-card hub-card-new"
                                    onClick={() => { onCreateNew(); onClose(); }}
                                >
                                    <div style={{
                                        width: 64, height: 64, borderRadius: '50%', background: 'var(--hub-accent)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        boxShadow: '0 8px 16px var(--hub-accent-glow)'
                                    }}>
                                        <Plus size={32} color="#fff" />
                                    </div>
                                    <span style={{ fontWeight: 600, fontSize: 18, color: 'var(--hub-text-primary)' }}>New Empty Project</span>
                                </div>

                                {filteredProjects.map(p => (
                                    <div
                                        key={p.id}
                                        className="hub-card"
                                        onClick={() => { onLoadProject(p.id); onClose(); }}
                                        style={p.id === currentProjectId ? { borderColor: 'var(--hub-accent)' } : {}}
                                    >
                                        <div className="hub-card-actions">
                                            <button
                                                className="hub-btn-icon"
                                                onClick={(e) => handleDelete(e, p.id)}
                                                title="Delete Project"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        <div className="hub-card-icon">
                                            {/* Generating a pseudo-preview based on ID/Name hash or just a placeholder */}
                                            <FileText size={24} color={p.id === currentProjectId ? 'var(--hub-accent)' : 'var(--hub-text-secondary)'} />
                                        </div>

                                        <div style={{ marginTop: 'auto' }}>
                                            <div className="hub-card-title">{p.name || 'Untitled Project'}</div>
                                            <div className="hub-card-meta">
                                                <Clock size={12} />
                                                {new Date(p.modifiedAt).toLocaleDateString()}
                                                <span style={{ margin: '0 6px' }}>•</span>
                                                {p.frameCount || 1} Frames
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}

                        {activeTab === 'templates' && (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--hub-text-secondary)', padding: 40 }}>
                                <Star size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
                                <h3>Templates Coming Soon</h3>
                                <p>We are crafting some amazing templates for you.</p>
                            </div>
                        )}
                        {activeTab === 'tutorials' && (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--hub-text-secondary)', padding: 40 }}>
                                <Play size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
                                <h3>Video Tutorials</h3>
                                <p>Learn how to master vector animation and rigging.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
