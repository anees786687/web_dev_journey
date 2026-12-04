/**
 * Context Menus
 *
 * When we right-click on a page, a menu appears. This menu is the context menu.
 * We can replace the browser's menu with our own, customised for the application.
 *
 * This page shows a custom menu (Share / Translate / highlight) only when some text
 * is selected, and acts on that selected text.
 *
 * Events used:
 *  - contextmenu : fires on right-click. We cancel its default (the browser menu) and show ours.
 *  - click       : on the document, hides the menu. On the menu, runs the chosen action.
 *  - mousedown   : on the menu, cancelled so that pressing a menu item doesn't clear the selection.
 */
const pElement = document.querySelector('p');
const contextMenu = document.querySelector('#contextmenu')

// Holds the page's Selection object (from window.getSelection()).
// Note: this is a LIVE object, not a copy. It always reflects what is selected right now,
// so if the selection is cleared, select.toString() becomes "" as well.
let select = undefined;

// Listen for contextmenu events on the whole document. This event fires when the user
// right-clicks anywhere on the page.
document.addEventListener('contextmenu',(event)=>{
    // Stop the browser's own context menu from appearing. We will show ours instead.
    event.preventDefault();

    // Only show our menu if some text is selected
    select = getSelectedText();
    if(select.toString() !== ""){
        console.log('context menu shows');
        contextMenu.style.display = 'block';
        // pageX / pageY are the mouse coordinates relative to the whole document
        // (including any scrolled-off part). The menu is position: absolute, so
        // setting left/top places its top-left corner at the mouse pointer.
        contextMenu.style.left = event.pageX+'px';
        contextMenu.style.top = event.pageY+'px';
    }
    else{
        console.log('nothing is selected')
        contextMenu.style.display = 'none'
    }
})

// Clicking anywhere on the document hides the menu and clears the selection.
// Clicks inside the menu never reach this listener, because the menu's own click
// handler below calls stopPropagation().
document.addEventListener('click',()=>{
    contextMenu.style.display = 'none'
    if(select) select.removeAllRanges(); // removeAllRanges() deselects everything on the page
    select = undefined;
})

// Event delegation: one listener on the <ul> handles clicks on all three <li> items.
// event.target is the <li> that was actually clicked, and its id says which action to run.
contextMenu.addEventListener('click',(event)=>{
    // Stop this click from bubbling up to the document listener above,
    // which would otherwise hide the menu and clear the selection.
    event.stopPropagation();
    const eventId = event.target.id;
    const selectedText = select.toString()
    if(selectedText !== ""){
        if(eventId === "highlight"){
            // Wrap the selected text in a <span class="highlight"> (yellow background, see the CSS)
            const spanElement = document.createElement('span');
            spanElement.textContent = selectedText;
            spanElement.classList.add('highlight');
            spanElement.to
            // Swap the plain text for the span's HTML inside the paragraph.
            // Note: replace() with a string only changes the FIRST match, so if the same
            // text appears earlier in the paragraph, that earlier copy gets highlighted.
            pElement.innerHTML = pElement.innerHTML.replace(selectedText,spanElement.outerHTML);
        }
        else if(eventId === 'translate'){
            alert('Translate service not available!')
        }
        else if(eventId === 'share'){
            // prompt() shows a dialog with a text box and returns what the user typed
            // (or null if they pressed Cancel)
            const name = prompt('Enter the name of the person you want to share the data with!');
            alert(`Shared \n\n${selectedText}\n\n with ${name}`);
        }
    }
})

// A click is really mousedown -> mouseup -> click. The DEFAULT ACTION of mousedown is to
// start a new text selection, which clears the old one. That happens before 'click' fires,
// so without this, the selection would already be empty when the click handler above runs.
// preventDefault() cancels only that default action. mouseup and click still fire as usual.
contextMenu.addEventListener('mousedown',(event)=>{
    event.preventDefault();
})

// Returns the page's Selection object. Call .toString() on it to get the selected text.
function getSelectedText(){
    return window.getSelection();
}
