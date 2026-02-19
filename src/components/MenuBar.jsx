import React, { useState, useRef, useEffect } from 'react';
import {
    FileText, FolderOpen, Save, Download, Settings,
    Undo, Redo, Magnet, Play, Pause, Route, Sparkles,
    ChevronDown, Layout, Activity, RotateCw, Maximize2, Lock, Copy, Globe
} from 'lucide-react';
import Logo from '../assets/logo.svg';

export default function MenuBar({
    onNewProject,
    onOpenProjects,
    onSave,
    onImport,
    onExport,
    onUndo,
    onRedo,
    onDuplicateFrame,
    canUndo,
    canRedo,
    onOpenSettings,
    isSnappingEnabled,
    onToggleSnapping,
    isPlaying,
    onTogglePlay,
    onSmartMorph,
    onFollowPathClick,
    onPickOrigin,
    onToggleMotionTrails,
    showMotionTrails,
    isCameraLocked,
    onToggleCameraLock,
    onToggleWebsiteTools
}) {
    const [activeMenu, setActiveMenu] = useState(null);
    const menuRef = useRef(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setActiveMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const menus = [
        {
            id: 'file',
            label: 'File',
            items: [
                { label: 'New Project', icon: FileText, action: onNewProject },
                { label: 'Creative Hub...', icon: FolderOpen, action: onOpenProjects },
                { type: 'separator' },
                { label: 'Save', icon: Save, shortcut: 'Ctrl+S', action: onSave },
                { label: 'Import (.far)', icon: FolderOpen, action: onImport },
                { type: 'separator' },
                { label: 'Website Tools', icon: Globe, action: onToggleWebsiteTools },
                { label: 'Export...', icon: Download, action: onExport }
            ]
        },
        {
            id: 'edit',
            label: 'Edit',
            items: [
                { label: 'Undo', icon: Undo, shortcut: 'Ctrl+Z', action: onUndo, disabled: !canUndo },
                { label: 'Redo', icon: Redo, shortcut: 'Ctrl+Shift+Z', action: onRedo, disabled: !canRedo },
                { type: 'separator' },
                { label: 'Preferences', icon: Settings, action: onOpenSettings }
            ]
        },

        {
            id: 'animation',
            label: 'Animation',
            items: [
                { label: 'Smart Morph', icon: Sparkles, action: onSmartMorph },
                { label: 'Follow Path', icon: Route, action: onFollowPathClick },
                { label: 'Set Rotation Origin', icon: RotateCw, action: onPickOrigin },
            ]
        },
        {
            id: 'view',
            label: 'View',
            items: [
                { label: `Snapping: ${isSnappingEnabled ? 'On' : 'Off'}`, icon: Magnet, action: onToggleSnapping },
                { label: `Motion Trails: ${showMotionTrails ? 'On' : 'Off'}`, icon: Activity, action: onToggleMotionTrails },
                { type: 'separator' },

                { label: `Lock View to Camera: ${isCameraLocked ? 'On' : 'Off'}`, icon: Lock, action: onToggleCameraLock }
            ]
        },
    ];



    return (
        <div className="menu-bar" ref={menuRef}>
            <div className="menu-logo-area">
                <img src={Logo} alt="Logo" style={{ width: '24px', height: '24px' }} />
                <span>NodeFragger</span>
            </div>

            {menus.map(menu => (
                <div key={menu.id} style={{ position: 'relative' }}>
                    <button
                        className={`menu-btn ${activeMenu === menu.id ? 'active' : ''}`}
                        onClick={() => setActiveMenu(activeMenu === menu.id ? null : menu.id)}
                        onMouseEnter={() => activeMenu && setActiveMenu(menu.id)}
                    >
                        {menu.label}
                    </button>

                    {activeMenu === menu.id && (
                        <div className="dropdown-menu skeuo-panel">
                            {menu.items.map((item, idx) => {
                                if (item.type === 'separator') {
                                    return <div key={idx} style={{ height: '1px', background: 'var(--border-dark)', margin: '4px 8px' }} />;
                                }
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            if (!item.disabled) {
                                                item.action && item.action();
                                                setActiveMenu(null);
                                            }
                                        }}
                                        disabled={item.disabled}
                                        className="dropdown-item"
                                    >
                                        {Icon && <Icon size={14} style={{ marginRight: '8px', opacity: 0.8 }} />}
                                        <span style={{ flex: 1 }}>{item.label}</span>
                                        {item.shortcut && <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginLeft: '12px' }}>{item.shortcut}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}



// Add some CSS for hover effects within the component file context usually handled by CSS,
// but here we can rely on standard classNames if they exist or inline styles with hover state logic
// (which is hard in inline).
// Ideally, we add a class to index.css for .dropdown-item:hover
