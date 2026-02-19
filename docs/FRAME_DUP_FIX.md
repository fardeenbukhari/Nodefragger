# 🔧 Fixed: Node Tool Deselection logic

## The Bug
When duplicating a frame, the "Node Tool" became unresponsive. You had to switch tools to make it work again.
**Reason**: Frame duplication creates new Path IDs. The Node Tool was holding onto the *old* ID, didn't find the path, and entered a "dead state" where it wouldn't let you select anything new.

## The Fix
I updated `NodeEditor.jsx` to be smarter:
1.  **Smart Fallback**: If the tool can't find the currently selected path (stale ID), it immediately allows you to **click and select a new path**.
2.  **Clean UI**: It hides the editing toolbar until a valid path is confirmed.

## Result
- Duplicate a frame -> If selection drops, just **click the path once** and it re-selects instantly.
- No need to swap tools anymore!
