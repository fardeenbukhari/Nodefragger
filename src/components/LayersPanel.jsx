import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Unlock, Copy, Trash2, Plus, Layers, ArrowUp, ArrowDown, ChevronsUp, ChevronsDown, Merge } from 'lucide-react';

export default function LayersPanel({
    layers,
    currentLayerIndex,
    onLayerSelect,
    onLayerToggleVisibility,
    onLayerToggleLock,
    onLayerDuplicate,
    onLayerDelete,
    onLayerAdd,
    onLayerReorder,
    onLayerMergeDown,

    onLayerMergeSelected,
    hideHeader = false
}) {
    const [selectedLayers, setSelectedLayers] = useState(new Set([currentLayerIndex]));

    // Handle layer selection with Shift support
    const handleLayerClick = (index, event) => {
        if (event.shiftKey) {
            // Shift+Click: Toggle selection
            const newSelected = new Set(selectedLayers);
            if (newSelected.has(index)) {
                newSelected.delete(index);
            } else {
                newSelected.add(index);
            }
            setSelectedLayers(newSelected);
        } else {
            // Normal click: Select single layer
            setSelectedLayers(new Set([index]));
            onLayerSelect(index);
        }
    };

    // Merge selected layers
    const handleMergeSelected = () => {
        if (selectedLayers.size < 2) {
            alert('Please select at least 2 layers to merge (use Shift+Click)');
            return;
        }

        const indices = Array.from(selectedLayers).sort((a, b) => b - a); // Sort descending
        onLayerMergeSelected(indices);
        setSelectedLayers(new Set([Math.min(...indices)]));
    };
    const handleDragStart = (e, index) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', index);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, targetIndex) => {
        e.preventDefault();
        const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));
        if (sourceIndex !== targetIndex) {
            onLayerReorder(sourceIndex, targetIndex);
        }
    };

    return (
        <div className={hideHeader ? "layers-embedded" : "layers-panel animate-fade-in"}>
            {!hideHeader && (
                <div className="layers-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Layers size={18} className="text-indigo-400" /> Layers
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {selectedLayers.size > 1 && (
                            <button
                                className="btn btn-icon"
                                onClick={handleMergeSelected}
                                title={`Merge ${selectedLayers.size} Selected Layers`}
                                style={{
                                    width: '28px',
                                    height: '28px',
                                    backgroundColor: 'var(--accent-primary)',
                                    color: 'white'
                                }}
                            >
                                <Merge size={14} />
                            </button>
                        )}
                        <button
                            className="btn btn-icon"
                            onClick={onLayerAdd}
                            title="Add Layer"
                            style={{ width: '28px', height: '28px' }}
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                </div>
            )}

            <div className="layers-list" style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                {layers.map((layer, index) => (
                    <div
                        key={layer.id}
                        className={`layer-item ${currentLayerIndex === index ? 'active' : ''
                            } ${selectedLayers.has(index) && selectedLayers.size > 1 ? 'selected' : ''
                            }`}
                        onClick={(e) => handleLayerClick(index, e)}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, index)}
                    >
                        <div className="layer-thumbnail">
                            {/* Thumbnail preview would go here */}
                            <div style={{
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(135deg, rgba(80, 120, 255, 0.2), rgba(80, 120, 255, 0.05))',
                                borderRadius: '4px'
                            }} />
                        </div>

                        <div className="layer-info">
                            <div className="layer-name">{layer.name}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                                {layer.paths?.length || 0} strokes
                            </div>
                        </div>

                        <div className="layer-controls" onClick={(e) => e.stopPropagation()}>
                            <button
                                className="btn btn-icon"
                                onClick={() => onLayerToggleVisibility(index)}
                                title={layer.visible ? 'Hide' : 'Show'}
                                style={{ width: '28px', height: '28px', opacity: layer.visible ? 1 : 0.4 }}
                            >
                                {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                            </button>

                            <button
                                className="btn btn-icon"
                                onClick={() => onLayerToggleLock(index)}
                                title={layer.locked ? 'Unlock' : 'Lock'}
                                style={{ width: '28px', height: '28px', opacity: layer.locked ? 1 : 0.4 }}
                            >
                                {layer.locked ? <Lock size={14} /> : <Unlock size={14} />}
                            </button>

                            <button
                                className="btn btn-icon"
                                onClick={() => onLayerDuplicate(index)}
                                title="Duplicate Layer"
                                style={{ width: '28px', height: '28px' }}
                            >
                                <Copy size={14} />
                            </button>

                            {index < layers.length - 1 && (
                                <button
                                    className="btn btn-icon"
                                    onClick={() => onLayerMergeDown(index)}
                                    title="Merge Down"
                                    style={{ width: '28px', height: '28px', color: 'var(--accent-primary)' }}
                                >
                                    <Layers size={14} />
                                </button>
                            )}

                            {layers.length > 1 && (
                                <button
                                    className="btn btn-icon"
                                    onClick={() => onLayerDelete(index)}
                                    title="Delete Layer"
                                    style={{ width: '28px', height: '28px', color: 'var(--danger)' }}
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>


            {/* Layer Ordering Footer */}
            <div className="layers-footer" style={{
                padding: '8px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '4px'
            }}>
                <button
                    className="btn btn-icon"
                    onClick={() => onLayerReorder(currentLayerIndex, layers.length - 1)}
                    disabled={currentLayerIndex >= layers.length - 1}
                    title="Bring to Front"
                    style={{ flex: 1, height: '32px' }}
                >
                    <ChevronsUp size={16} />
                </button>
                <button
                    className="btn btn-icon"
                    onClick={() => onLayerReorder(currentLayerIndex, currentLayerIndex + 1)}
                    disabled={currentLayerIndex >= layers.length - 1}
                    title="Bring Forward"
                    style={{ flex: 1, height: '32px' }}
                >
                    <ArrowUp size={16} />
                </button>
                <button
                    className="btn btn-icon"
                    onClick={() => onLayerReorder(currentLayerIndex, currentLayerIndex - 1)}
                    disabled={currentLayerIndex <= 0}
                    title="Send Backward"
                    style={{ flex: 1, height: '32px' }}
                >
                    <ArrowDown size={16} />
                </button>
                <button
                    className="btn btn-icon"
                    onClick={() => onLayerReorder(currentLayerIndex, 0)}
                    disabled={currentLayerIndex <= 0}
                    title="Send to Back"
                    style={{ flex: 1, height: '32px' }}
                >
                    <ChevronsDown size={16} />
                </button>
            </div>
        </div >
    );
}
