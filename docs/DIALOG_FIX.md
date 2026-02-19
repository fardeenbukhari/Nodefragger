# 🩺 Fix: Native Browser Dialog Gone
i
## The Issue
Despite the previous update, the "Create New Project" action was still showing the native browser prompt.

## The Cause
The code update for the main `App` component did not apply correctly in the first pass, creating a discrepancy where `ProjectsModal` used the new dialog but `App` used the old one.

## The Fix
Forced the update to `App.jsx`.
Replaced `window.confirm` with `requestConfirm` (Custom Dialog).
You will now see the sleek Glassmorphism dialog for all actions.
