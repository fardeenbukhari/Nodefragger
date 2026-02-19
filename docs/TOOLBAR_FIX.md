# 🐛 Fixed: Toolbar Crash

## The Issue
The app crashed with an "Argument name clash" error.

## The Cause
A typo during the last update caused the `onColorChange` property to be listed twice in the Toolbar code.

## The Fix
Removed the duplicate property.
The app should now load correctly with the new Project features enabled.
