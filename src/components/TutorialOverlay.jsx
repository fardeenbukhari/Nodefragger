import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronRight, ChevronLeft, Check } from 'lucide-react';

export default function TutorialOverlay({ isOpen, onClose }) {
    const [stepIndex, setStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState(null);

    const steps = [
        {
            title: 'Welcome to NodeFragger!',
            content: 'Your professional vector animation studio. Let\'s take a quick tour to get you started.',
            target: null, // Center
            position: 'center'
        },
        {
            title: 'The Toolbar',
            content: 'Here are your creation tools: Brush, Pencil, Shapes, and Text. Use the Select tool (top) to manipulate objects.',
            target: '.app-toolbar-area',
            position: 'right'
        },
        {
            title: 'The Canvas',
            content: 'This is your infinite workspace. Draw freely! The interactive camera frame (blue border) shows exactly what gets exported.',
            target: '.app-viewport-area',
            position: 'center-bottom' // Below center if possible
        },
        {
            title: 'Properties & Layers',
            content: 'Adjust colors, strokes, opacity, and manage your layers here. Layers are key for organization!',
            target: '.app-sidebar-area',
            position: 'left'
        },
        {
            title: 'Animation Timeline',
            content: 'Manage your frames here. Add new frames, duplicate them, or play your animation. Enable Onion Skin (ghosts) for easier drawing.',
            target: '.app-footer',
            position: 'top'
        },
        {
            title: 'Ready to Create!',
            content: 'You\'re all set. Check Settings for shortcuts and more options. Have fun animating!',
            target: null,
            position: 'center'
        }
    ];

    useEffect(() => {
        if (!isOpen) return;

        // Reset whenever opened
        // Wait, if user re-opens, maybe start from 0? Yes.
        // But if isOpen changes from false to true... 
        // We set stepIndex 0 in parent usually or here?
        // Let's rely on parent unmounting or valid isOpen toggle.

        const updatePosition = () => {
            const currentStep = steps[stepIndex];
            if (currentStep.target) {
                const el = document.querySelector(currentStep.target);
                if (el) {
                    setTargetRect(el.getBoundingClientRect());
                } else {
                    setTargetRect(null); // Fallback to center
                }
            } else {
                setTargetRect(null);
            }
        };

        // Delay slightly to allow UI to render or settle
        const timer = setTimeout(updatePosition, 100);
        window.addEventListener('resize', updatePosition);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updatePosition);
        };
    }, [isOpen, stepIndex]);

    if (!isOpen) return null;

    const currentStep = steps[stepIndex];
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === steps.length - 1;

    // Calculate popover position
    let style = {
        position: 'fixed',
        zIndex: 9999,
        width: '320px',
        backgroundColor: '#1e1e24',
        border: '1px solid #3f3f46',
        borderRadius: '12px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        padding: '24px',
        color: 'white',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    };

    if (targetRect && currentStep.target) {
        // Position relative to target
        const gap = 20;

        if (currentStep.position === 'right') {
            style.left = targetRect.right + gap + 'px';
            style.top = targetRect.top + (targetRect.height / 2) - 100 + 'px';
        } else if (currentStep.position === 'left') {
            style.right = (window.innerWidth - targetRect.left) + gap + 'px';
            style.top = targetRect.top + 100 + 'px';
        } else if (currentStep.position === 'top') {
            style.left = targetRect.left + (targetRect.width / 2) - 160 + 'px';
            style.bottom = (window.innerHeight - targetRect.top) + gap + 'px';
        } else {
            // Default center-ish relative?
            style.left = targetRect.left + 40 + 'px';
            style.top = targetRect.top + 40 + 'px';
        }
    } else {
        // Absolute Center
        style.left = '50%';
        style.top = '50%';
        style.transform = 'translate(-50%, -50%)';
    }

    return (
        <div className="tutorial-overlay" style={{
            position: 'fixed', inset: 0, zIndex: 9990, pointerEvents: 'none'
        }}>
            {/* Dimming Background */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundColor: 'rgba(0,0,0,0.6)',
                pointerEvents: 'auto',
                transition: 'opacity 0.3s'
            }} onClick={onClose} />

            {/* Spotlight Effect (Clip Path inverse?) - Complex to implement simply. 
                Instead, we highlight the target by putting a high Z-index border around it? 
                Or just a glowy box.
            */}
            {targetRect && (
                <div style={{
                    position: 'absolute',
                    left: targetRect.left - 4,
                    top: targetRect.top - 4,
                    width: targetRect.width + 8,
                    height: targetRect.height + 8,
                    border: '2px solid #00f3ff',
                    borderRadius: '8px',
                    boxShadow: '0 0 20px rgba(0, 243, 255, 0.3)',
                    pointerEvents: 'none',
                    transition: 'all 0.3s ease-out'
                }} />
            )}

            {/* Popover Card */}
            <div style={{ ...style, pointerEvents: 'auto' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' }}
                >
                    <X size={18} />
                </button>

                <div style={{ marginBottom: '12px', fontSize: '18px', fontWeight: 600, color: '#f4f4f5' }}>
                    {currentStep.title}
                </div>

                <div style={{ marginBottom: '24px', fontSize: '14px', lineHeight: '1.6', color: '#a1a1aa' }}>
                    {currentStep.content}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#52525b' }}>
                        Step {stepIndex + 1} of {steps.length}
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                        {!isFirst && (
                            <button
                                onClick={() => setStepIndex(prev => prev - 1)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #3f3f46',
                                    background: 'transparent',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontSize: '13px'
                                }}
                            >
                                Back
                            </button>
                        )}

                        <button
                            onClick={() => {
                                if (isLast) onClose();
                                else setStepIndex(prev => prev + 1);
                            }}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '6px',
                                border: 'none',
                                background: 'white',
                                color: 'black',
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontSize: '13px',
                                display: 'flex', alignItems: 'center', gap: '6px'
                            }}
                        >
                            {isLast ? 'Finish' : 'Next'}
                            {isLast ? <Check size={14} /> : <ChevronRight size={14} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
