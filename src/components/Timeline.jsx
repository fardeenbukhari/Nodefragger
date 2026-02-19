import React from 'react';
import { Plus, Copy, Trash2, XCircle, ChevronLeft, ChevronRight, Repeat, Sparkles, Play, Pause, Eraser, Camera, Activity } from 'lucide-react';

export default function Timeline({
    frames,
    currentFrameIndex,
    onFrameSelect,
    onFrameAdd,
    onFrameDuplicate,
    onFrameDelete,
    onFrameReorder,
    onClearAllFrames,
    fps,
    onPreviousFrame,
    onNextFrame,
    onDuplicateLastTwo,
    onSmartMorph,
    isPlaying,
    isCameraLocked,
    onTogglePlay,
    onClearFramesRight,
    onBakeTracks
}) {
    const scrollContainerRef = React.useRef(null);
    const [draggedFrameIndex, setDraggedFrameIndex] = React.useState(null);
    const [dragOverFrameIndex, setDragOverFrameIndex] = React.useState(null);

    React.useEffect(() => {
        // Auto-scroll to current frame
        if (scrollContainerRef.current) {
            const frameElement = scrollContainerRef.current.children[currentFrameIndex];
            if (frameElement) {
                // Use 'auto' (instant) scroll during playback to prevent lag/jumping
                // Use 'smooth' only for manual navigation
                const behavior = isPlaying ? 'auto' : 'smooth';
                frameElement.scrollIntoView({ behavior, block: 'nearest', inline: 'center' });
            }
        }
    }, [currentFrameIndex, isPlaying]);

    const [frameWidth, setFrameWidth] = React.useState(80);

    const handleWheel = (e) => {
        // Zoom with Alt + Wheel
        if (e.altKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -5 : 5; // Zoom Step
            setFrameWidth(prev => Math.max(30, Math.min(300, prev + delta)));
            return;
        }

        // Horizontal Scroll with Wheel (standard)
        if (!e.altKey) {
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollLeft += e.deltaY;
            }
        }
    };

    const handleDragStart = (e, index) => {
        setDraggedFrameIndex(index);
        e.dataTransfer.effectAllowed = 'move';
        // Add a class for styling while dragging
        e.target.classList.add('dragging');
    };

    const handleDragOver = (e, index) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverFrameIndex !== index) {
            setDragOverFrameIndex(index);
        }
    };

    const handleDragEnd = (e) => {
        setDraggedFrameIndex(null);
        setDragOverFrameIndex(null);
        e.target.classList.remove('dragging');
    };

    const handleDrop = (e, targetIndex) => {
        e.preventDefault();
        if (draggedFrameIndex !== null && draggedFrameIndex !== targetIndex) {
            onFrameReorder(draggedFrameIndex, targetIndex);
        }
        setDraggedFrameIndex(null);
        setDragOverFrameIndex(null);
    };

    return (
        <div className="timeline">
            <div className="timeline-controls">
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                        className="btn btn-icon"
                        onClick={onPreviousFrame}
                        tabIndex="-1"
                        title="Previous Frame (<)"
                        style={{ width: '24px', height: '24px', padding: 0 }}
                    >
                        <ChevronLeft size={14} />
                    </button>

                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500, margin: '0 8px', minWidth: '85px', textAlign: 'center' }}>
                        Frame {currentFrameIndex + 1} / {frames.length}
                    </span>

                    <button
                        className="btn btn-icon"
                        onClick={onNextFrame}
                        tabIndex="-1"
                        title="Next Frame (>)"
                        style={{ width: '24px', height: '24px', padding: 0 }}
                    >
                        <ChevronRight size={14} />
                    </button>

                    <div style={{ width: '1px', height: '16px', background: 'var(--border-color)', margin: '0 8px' }} />

                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                        {fps} FPS
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        className="btn btn-icon"
                        onClick={onFrameAdd}
                        tabIndex="-1"
                        title="Add Frame"
                        style={{ width: '32px', height: '32px' }}
                    >
                        <Plus size={16} />
                    </button>

                    <button
                        className="btn btn-icon"
                        onClick={() => onFrameDuplicate(currentFrameIndex)}
                        tabIndex="-1"
                        title="Duplicate Frame"
                        style={{ width: '32px', height: '32px' }}
                    >
                        <Copy size={16} />
                    </button>


                    <button
                        className="btn btn-icon"
                        onClick={onSmartMorph}
                        tabIndex="-1"
                        title="Smart Morph (Auto-Generate In-Betweens)"
                        style={{ width: '32px', height: '32px', color: 'var(--text-primary)' }}
                    >
                        <Sparkles size={16} />
                    </button>

                    {frames[currentFrameIndex]?.animationTracks && Object.keys(frames[currentFrameIndex].animationTracks).length > 0 && (
                        <button
                            className="btn btn-icon"
                            onClick={onBakeTracks}
                            tabIndex="-1"
                            title="Bake Recorded Animation to Frames"
                            style={{ width: '32px', height: '32px', color: '#5078ff' }}
                        >
                            <Activity size={16} />
                        </button>
                    )}

                    <button
                        className="btn btn-icon"
                        onClick={onTogglePlay}
                        tabIndex="-1"
                        title={isPlaying ? "Pause (Spacebar)" : "Play (Spacebar)"}
                        style={{ width: '32px', height: '32px', color: isPlaying ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
                    >
                        {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                    </button>

                    <button
                        className="btn btn-icon"
                        onClick={() => onFrameDelete(currentFrameIndex)}
                        tabIndex="-1"
                        title={frames.length > 1 ? "Delete Frame" : "Clear Frame"}
                        style={{ width: '32px', height: '32px', color: 'var(--danger)' }}
                    >
                        <Trash2 size={16} />
                    </button>

                    {frames.length > 1 && (
                        <button
                            className="btn btn-icon"
                            onClick={() => {
                                onClearAllFrames();
                            }}
                            tabIndex="-1"
                            title="Clear All Frames (Reset Project)"
                            style={{
                                width: '32px',
                                height: '32px',
                                color: 'var(--danger)',
                                marginLeft: '8px'
                            }}
                        >
                            <XCircle size={16} />
                        </button>
                    )}

                    <button
                        className="btn btn-icon"
                        onClick={onClearFramesRight}
                        tabIndex="-1"
                        title="Clear All Frames to the Right"
                        disabled={frames.length <= 1}
                        style={{
                            width: '32px',
                            height: '32px',
                            color: frames.length > 1 ? 'var(--danger)' : 'var(--text-tertiary)',
                            opacity: frames.length > 1 ? 1 : 0.5,
                            cursor: frames.length > 1 ? 'pointer' : 'not-allowed'
                        }}
                    >
                        <Eraser size={16} />
                    </button>
                </div>
            </div>

            <div
                className="timeline-frames"
                ref={scrollContainerRef}
                onWheel={handleWheel}
            >
                {frames.map((frame, index) => (
                    <div
                        key={frame.id}
                        className={`frame-item ${currentFrameIndex === index ? 'active' : ''} ${dragOverFrameIndex === index ? 'drag-over' : ''}`}
                        onClick={() => onFrameSelect(index)}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        onDrop={(e) => handleDrop(e, index)}
                        style={{
                            minWidth: `${frameWidth}px`,
                            width: `${frameWidth}px`,
                            cursor: 'grab',
                            opacity: draggedFrameIndex === index ? 0.4 : 1,
                            borderLeft: dragOverFrameIndex === index && draggedFrameIndex > index ? '2px solid var(--accent-primary)' : 'none',
                            borderRight: dragOverFrameIndex === index && draggedFrameIndex < index ? '2px solid var(--accent-primary)' : 'none',
                        }}
                    >
                        {/* Frame thumbnail preview */}
                        <div style={{
                            width: '100%',
                            height: '100%',
                            background: 'linear-gradient(135deg, var(--bg-secondary), transparent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-tertiary)',
                            fontSize: '24px',
                            fontWeight: 300,
                            pointerEvents: 'none'
                        }}>
                            {/* Placeholder - actual frame rendering would go here */}
                        </div>

                        {/* Morph Indicator */}
                        {frame.isMorphed && (
                            <div style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '16px',
                                height: '16px',
                                background: 'var(--text-primary)', // Black
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                                zIndex: 2
                            }} title="Morphed Frame">
                                <Sparkles size={10} color="#fff" />
                            </div>
                        )}
                        {/* Animation Track Indicator */}
                        {frame.animationTracks && Object.keys(frame.animationTracks).length > 0 && (
                            <div style={{
                                position: 'absolute',
                                bottom: '4px',
                                right: '4px',
                                width: '16px',
                                height: '16px',
                                background: '#5078ff',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                                zIndex: 2
                            }} title="Recorded Animation Track">
                                <Activity size={10} color="#fff" />
                            </div>
                        )}
                        {/* Camera Indicator */}
                        {frame.camera && (
                            <div style={{
                                position: 'absolute',
                                top: '4px',
                                left: '4px',
                                width: '16px',
                                height: '16px',
                                background: 'rgba(34, 197, 94, 0.9)', // Green
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                                zIndex: 2,
                                // Dim if this is NOT currently being auto-updated
                                opacity: (isCameraLocked && currentFrameIndex === index) ? 1 : 0.4,
                                transition: 'opacity 0.2s ease'
                            }} title={isCameraLocked && currentFrameIndex === index ? "Camera Locked (Recording)" : "Saved Camera Position"}>
                                <Camera size={10} color="#fff" />
                            </div>
                        )}
                        <div className="frame-number">{index + 1}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
