# 🖱️ Fixed: Selection Switching

## The Issue
Users reported difficulty selecting objects when another object was already selected.
The tool required a "Double Click" action (one to deselect, one to select the new item).

## The Fix
I updated the **Select Tool** logic to be smarter.
- **Clicking a differnt object** now instantly switches selection to it.
- **Right-Clicking** an unselected object now selects it before opening the menu.
- **Shift-Click** still works for multi-selection.

Selection should now feel snappy and intuitive!
