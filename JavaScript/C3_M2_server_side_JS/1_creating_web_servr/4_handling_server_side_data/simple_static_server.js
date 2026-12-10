/**
 * #### Handling Server-Side Data ####
 *
 * If all we need is to hand out files, there are excellent ready-made servers we could download and use.
 * Writing our own server lets it be `dynamic`: it can process data, remember things (keep "state"), and send
 * back different responses depending on that state.
 *
 * Consider a classic feature of old websites: the hit counter, which shows how many times the page was visited.
 *
 * - We need a variable to hold the count:
 *
 *      let hitCount = 0;
 *
 * - We increase the count whenever the home page ('/') is visited:
 *
 *      if (url === '/') {
 *          url = '/index.html';
 *          hitCount++;
 *      }
 *
 * - Then we add a URL that reports the count. A URL like `/getHitCount`, which returns data instead of a file,
 *   is called an `endpoint`:
 *
 *      if (url === '/getHitCount') {
 *          response.writeHead(200, { 'Content-Type': 'text/plain' });
 *          response.end(String(hitCount));
 *          return;
 *      }
 *
 * - Two things to notice in that snippet:
 *   1. hitCount is a number and must be converted to a string. res.end() only accepts strings or raw bytes
 *      (Buffers); passing a number makes Node throw a TypeError.
 *   2. The `return`. Without it, the function carries on into the file-serving code below and tries to read a
 *      file called 'getHitCount'. That file doesn't exist, so the code calls writeHead(404, ...) a second time
 *      for the same request, and Node crashes with:
 *
 *          Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers after they are sent to the client
 *
 *      Each request gets exactly one response, and its status line and headers can only be sent once. If
 *      you see this error, some path through your code is responding to the same request twice.
 *      Remember: res.end() sends the response but does NOT stop your function. Only `return` does that.
 *
 *
 * #### The Variable Problem ####
 *
 * Every time we visit the page, the count goes up and the page shows it.
 *
 * But if the server crashes or we restart it, the count goes back to 0. Variables live in the program's memory
 * (RAM), and that memory is thrown away as soon as the Node process stops.
 *
 * The simplest fix is to store the count in a file. Files live on the disk, which keeps its data after the
 * program stops or the computer turns off. This is called `persistent storage`.
 *
 * For this we need two helpers.
 *
 * The first one writes the count to the file (creating the file if it doesn't exist yet):
 *
 *      function setHitCount(count) {
 *          fs.writeFile('hit_counter.txt', String(count), () => {});
 *      }
 *
 * writeFile takes the path, the content, and a callback that runs once the writing is finished. The count is
 * converted to a string because writeFile writes text or bytes, not numbers.
 *
 * The second helper reads the count back. It looks a little unusual:
 *
 *      function getHitCount() {
 *          return new Promise((resolve) => {
 *              fs.readFile('hit_counter.txt', 'utf8', (error, content) => {
 *                  if (error) {
 *                      resolve(0);
 *                  } else {
 *                      resolve(parseInt(content, 10));
 *                  }
 *              });
 *          });
 *      }
 *
 * It returns a Promise! To see why, note that fs.readFile is ALREADY asynchronous on its own:
 * we don't know how long the disk will take, so Node starts the read, moves on to other work (like handling
 * other requests), and calls our callback later, once the data is ready. The Promise is NOT what makes the
 * read asynchronous, and it isn't what deals with the unknown waiting time. The callback already does both.
 *
 * The problem is how we *use* the result. fs.readFile doesn't return the file's content; the content only
 * exists inside the callback, and we can't `return` it from there back to the code that called readFile.
 * We want to write `const count = await getHitCount()`, but `await` only works with Promises, not callbacks.
 *
 * So we wrap the callback in a Promise: when the callback runs, we call resolve() with the value, and that
 * value is what `await` gives back. The wrapper is only a convenience that turns "I'll call you when it's done"
 * (a callback) into something we can `await` (or `.then()`), so our code reads top to bottom instead of
 * nesting each step inside the previous callback. This is the usual way to use older, callback-based Node
 * functions with async/await.
 *
 * (Newer Node already provides Promise versions: require('fs/promises').readFile returns a Promise, so no
 * wrapper is needed. Writing the wrapper ourselves shows what that version does for us.)
 *
 * In the error case (most often because the file doesn't exist yet, on the very first visit) we resolve
 * with 0, so the counter simply starts from zero.
 *
 * parseInt() converts the file's text (e.g. "13") into a number (13). The 10 means "read it as a normal
 * base-10 number".
 *
 * To use `await` inside the request handler, the handler itself must be async: `async (req, res) => { ... }`.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

/**
 * Where the count is stored.
 * We build an absolute path with __dirname. A bare 'hit_counter.txt' would be relative to the folder you ran
 * `node` *from*, not the folder this file is in. Running `node some/other/path/simple_static_server.js`
 * would then create a second counter file somewhere else.
 */
const PUBLIC_FILE_PATH = path.join(__dirname,"public")
const HIT_COUNTER_FILE = path.join(__dirname, 'hit_counter.txt');

/** Maps a file extension to the Content-Type header the browser needs to handle the file correctly. */
const CONTENT_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
};

/** Returns the Content-Type for a file path, or 'application/octet-stream' (unknown binary data) as a fallback. */
function getContentType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return CONTENT_TYPES[ext] || 'application/octet-stream';
}

/**
 * Reads the hit count from the file.
 * Returns a Promise so the caller can `await` it (see the notes at the top).
 * Resolves with 0 if the file doesn't exist yet or doesn't contain a valid number.
 */
function getHitCount() {
    return new Promise((resolve) => {
        fs.readFile(HIT_COUNTER_FILE, 'utf8', (error, content) => {
            if (error) {
                resolve(0);
                return;
            }

            const count = parseInt(content, 10);
            // If the file holds something that isn't a number, parseInt returns NaN ("Not a Number").
            // NaN + 1 is still NaN, so the counter would be stuck on NaN forever. Start again from 0 instead.
            resolve(Number.isNaN(count) ? 0 : count);
        });
    });
}

/**
 * Writes the hit count to the file, creating the file if it doesn't exist.
 * This also returns a Promise, so the caller can wait until the write has *finished*.
 * Without waiting, the browser's request to /getHitCount could reach the server and read the
 * file before the new count had been written, and the page would show the old number.
 */
function setHitCount(count) {
    return new Promise((resolve) => {
        fs.writeFile(HIT_COUNTER_FILE, String(count), (error) => {
            if (error) {
                // Losing one count isn't worth crashing the server over, so just log it.
                console.error('Could not save the hit count:', error);
            }
            resolve();
        });
    });
}

// `async` lets us use `await` inside the handler.
const server = http.createServer(async (req, res) => {
    // Keep only the path part of the URL (no '?query'), and turn '%20' etc. back into normal characters.
    let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);

    // The home page: count the visit, then serve index.html.
    // '/index.html' counts too: it's the same page, just typed out in full.
    if (url === '/' || url === '/index.html') {
        url = '/index.html';
        const count = await getHitCount();
        await setHitCount(count + 1);
    }

    // The /getHitCount endpoint: reply with the current count as plain text.
    if (url === '/getHitCount') {
        const count = await getHitCount();
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(String(count)); // res.end needs a string or Buffer, not a number
        return; // stop here, otherwise the file-serving code below would respond a second time
    }

    // Build the file's absolute path, and refuse any path that escapes this folder (e.g. '/..%2f..%2fsecret').
    const filePath = path.join(PUBLIC_FILE_PATH, url);
    if (!filePath.startsWith(PUBLIC_FILE_PATH + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }

    // Read the file as raw bytes (no encoding), which works for text and images alike.
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT' || error.code === 'EISDIR') {
                // ENOENT = the file doesn't exist; EISDIR = the path is a folder, not a file.
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
            } else {
                // Anything else (e.g. no permission to read) is our problem, not the client's.
                console.error(error);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 Internal Server Error');
            }
            return; // we've already responded, so skip the success response below
        }

        res.writeHead(200, { 'Content-Type': getContentType(filePath) });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`Server started at port ${PORT}. Link is http://localhost:${PORT}`);
});
