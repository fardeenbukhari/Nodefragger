# 💾 Fixed: Saving & Restore

## The Issue
Users reported that refreshing the page sometimes brought back an **old project** instead of the current one.

## The Causes
1.  **Auto-Save Timer Bug**: Use of `useEffect` with dependencies meant the 30-second timer was constantly restarting if you were working fast. It never got a chance to finish!
2.  **Import Bug**: Importing a project didn't save it to local storage immediately. It existed only in memory until the (buggy) timer fired.

## The Fixes
1.  **Reliable Auto-Save**: Timer now runs independently of your actions. It checks your work every 30s and saves exactly what you have. (Safe for heavy workloads).
2.  **Instant Import Save**: Importing a file now forces an immediate save. If you refresh 1 second later, your new project will be there.
