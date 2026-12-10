/**
 * #### Serving static files ####
 * So far we have sent hardcoded text to prove the server works. But real websites are made of HTML, CSS, JS and image
 * files. When these files are sent exactly as they are stored on disk (not generated fresh for each request), they are
 * called `static files`, and a server whose job is to hand them out is called a `static file server`.
 *
 * To send a file as a response we need two more built-in Node modules (no npm install needed):
 * - fs:   the "file system" module. It reads (and writes) files on the disk. JavaScript running in a browser cannot do
 *         this for security reasons; it is only possible here because Node runs on our own machine.
 * - path: helps us build and inspect file paths safely, e.g. joining folder names or getting a file's extension.
 *
 *
 * #### Finding a file ####
 * We can use the following syntax to create a path to a file in the filesystem:
 *
 *      const filePath = path.join(__dirname, 'simple-static-page', 'about.html');
 *
 * - `__dirname` is a variable Node gives every CommonJS file. It holds the absolute path of the folder that the
 *   current file lives in, e.g. /home/me/project.
 * - `path.join` glues the pieces together with the correct separator for the operating system
 *   ('/' on Linux and macOS, '\' on Windows), so we never have to write slashes by hand.
 *
 * Together they give an absolute path such as /home/me/project/simple-static-page/about.html. Using an absolute path
 * means the server finds the file no matter which folder we were in when we ran `node`.
 *
 *
 * #### Reading the file from the filePath ####
 *
 *      fs.readFile(filePath, 'utf8', (error, content) => {
 *          console.log(content);
 *      });
 *
 * There are three arguments here:
 * - the path of the file to be read
 * - an encoding (optional, more on this below)
 * - a callback that runs once the file has finished reading
 *
 * 'utf8' means "treat the raw bytes as text". So `content` arrives as a string, which we can log or send.
 *
 * readFile is asynchronous: Node starts reading the file and moves on immediately, and calls our callback later when
 * the file is ready. This keeps the server free to handle other requests while the disk is busy.
 *
 * The callback always takes its two arguments in the same order, (error, content). This "error-first callback" is a
 * Node convention. If the read succeeds, `error` is null; if it fails, `error` is an object describing what went wrong
 * and `content` is undefined.
 *
 * Now we can serve the content:
 *
 *      const server = http.createServer((req, res) => {
 *          const filePath = path.join(__dirname, 'simple-static-page', 'about.html');
 *
 *          fs.readFile(filePath, 'utf8', (error, content) => {
 *              res.writeHead(200, { 'Content-Type': 'text/html' });
 *              res.end(content);
 *          });
 *      });
 *
 * Notice that the Content-Type header says text/html instead of text/plain. The Content-Type tells the browser what
 * kind of data it is receiving. If we sent HTML as text/plain, the browser would show the raw HTML tags as text
 * instead of rendering them as a web page.
 *
 *
 * #### Serving what was asked for ####
 * Instead of always sending the same file, we can use the request's URL to decide which file to send:
 *
 *      const server = http.createServer((request, response) => {
 *          let url = request.url;      // e.g. '/', '/about.html', '/style.css'
 *
 *          if (url === '/') {
 *              url = 'index.html';
 *          }
 *
 *          const filePath = path.join(__dirname, 'simple-static-page', url);
 *
 *          // read the file and respond, as above
 *      });
 *
 * The special case for '/' matters a lot. When we visit http://localhost:3000 the browser asks for '/', which doesn't
 * name a file. By convention, servers answer '/' with index.html, so we have to do that mapping ourselves.
 *
 * When we load the index page, the Network tab in the browser's dev tools shows something like:
 *
 *      localhost       <- we asked for this ('/', answered with index.html)
 *      style.css       <- requested because index.html has a <link> to it
 *      script.js       <- requested because index.html has a <script> tag
 *      dog.jpeg        <- requested because index.html has an <img>
 *      favicon.ico     <- the browser asks for a tab icon on its own; we don't have one, so it gets a 404
 *
 * We typed one URL, but the page caused several more requests. Clicking the "I like cats" button changes the img's
 * src, which makes the browser send yet another request, for cat.jpeg. Every web page produces this "waterfall" of
 * requests; writing our own server lets us watch it happen.
 *
 *
 * #### Content-Type has to match the file ####
 * If we send every file as text/html, the page breaks as soon as a different kind of file is requested. For a
 * stylesheet, for example, the browser refuses to apply it and logs:
 *
 *      Resource interpreted as Stylesheet but transferred with MIME type text/html
 *
 * (A "MIME type" is just the official name for values like text/html, text/css or image/jpeg.)
 *
 * To fix this we look at the file's extension and pick the matching type. `path.extname` extracts the extension
 * from a path:
 *
 *      path.extname('/home/me/project/style.css')     // returns '.css'
 *
 *
 * #### Text and binary files are not the same ####
 * The 'utf8' encoding works for text files (plain text, HTML, CSS, JavaScript) but breaks images. Asking Node to
 * read an image as utf8 makes it try to turn the bytes into characters, which corrupts the picture. If we leave
 * the encoding out, we get the raw bytes (a Buffer) instead. That is why the encoding argument is optional:
 *
 *      fs.readFile(filePath, (error, content) => {
 *          // content is a Buffer of raw bytes, suitable for any file type
 *      });
 *
 * `res.end()` accepts both strings and Buffers, so reading every file as raw bytes works for text and images alike.
 */

// `require` loads a module and gives us back an object with that module's functions.
// These are all built into Node, so no `npm install` is needed.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

/**
 * A lookup table from file extension to Content-Type (MIME type).
 * An object like this is easier to read and extend than a long if / else-if chain:
 * to support a new file type, just add a line.
 */
const CONTENT_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
};

/**
 * Returns the Content-Type for a file, based on its extension.
 * For an extension that isn't in the table, it falls back to 'application/octet-stream',
 * which means "some unknown binary data". Otherwise we would send `undefined` as the header value.
 */
function getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase(); // toLowerCase so that 'DOG.JPEG' also works
    return CONTENT_TYPES[ext] || 'application/octet-stream';
}

const server = http.createServer((req, res) => {
    /**
     * #### Cleaning up the URL ####
     * req.url is everything after the domain, e.g. '/about.html' or '/about.html?ref=home'.
     * - `new URL(...)` parses it so that `.pathname` gives just the path, without any '?query' part.
     *   (URL needs a full address, so we give it a dummy base 'http://localhost'.)
     * - `decodeURIComponent` turns encoded characters back into normal ones,
     *   e.g. '/my%20file.html' becomes '/my file.html', which is the name actually on disk.
     */
    let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);

    if (url === '/') {
        url = '/index.html';
    }

    const filePath = path.join(__dirname, url);

    /**
     * #### Staying inside our folder ####
     * A tricky client could try to reach files outside this folder using '..' ("go up one folder").
     * `new URL` above already removes plain '/../' parts, but an encoded slash slips through:
     * '/..%2f..%2fsecret.txt' becomes '/../../secret.txt' only *after* decodeURIComponent runs.
     * path.join would then resolve the '..' parts, and we would happily send private files from elsewhere
     * on the computer. So we check that the final path still starts with our own folder, and refuse the request if it doesn't.
     * (403 means "Forbidden": we understood the request but won't serve it.)
     */
    if (!filePath.startsWith(__dirname + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return; // stop here so we don't also try to read the file
    }

    // No encoding argument, so `content` is raw bytes. This works for HTML, CSS, JS and images alike.
    fs.readFile(filePath, (error, content) => {
        /**
         * #### Handling missing files ####
         * If someone requests a file that doesn't exist, readFile gives us an `error` object. Instead of leaving
         * the browser waiting forever for a response, we use it to tell the client what went wrong.
         *
         * `error.code` tells us *why* the read failed:
         * - 'ENOENT' ("Error NO ENTry") means the file doesn't exist, which is a 404 Not Found.
         * - 'EISDIR' means the path points to a folder, not a file. We treat that as 404 too.
         * - anything else (e.g. no permission to read the file) is a problem on our side, so a
         *   500 Internal Server Error.
         *
         * Whatever happens, the important part is that we always send *some* response.
         */
        if (error) {
            if (error.code === 'ENOENT' || error.code === 'EISDIR') {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
            } else {
                console.error(error); // log the details for ourselves; don't show them to the client
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 Internal Server Error');
            }
            return;
        }

        // Success: send a 200 OK with the Content-Type that matches the file, then the file itself.
        res.writeHead(200, { 'Content-Type': getContentType(filePath) });
        res.end(content);
    });
});

// Start listening for requests on the port. The callback runs once the server is ready.
server.listen(PORT, () => {
    console.log(`Server has started! Open http://localhost:${PORT} in your browser.`);
});
