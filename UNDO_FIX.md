# 🐛 Fixed: Undo History Bug

## The Issue
Users reported that pressing `Ctrl+Z` (Undo) multiple times after importing a project caused the app to revert to an old/empty state ("Old Workflow").

## The Cause
The Undo System wasn't updating its "Baseline" when a new project was loaded. It still remembered the application start state as the bottom of the stack.

## The Fix
I updated the Import logic to reset the History Stack with the **Current Project** as the new baseline.
- **Importing a file** now creates a fresh history start point.
- **Undo** works correctly within the imported project without reverting to previous sessions.
