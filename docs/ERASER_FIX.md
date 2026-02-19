# 🐛 Fixed: Eraser

## The Issue
The Eraser tool was drawing black lines instead of erasing content.
This happened because a recent update treated all tools as "Standard Brushes" by mistake.

## The Fix
Restored the specific logic for the Eraser.
- **Eraser (E)**: Now properly cuts through layers and removes content as expected.
- **Preview**: You see a pink trail while erasing (preview).
- **Result**: Transparency (erased content).
