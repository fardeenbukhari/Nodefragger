import React, { useState } from 'react';
import { List, Eye, EyeOff, Lock, Unlock, Trash2, Layers2, ChevronDown, ChevronRight } from 'lucide-react';

export default function ObjectsPanel({
    currentFrame,
    currentLayerIndex,
    selectedPathId,
    selectedPathIds,
    onSelectPath,
    onSelectPaths,
    onUpdatePath,
    onRemovePath,
    onLayerSelect
}) {
    const [expandedLayers, setExpandedLayers] = useState(new Set([currentLayerIndex]));

    if (!currentFrame) return null;

    const toggleLayerExpand = (layerIndex) => {
        const newExpanded = new Set(expandedLayers);
        if (newExpanded.has(layerIndex)) {
            newExpanded.delete(layerIndex);
        } else {
            newExpanded.add(layerIndex);
        }
        setExpandedLayers(newExpanded);
    };

    const handleObjectClick = (pathId, event) => {
        if (event.shiftKey) {
            // Multi-select with Shift
            const newSelected = new Set(selectedPathIds);
            if (newSelected.has(pathId)) {
                newSelected.delete(pathId);
            } else {
                newSelected.add(pathId);
            }
            onSelectPaths(newSelected);
            onSelectPath(null); // Clear single selection
        } else {
            // Single select
            onSelectPath(pathId);
            onSelectPaths(new Set()); // Clear multi-selection
        }
    };

    const getObjectName = (path, index) => {
        if (path.stroke?.text) {
            return `Text: ${path.stroke.text.substring(0, 20)}${path.stroke.text.length > 20 ? '...' : ''}`;
        }

        const toolName = {
            'brush': 'Brush',
            'pencil': 'Pencil',
            'pen': 'Pen',
            'circle': 'Circle',
            'rectangle': 'Rectangle',
            'curve': 'Curve',
            'eraser': 'Eraser',
            'text': 'Text'
        }[path.tool] || 'Object';

        return `${toolName} ${index + 1}`;
    };

    const getObjectIcon = (path) => {
        const iconStyle = {
            width: '14px',
            height: '14px',
            opacity: 0.7
        };

        // Return a simple colored square representing the object
        return (
            <div style={{
                width: '14px',
                height: '14px',
                borderRadius: '2px',
                backgroundColor: path.stroke?.color || '#5078ff',
                border: '1px solid rgba(255,255,255,0.2)'
            }} />
        );
    };

    const isObjectSelected = (pathId) => {
        return pathId === selectedPathId || selectedPathIds.has(pathId);
    };

    const togglePathVisibility = (layerIndex, pathId, currentPath) => {
        const newPath = {
            ...currentPath,
            visible: currentPath.visible === false ? true : false
        };
        onUpdatePath(layerIndex, pathId, newPath);
    };

    return (
        <div className="objects-panel animate-fade-in" style={{
            width: '280px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--bg-secondary)',
            borderLeft: '1px solid var(--border-subtle)'
        }}>
            {/* Header */}
            <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                backgroundColor: 'var(--bg-primary)'
            }}>
                <List size={18} className="text-indigo-400" />
                <span style={{ fontWeight: 600, fontSize: '14px' }}>Objects</span>
                <span style={{
                    marginLeft: 'auto',
                    fontSize: '11px',
                    color: 'var(--text-tertiary)',
                    backgroundColor: 'var(--bg-tertiary)',
                    padding: '2px 8px',
                    borderRadius: '10px'
                }}>
                    {currentFrame.layers.reduce((sum, layer) => sum + (layer.paths?.length || 0), 0)}
                </span>
            </div>

            {/* Objects List */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '8px'
            }}>
                {currentFrame.layers.map((layer, layerIndex) => {
                    const isExpanded = expandedLayers.has(layerIndex);
                    const isCurrentLayer = layerIndex === currentLayerIndex;
                    const objectCount = layer.paths?.length || 0;

                    return (
                        <div key={layer.id} style={{ marginBottom: '4px' }}>
                            {/* Layer Header */}
                            <div
                                onClick={() => toggleLayerExpand(layerIndex)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 8px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    backgroundColor: isCurrentLayer ? 'rgba(80, 120, 255, 0.1)' : 'transparent',
                                    border: isCurrentLayer ? '1px solid rgba(80, 120, 255, 0.3)' : '1px solid transparent',
                                    transition: 'all 0.2s ease',
                                    fontSize: '12px',
                                    fontWeight: 500
                                }}
                                onMouseEnter={(e) => {
                                    if (!isCurrentLayer) {
                                        e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isCurrentLayer) {
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                    }
                                }}
                            >
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                <Layers2 size={14} style={{ opacity: 0.7 }} />
                                <span style={{ flex: 1 }}>{layer.name}</span>
                                <span style={{
                                    fontSize: '10px',
                                    color: 'var(--text-tertiary)',
                                    backgroundColor: 'var(--bg-tertiary)',
                                    padding: '1px 6px',
                                    borderRadius: '8px'
                                }}>
                                    {objectCount}
                                </span>
                            </div>

                            {/* Objects in Layer */}
                            {isExpanded && layer.paths && layer.paths.length > 0 && (
                                <div style={{ marginLeft: '20px', marginTop: '4px' }}>
                                    {layer.paths.map((path, pathIndex) => {
                                        const isSelected = isObjectSelected(path.id);
                                        const isVisible = path.visible !== false;

                                        return (
                                            <div
                                                key={path.id}
                                                onClick={(e) => handleObjectClick(path.id, e)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    padding: '6px 8px',
                                                    marginBottom: '2px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    backgroundColor: isSelected ? 'rgba(80, 120, 255, 0.2)' : 'transparent',
                                                    border: isSelected ? '1px solid rgba(80, 120, 255, 0.4)' : '1px solid transparent',
                                                    transition: 'all 0.15s ease',
                                                    fontSize: '11px',
                                                    opacity: isVisible ? 1 : 0.5
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                    }
                                                }}
                                            >
                                                {getObjectIcon(path)}
                                                <span style={{
                                                    flex: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {getObjectName(path, pathIndex)}
                                                </span>

                                                {/* Object Controls */}
                                                <div
                                                    onClick={(e) => e.stopPropagation()}
                                                    style={{ display: 'flex', gap: '2px' }}
                                                >
                                                    <button
                                                        className="btn btn-icon"
                                                        onClick={() => togglePathVisibility(layerIndex, path.id, path)}
                                                        title={isVisible ? 'Hide' : 'Show'}
                                                        style={{
                                                            width: '20px',
                                                            height: '20px',
                                                            padding: '2px',
                                                            opacity: isVisible ? 0.7 : 0.4
                                                        }}
                                                    >
                                                        {isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                                                    </button>
                                                    <button
                                                        className="btn btn-icon"
                                                        onClick={() => onRemovePath(layerIndex, path.id)}
                                                        title="Delete Object"
                                                        style={{
                                                            width: '20px',
                                                            height: '20px',
                                                            padding: '2px',
                                                            color: 'var(--danger)',
                                                            opacity: 0.7
                                                        }}
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {isExpanded && (!layer.paths || layer.paths.length === 0) && (
                                <div style={{
                                    marginLeft: '20px',
                                    marginTop: '4px',
                                    padding: '8px',
                                    fontSize: '11px',
                                    color: 'var(--text-tertiary)',
                                    fontStyle: 'italic'
                                }}>
                                    No objects in this layer
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Footer Info */}
            <div style={{
                padding: '8px 12px',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '10px',
                color: 'var(--text-tertiary)',
                backgroundColor: 'var(--bg-primary)'
            }}>
                <div>💡 Shift+Click to select multiple</div>
                <div style={{ marginTop: '2px' }}>Click to select hidden objects</div>
            </div>
        </div>
    );
}
