# 🛡️ Safety Update: Crash Recovery

## The Problem
Exporting videos is heavy work for the browser. Sometimes it might crash or reload the page ('Soft Crash'), causing the storyboard to "reset" and work to be lost.

## The Fix
I implemented an **Auto-Restore System**.
1.  **Start Where You Left Off**: When you open the app, it now loads your last project automatically.
2.  **Pre-Export Save**: The app now forces a backup save immediately before trying to export a video.

## Result
Even if the export crashes your tab, simply reload the page and **your storyboard will be restored exactly as it was.**
