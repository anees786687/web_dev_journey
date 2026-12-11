/**
 * Client-side script: this runs in the BROWSER, not in Node.
 * The server only sends this file to the browser as text/javascript; the browser is what runs it.
 *
 * So Node-only things like `require`, `fs` or `__dirname` don't exist here. If VS Code ever auto-imports
 * something like `const { time } = require("node:console")` into this file, delete it: the browser throws
 * "ReferenceError: require is not defined", and nothing after that line runs.
 */

const img = document.querySelector('#animal');
const changeAnimal = document.querySelector('#changeAnimal');
const hitCounter = document.querySelector('#hitCounter');
const textInput = document.querySelector('#data');
const createFile = document.querySelector('#createFile');
const statusMessage = document.querySelector('#written');

changeAnimal.addEventListener('click', () => {
    // Changing src makes the browser send a new GET request to our server, this time for /cat.jpeg.
    img.src = './cat.jpeg';
    // Keep the alt text in sync with the picture, for screen readers and in case the image fails to load.
    img.alt = 'A cat';
    // We only have one cat picture, so disable the button after the first click.
    changeAnimal.disabled = true;
});

/**
 * Ask the server's /getHitCount endpoint for the visit count and show it on the page.
 * You can see this request in the Network tab too, next to the CSS, JS and image requests.
 *
 * fetch() returns a Promise of a Response object. The Response holds the status and headers,
 * and response.text() reads the body as a string (that's a Promise as well, because the body
 * may still be arriving).
 */
fetch('/getHitCount')
    .then((response) => {
        // fetch only rejects on network failures. A 404 or 500 still counts as "success",
        // so we check response.ok (true for status codes 200-299) ourselves.
        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }
        return response.text();
    })
    .then((count) => {
        hitCounter.textContent = count;
    })
    .catch((error) => {
        console.error('Could not load the hit count:', error);
        hitCounter.textContent = 'unavailable';
    });

/**
 * #### Sending a POST request with fetch ####
 *
 * By default, fetch('/something.txt') sends a GET request. fetch takes an optional second argument, an
 * options object, that changes this:
 *
 * - method:  which HTTP method to use ('POST' here; 'PUT' and 'DELETE' work the same way)
 * - headers: extra information about the request. 'Content-Type': 'application/json' tells the server
 *            what format the body is in, just like the Content-Type our server sends back with each file.
 * - body:    the data to send. It must be text (or bytes), so JSON.stringify turns our object
 *            { data: "hello" } into the string '{"data":"hello"}'. The server turns it back with JSON.parse.
 *
 * Clicking a link or typing a URL only ever sends GETs. Doing anything other than reading (creating,
 * replacing, deleting) has to be done by our own JavaScript like this, or by an HTML <form method="POST">.
 */

// The ID of the timer that will hide the status message. It's declared OUTSIDE the click handler so that it
// survives between clicks. A variable declared inside would be a brand-new one on every click, and the
// previous timer's ID would be lost.
let hideTimerID = null;

createFile.addEventListener('click', () => {
    fetch('/something.txt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: textInput.value }),
    })
        .then((response) => {
            if (!response.ok) {
                // On a 400 or 500 the server explains what went wrong in the body, so read that and make it
                // the error message.
                // response.text() is a Promise, so the text only exists INSIDE its .then. That's where we throw.
                // We RETURN the whole chain so the outer chain waits for it. Then the throw travels down to
                // .catch below. Without `return`, the error would be thrown into a Promise nobody is waiting on.
                return response.text().then((message) => {
                    const error = new Error(message);
                    error.status = response.status; // keep the status code too, in case we want it later
                    throw error;
                });
            }
            return response.text(); // success: pass the server's reply ("File created") on to the next .then
        })
        .then((message) => {
            showStatus(message);
        })
        .catch((error) => {
            // Lands here for a 400/500 (thrown above) and for network failures (e.g. the server is stopped).
            showStatus(error.message);
        })
        .finally(() => {
            // .finally runs after success OR failure, so the message is hidden after 3 seconds either way.
            //
            // If a previous click's timer is still waiting, cancel it first. Otherwise it would fire early and
            // hide the new message (of the second click) after less than 3 seconds. 
            // clearTimeout(null) is harmless, so no `if` is needed.
            clearTimeout(hideTimerID);
            hideTimerID = setTimeout(() => {
                statusMessage.hidden = true;
            }, 3000);
        });
});

/** Shows a message in the status <p> below the button. */
function showStatus(message) {
    statusMessage.textContent = message; // textContent (not innerHTML) so the text is never treated as HTML
    statusMessage.hidden = false;
}
