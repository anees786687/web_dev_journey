# Context menus

A paragraph of text with a custom right-click menu. Select some text, right-click, and pick
**Share**, **Translate** or **highlight** to act on what you selected. If nothing is selected,
no menu appears.

## Files

| File | What it does |
|------|--------------|
| [index.html](index.html) | The paragraph, the menu (a `<ul>` with three `<li>` items, hidden by default), and the CSS for the menu and the yellow `.highlight` class |
| [script.js](script.js) | Shows and positions the menu on right-click, hides it on any other click, and runs the chosen action |

## How to run

Open `index.html` in a browser. Select a few words in the paragraph, then right-click on the
page. Press `F12` → *Console* to see what the script logs.

| Menu item | What happens |
|-----------|--------------|
| Share | Asks for a name with `prompt()`, then shows the shared text in an `alert()` |
| Translate | Shows "Translate service not available!" |
| highlight | Wraps the selected text in a `<span class="highlight">` so it turns yellow |

## How it works

1. **Replace the browser's menu.** A `contextmenu` listener on `document` calls
   `event.preventDefault()`, so the browser's own menu never appears.
2. **Only show it when text is selected.** `window.getSelection().toString()` gives the selected
   text. If it's empty, the menu stays hidden.
3. **Put it under the mouse.** The menu is `position: absolute`, and its `left` / `top` are set to
   `event.pageX` / `event.pageY`.
4. **Hide it again.** A `click` listener on `document` hides the menu and clears the selection with
   `removeAllRanges()`.
5. **Handle the items with one listener.** The click listener is on the `<ul>`, not on each `<li>`.
   `event.target.id` says which item was clicked (event delegation).

## Things worth knowing

### 1. `preventDefault()` cancels the browser's built-in action
Lots of events come with a **default action**, which is what the browser does on its own after
your listeners run. This project cancels two of them:

| Event | Default action | Why we cancel it |
|-------|----------------|------------------|
| `contextmenu` | Show the browser's right-click menu | We show our own menu instead |
| `mousedown` on the menu | Start a new text selection, clearing the old one | So the text is still selected when the `click` handler runs |

### 2. One click is three events
Pressing and releasing the mouse fires `mousedown` → `mouseup` → `click`. The selection is cleared
on `mousedown`, *before* `click` fires. Without the `mousedown` fix, the click handler would
always see an empty selection. `preventDefault()` only cancels the default action, so `mouseup`
and `click` still fire as usual.

### 3. `getSelection()` returns a live object
`window.getSelection()` doesn't give you a copy of the selected text. It returns the page's one
`Selection` object, which always shows what is selected *right now*. Saving it in a variable
doesn't keep the text: once the selection is cleared, `select.toString()` is `""` too. To keep a
snapshot, save `select.toString()` or `select.getRangeAt(0).cloneRange()`.

### 4. `stopPropagation()` keeps the menu's clicks to itself
A click on a menu item bubbles up from the `<li>` to the `<ul>` and then to `document`. The
document listener would hide the menu and clear the selection, so the menu's handler calls
`event.stopPropagation()` to stop the click going any further.

## Known limitations

- **The wrong copy can be highlighted.** `innerHTML.replace(selectedText, ...)` changes the *first*
  match in the paragraph, which might not be the one you selected.
- **Selections that cross a highlight don't work.** Once the paragraph contains `<span>` tags, its
  `innerHTML` no longer matches the plain selected text, so `replace()` finds nothing.
- **The menu stays open after an action.** Because the menu's clicks don't reach the document
  listener, nothing hides the menu once an item is chosen.

## Try it

1. Hide the menu (`contextMenu.style.display = 'none'`) after each action runs.
2. Fix the highlighting by using the selection's Range instead of `replace()`:
   `select.getRangeAt(0).surroundContents(spanElement)` wraps exactly the text you selected.
3. Add a **Copy** item that copies the selected text with `navigator.clipboard.writeText()`.
4. Keep the menu inside the window: if `event.pageX` is too close to the right edge, open the
   menu to the left of the mouse instead.

---

[← Back to projects](../)
