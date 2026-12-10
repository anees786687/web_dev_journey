/**
 * Client-side script: this runs in the browser, not in Node.
 * The server only sends this file to the browser as text/javascript; the browser is what runs it.
 */

const img = document.querySelector('#animal');
const changeAnimal = document.querySelector('#changeAnimal');
const hitCounter = document.querySelector('#hitCounter');

changeAnimal.addEventListener('click', () => {
    // Changing src makes the browser send a new request to our server, this time for /cat.jpeg.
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
