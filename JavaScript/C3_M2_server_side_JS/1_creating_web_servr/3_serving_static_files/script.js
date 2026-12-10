/**
 * Client-side script: this runs in the browser, not in Node.
 * The server only sends this file to the browser as text/javascript; the browser is what runs it.
 */

const img = document.querySelector('#animal');
const changeAnimal = document.querySelector('#changeAnimal');

changeAnimal.addEventListener('click', () => {
    // Changing src makes the browser send a new request to our server, this time for /cat.jpeg.
    img.src = './cat.jpeg';
    // Keep the alt text in sync with the picture, for screen readers and in case the image fails to load.
    img.alt = 'A cat';
    // We only have one cat picture, so disable the button after the first click.
    changeAnimal.disabled = true;
});

