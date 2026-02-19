import {
    Brush,
    PenTool,
    PaintBucket,
    Eraser,
    Move,
    CircleDot,
    Route,
    Type,
    Shapes,
    Circle,
    Square,
    Undo,
    Redo
} from 'lucide-react';

export default function ToolsPanel({
    currentTool,
    onToolChange,
    onInsertIcon,
    onUndo,
    onRedo
}) {
    const tools = [
        { id: 'select', icon: Move, label: 'Select (Ctrl+V)' },
        { id: 'brush', icon: Brush, label: 'Brush (Ctrl+B)' },
        { id: 'pen', icon: PenTool, label: 'Pen Tool' },
        { id: 'eraser', icon: Eraser, label: 'Eraser (Ctrl+E)' },
        { id: 'fill', icon: PaintBucket, label: 'Fill Tool' },
        { id: 'circle', icon: Circle, label: 'Circle Shape' },
        { id: 'rectangle', icon: Square, label: 'Rectangle Shape' },
        { id: 'node', icon: CircleDot, label: 'Node Editor (Ctrl+N)' },
        { id: 'curve', icon: Route, label: 'Curve Tool' },
        { id: 'text', icon: Type, label: 'Text Tool (Ctrl+T)' }
    ];

    return (
        <div className="tools-panel animate-fade-in">
            <div className="tools-list">
                {tools.map(tool => {
                    const Icon = tool.icon;
                    return (
                        <button
                            key={tool.id}
                            className={`btn btn-icon ${currentTool === tool.id ? 'active' : ''}`}
                            onClick={() => onToolChange(tool.id)}
                            title={tool.label}
                        >
                            <Icon size={20} />
                        </button>
                    );
                })}

                <div className="separator" style={{ width: '24px', height: '1px', background: 'var(--border-dark)', margin: '8px auto' }} />

                <button
                    className="btn btn-icon"
                    onClick={onInsertIcon}
                    title="Insert Icon"
                >
                    <Shapes size={20} />
                </button>

                <div className="separator" style={{ width: '24px', height: '1px', background: 'var(--border-dark)', margin: '8px auto' }} />

                <button
                    className="btn btn-icon"
                    onClick={onUndo}
                    title="Undo (Ctrl+Z)"
                >
                    <Undo size={16} />
                </button>

                <button
                    className="btn btn-icon"
                    onClick={onRedo}
                    title="Redo (Ctrl+Shift+Z)"
                >
                    <Redo size={16} />
                </button>

            </div>
        </div>
    );
}

