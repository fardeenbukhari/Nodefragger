import React, { useState, useEffect } from 'react';
import { Search, X, Loader, Download } from 'lucide-react';

export default function IconLibrary({ isOpen, onClose, onSelectIcon }) {
    const [query, setQuery] = useState('star');
    const [icons, setIcons] = useState([]);
    const [loading, setLoading] = useState(false);

    // Search icons using Iconify API
    const searchIcons = async (searchQuery) => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        try {
            // Searching specifically in standard sets to avoid garbage
            const limit = 50;
            const resp = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(searchQuery)}&limit=${limit}`);
            const data = await resp.json();
            if (data && data.icons) {
                setIcons(data.icons);
            } else {
                setIcons([]);
            }
        } catch (e) {
            console.error("Failed to fetch icons", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            searchIcons(query);
        }
    }, [isOpen]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            searchIcons(query);
        }
    };

    const handleIconClick = async (iconName) => {
        // Fetch SVG code
        try {
            const [prefix, name] = iconName.split(':');
            const resp = await fetch(`https://api.iconify.design/${prefix}/${name}.svg`);
            const svgContent = await resp.text();
            onSelectIcon(svgContent);
            onClose();
        } catch (e) {
            console.error("Failed to load icon svg", e);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal glass-panel" style={{ width: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div className="modal-header">
                    <h3>Icon Library</h3>
                    <button onClick={onClose} className="btn-icon"><X size={20} /></button>
                </div>

                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
                    <div className="search-box" style={{ display: 'flex', gap: '8px' }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Search icons (e.g. cat, arrow, user)..."
                                className="input-field"
                                style={{ paddingLeft: '32px', width: '100%' }}
                                autoFocus
                            />
                        </div>
                        <button onClick={() => searchIcons(query)} className="btn btn-primary">
                            Search
                        </button>
                    </div>

                    <div className="icon-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
                        gap: '12px',
                        overflowY: 'auto',
                        padding: '4px',
                        flex: 1,
                        minHeight: '300px'
                    }}>
                        {loading ? (
                            <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'center', padding: '40px' }}>
                                <Loader className="spin" />
                            </div>
                        ) : icons.length > 0 ? (
                            icons.map(icon => (
                                <button
                                    key={icon}
                                    onClick={() => handleIconClick(icon)}
                                    className="icon-item"
                                    title={icon}
                                    style={{
                                        aspectRatio: '1',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'var(--bg-secondary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        padding: '10px'
                                    }}
                                >
                                    <img
                                        src={`https://api.iconify.design/${icon}.svg?color=white`}
                                        alt={icon}
                                        style={{ width: '100%', height: '100%', filter: 'invert(1) grayscale(1)' }} // Simple filter to make black icons white-ish in dark mode if needed
                                    />
                                </button>
                            ))
                        ) : (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', opacity: 0.5, padding: '20px' }}>
                                No icons found
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
