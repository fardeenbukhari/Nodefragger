import React, { useState, useRef, useEffect } from 'react';
import { Link2, RotateCw, Move, Trash2 } from 'lucide-react';

/**
 * BoneRigger Component
 * Implements bone/armature system for node-based rigging
 * Similar to Blender's bone system with parent-child relationships and rotation
 */
export default function BoneRigger({
    currentFrame,
    currentLayerIndex,
    selectedPathId,
    onUpdatePath,
    viewTransform,
    isActive
}) {
    const [bones, setBones] = useState([]); // Array of bone objects
    const [selectedBone, setSelectedBone] = useState(null);
    const [rotationMode, setRotationMode] = useState(false);
    const [rotationAngle, setRotationAngle] = useState(0);
    const canvasRef = useRef(null);

    // Get the selected path
    const getSelectedPath = () => {
        if (!currentFrame || !selectedPathId) return null;
        const layer = currentFrame.layers?.[currentLayerIndex];
        if (!layer) return null;
        return layer.paths.find(p => p.id === selectedPathId) || null;
    };

    // Create bone from two selected nodes
    const createBone = (nodeIndex1, nodeIndex2, parentBoneId = null) => {
        const selectedPath = getSelectedPath();
        if (!selectedPath) return null;

        const point1 = selectedPath.points[nodeIndex1];
        const point2 = selectedPath.points[nodeIndex2];

        const bone = {
            id: `bone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            pathId: selectedPathId,
            startNodeIndex: nodeIndex1,
            endNodeIndex: nodeIndex2,
            parentBoneId: parentBoneId,
            childBoneIds: [],
            rotation: 0,
            length: Math.sqrt(
                Math.pow(point2.x - point1.x, 2) +
                Math.pow(point2.y - point1.y, 2)
            ),
            angle: Math.atan2(point2.y - point1.y, point2.x - point1.x)
        };

        return bone;
    };

    // Add bone to the rig
    const handleAddBone = (nodeIndex1, nodeIndex2) => {
        const bone = createBone(nodeIndex1, nodeIndex2);
        if (!bone) return;

        // Check if this bone should be a child of an existing bone
        const parentBone = bones.find(b => b.endNodeIndex === nodeIndex1);
        if (parentBone) {
            bone.parentBoneId = parentBone.id;
            parentBone.childBoneIds.push(bone.id);
        }

        setBones([...bones, bone]);
    };

    // Rotate bone and update affected nodes
    const rotateBone = (boneId, angle) => {
        const selectedPath = getSelectedPath();
        if (!selectedPath) return;

        const bone = bones.find(b => b.id === boneId);
        if (!bone) return;

        const startPoint = selectedPath.points[bone.startNodeIndex];
        const endPoint = selectedPath.points[bone.endNodeIndex];

        // Calculate new end point position after rotation
        const currentAngle = Math.atan2(
            endPoint.y - startPoint.y,
            endPoint.x - startPoint.x
        );
        const newAngle = currentAngle + angle;
        const length = bone.length;

        const newEndX = startPoint.x + Math.cos(newAngle) * length;
        const newEndY = startPoint.y + Math.sin(newAngle) * length;

        // Update the end node
        const newPoints = [...selectedPath.points];
        newPoints[bone.endNodeIndex] = {
            ...newPoints[bone.endNodeIndex],
            x: newEndX,
            y: newEndY
        };

        // Recursively update child bones
        const updateChildBones = (parentBone, deltaX, deltaY, rotationDelta) => {
            parentBone.childBoneIds.forEach(childId => {
                const childBone = bones.find(b => b.id === childId);
                if (!childBone) return;

                // Move child bone's start point
                newPoints[childBone.startNodeIndex] = {
                    ...newPoints[childBone.startNodeIndex],
                    x: newPoints[childBone.startNodeIndex].x + deltaX,
                    y: newPoints[childBone.startNodeIndex].y + deltaY
                };

                // Rotate and move child bone's end point
                const childStart = newPoints[childBone.startNodeIndex];
                const childAngle = childBone.angle + rotationDelta;

                newPoints[childBone.endNodeIndex] = {
                    ...newPoints[childBone.endNodeIndex],
                    x: childStart.x + Math.cos(childAngle) * childBone.length,
                    y: childStart.y + Math.sin(childAngle) * childBone.length
                };

                // Update child bone's angle
                childBone.angle = childAngle;

                // Recursively update grandchildren
                updateChildBones(childBone, deltaX, deltaY, rotationDelta);
            });
        };

        const deltaX = newEndX - endPoint.x;
        const deltaY = newEndY - endPoint.y;
        updateChildBones(bone, deltaX, deltaY, angle);

        // Update bone rotation
        bone.rotation += angle;
        bone.angle = newAngle;

        // Apply changes to path
        onUpdatePath(currentLayerIndex, selectedPathId, {
            ...selectedPath,
            points: newPoints
        });

        setBones([...bones]);
    };

    // Move bone (translate) and update children
    const moveBone = (boneId, deltaX, deltaY) => {
        const selectedPath = getSelectedPath();
        if (!selectedPath) return;

        const bone = bones.find(b => b.id === boneId);
        if (!bone) return;

        const newPoints = [...selectedPath.points];

        // Move both start and end nodes
        newPoints[bone.startNodeIndex] = {
            ...newPoints[bone.startNodeIndex],
            x: newPoints[bone.startNodeIndex].x + deltaX,
            y: newPoints[bone.startNodeIndex].y + deltaY
        };

        newPoints[bone.endNodeIndex] = {
            ...newPoints[bone.endNodeIndex],
            x: newPoints[bone.endNodeIndex].x + deltaX,
            y: newPoints[bone.endNodeIndex].y + deltaY
        };

        // Recursively move child bones
        const moveChildren = (parentBone) => {
            parentBone.childBoneIds.forEach(childId => {
                const childBone = bones.find(b => b.id === childId);
                if (!childBone) return;

                newPoints[childBone.startNodeIndex] = {
                    ...newPoints[childBone.startNodeIndex],
                    x: newPoints[childBone.startNodeIndex].x + deltaX,
                    y: newPoints[childBone.startNodeIndex].y + deltaY
                };

                newPoints[childBone.endNodeIndex] = {
                    ...newPoints[childBone.endNodeIndex],
                    x: newPoints[childBone.endNodeIndex].x + deltaX,
                    y: newPoints[childBone.endNodeIndex].y + deltaY
                };

                moveChildren(childBone);
            });
        };

        moveChildren(bone);

        onUpdatePath(currentLayerIndex, selectedPathId, {
            ...selectedPath,
            points: newPoints
        });
    };

    // Delete bone
    const deleteBone = (boneId) => {
        const bone = bones.find(b => b.id === boneId);
        if (!bone) return;

        // Remove from parent's children
        if (bone.parentBoneId) {
            const parent = bones.find(b => b.id === bone.parentBoneId);
            if (parent) {
                parent.childBoneIds = parent.childBoneIds.filter(id => id !== boneId);
            }
        }

        // Recursively delete children
        const deleteChildren = (parentBone) => {
            parentBone.childBoneIds.forEach(childId => {
                const childBone = bones.find(b => b.id === childId);
                if (childBone) {
                    deleteChildren(childBone);
                }
            });
        };

        deleteChildren(bone);

        setBones(bones.filter(b =>
            b.id !== boneId && !bone.childBoneIds.includes(b.id)
        ));
    };

    // Render bones on canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !isActive) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const selectedPath = getSelectedPath();
        if (!selectedPath) return;

        ctx.save();
        ctx.translate(viewTransform.x, viewTransform.y);
        ctx.scale(viewTransform.zoom, viewTransform.zoom);

        // Draw bones
        bones.forEach(bone => {
            const startPoint = selectedPath.points[bone.startNodeIndex];
            const endPoint = selectedPath.points[bone.endNodeIndex];

            if (!startPoint || !endPoint) return;

            const isSelected = selectedBone === bone.id;

            // Draw bone line
            ctx.strokeStyle = isSelected ? '#ff6b6b' : '#4dabf7';
            ctx.lineWidth = (isSelected ? 4 : 3) / viewTransform.zoom;
            ctx.beginPath();
            ctx.moveTo(startPoint.x, startPoint.y);
            ctx.lineTo(endPoint.x, endPoint.y);
            ctx.stroke();

            // Draw bone joints (circles at start and end)
            ctx.fillStyle = isSelected ? '#ff6b6b' : '#4dabf7';

            // Start joint
            ctx.beginPath();
            ctx.arc(startPoint.x, startPoint.y, 6 / viewTransform.zoom, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2 / viewTransform.zoom;
            ctx.stroke();

            // End joint
            ctx.beginPath();
            ctx.arc(endPoint.x, endPoint.y, 6 / viewTransform.zoom, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Draw bone direction indicator (arrow)
            const angle = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x);
            const midX = (startPoint.x + endPoint.x) / 2;
            const midY = (startPoint.y + endPoint.y) / 2;
            const arrowSize = 8 / viewTransform.zoom;

            ctx.fillStyle = isSelected ? '#ff6b6b' : '#4dabf7';
            ctx.beginPath();
            ctx.moveTo(midX, midY);
            ctx.lineTo(
                midX - arrowSize * Math.cos(angle - Math.PI / 6),
                midY - arrowSize * Math.sin(angle - Math.PI / 6)
            );
            ctx.lineTo(
                midX - arrowSize * Math.cos(angle + Math.PI / 6),
                midY - arrowSize * Math.sin(angle + Math.PI / 6)
            );
            ctx.closePath();
            ctx.fill();
        });

        ctx.restore();
    }, [bones, selectedBone, viewTransform, isActive, selectedPathId]);

    if (!isActive) return null;

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: isActive ? 'auto' : 'none' }}>
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none'
                }}
            />

            {/* Bone Control Panel */}
            {selectedPathId && (
                <div
                    className="glass-panel"
                    style={{
                        position: 'absolute',
                        bottom: '160px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        padding: '12px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        zIndex: 25,
                        minWidth: '300px'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Link2 size={16} style={{ color: 'var(--accent-primary)' }} />
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Bone Rigging System • {bones.length} bone{bones.length !== 1 ? 's' : ''}
                        </span>
                    </div>

                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Select 2 adjacent nodes in Node Editor, then click "Create Bone"
                    </div>

                    {selectedBone && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            backgroundColor: 'rgba(255, 107, 107, 0.1)',
                            borderRadius: '6px'
                        }}>
                            <RotateCw size={14} />
                            <span style={{ fontSize: '12px', flex: 1 }}>Rotation: {Math.round(rotationAngle)}°</span>
                            <input
                                type="range"
                                min="-180"
                                max="180"
                                value={rotationAngle}
                                onChange={(e) => {
                                    const newAngle = Number(e.target.value);
                                    const delta = (newAngle - rotationAngle) * (Math.PI / 180);
                                    rotateBone(selectedBone, delta);
                                    setRotationAngle(newAngle);
                                }}
                                style={{ width: '120px' }}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
