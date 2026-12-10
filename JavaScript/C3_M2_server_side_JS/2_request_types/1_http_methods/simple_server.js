/**
 * #### HTTP Methods ####
 *
 * The web runs on HTTP, the HyperText Transfer Protocol: the set of rules for how a client (e.g. a browser) and a
 * server talk to each other. One of the things HTTP standardises is the `method`.
 *
 * A method is a word attached to every request that describes what the client wants to do. It is sent on the very
 * first line of the request, before the URL:
 *
 *      GET /about.html HTTP/1.1
 *      POST /something.txt HTTP/1.1
 *
 * In Node we can read it as `req.method` (always in capitals: 'GET', 'POST', ...). These methods are the same for
 * every application on the web, not just ours.
 *
 *
 * #### The two most important ones ####
 *
 * 1. ## GET
 *
 * GET asks for a resource. It only fetches and does not change anything on the server. Every HTML page, stylesheet,
 * script and image arrives through GET. Typing a URL into the address bar, clicking a link, or an <img> tag all send
 * GET requests. For example, `GET /users/42` retrieves the user with id 42.
 *
 * 2. ## POST
 *
 * POST sends data to the server. By convention it means "create something new". For example, `POST /users` creates a
 * new user from the data in the request body. Unlike GET, a POST request carries a `body`: the data being sent.
 *
 *
 * #### Two more worth recognising ####
 *
 * 1. ## PUT
 *
 * PUT also sends data, but it means "replace what is there". `PUT /users/42` replaces user 42 with whatever the
 * client sends.
 *
 * 2. ## DELETE
 *
 * DELETE asks for something to be removed. `DELETE /users/42` deletes user 42.
 *
 * A pattern to notice: the URL names the thing (/users/42), and the method says what to do with it. The same URL can
 * mean different actions depending on the method. That's why our server checks BOTH `req.method` and the URL.
 *
 * These meanings are conventions, not rules the protocol enforces. Nothing stops you writing a server where
 * `GET /delete-everything` wipes the database. Following the conventions is what makes an interface predictable to
 * anyone else using it, and browsers and caches assume GET is safe to repeat. A browser may re-send a GET or serve
 * it from its cache without asking you, so a GET must never change anything.
 *
 *
 * #### How does a page send anything other than GET? ####
 *
 * The browser on its own only sends GETs (links, the address bar, <img>, <link>, <script>). There are two ways to
 * send other methods:
 *
 * 1. With JavaScript, using `fetch` and its optional second argument (see public/script.js). fetch sends a GET by
 *    default, but `fetch(url, { method: 'POST', body: ... })` sends a POST with data.
 *
 * 2. With an HTML form: `<form method="POST" action="/something">`. Submitting it sends a POST and loads the
 *    server's reply as a new page. (HTML forms can only send GET and POST; for PUT and DELETE you need fetch.)
 *
 *
 * #### Reading the request body ####
 *
 * A POST's body doesn't arrive all at once. Large bodies are split into pieces (`chunks`) that arrive over the
 * network one after another. `req` is an event emitter (like a button that fires 'click'), and it fires:
 *
 * - 'data': once for every chunk that arrives. We add each chunk to a string.
 * - 'end':  once, after the last chunk. Only now do we have the complete body.
 *
 * So all the work with the body (parsing it, saving it, replying) must happen inside the 'end' callback.
 * Code written after `req.on('end', ...)` runs immediately, before the body has arrived.
 *
 *
 * #### Status codes used here ####
 *
 * - 200 OK:                    here is what you asked for
 * - 201 Created:               your POST worked and something new was created
 * - 400 Bad Request:           the CLIENT sent something wrong (e.g. invalid JSON)
 * - 403 Forbidden:             we understood the request but won't serve it
 * - 404 Not Found:             no such file
 * - 500 Internal Server Error: something went wrong on OUR side (e.g. the disk write failed)
 *
 * 4xx codes mean "the client's mistake"; 5xx codes mean "the server's mistake".
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Only files inside public/ are served to the browser. Everything else (this file, hit_counter.txt) stays private.
const PUBLIC_DIR = path.join(__dirname, 'public');

// Kept OUTSIDE public/, so the browser can't read it directly. Absolute path so it doesn't depend on where `node` is run.
const HIT_COUNTER_FILE = path.join(__dirname, 'hit_counter.txt');

// Where POSTed text is saved. It's inside public/ on purpose, so a GET /something.txt shows what was saved.
const SAVED_TEXT_FILE = path.join(PUBLIC_DIR, 'something.txt');

/** Maps a file extension to the Content-Type header the browser needs to handle the file correctly. */
const CONTENT_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.txt': 'text/plain',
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
 * Saves the hit count to a file.
 * fs.writeFile reports back through a callback, so we wrap it in a Promise to be able to `await` it.
 * reject() is called if the write fails, which makes `await setHitCount(...)` throw.
 */
function setHitCount(count) {
    return new Promise((resolve, reject) => {
        fs.writeFile(HIT_COUNTER_FILE, String(count), (error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
}

/**
 * Reads the hit count from the file.
 * Resolves with 0 if the file doesn't exist yet (the very first visit) or doesn't contain a valid number.
 */
function getHitCount() {
    return new Promise((resolve) => {
        fs.readFile(HIT_COUNTER_FILE, 'utf8', (error, content) => {
            if (error) {
                resolve(0);
                return;
            }
            const count = parseInt(content, 10); // text "13" → number 13
            resolve(Number.isNaN(count) ? 0 : count);
        });
    });
}

// `async` so we can `await` the hit-count helpers inside.
const server = http.createServer(async (req, res) => {
    // Only the path part of the URL (no '?query'), with '%20' etc. decoded back to normal characters.
    let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);

    // ---- GET / : the home page. Count the visit, then serve index.html below. ----
    if (url === '/' || url === '/index.html') {
        url = '/index.html';
        const count = await getHitCount();
        await setHitCount(count + 1);
    }

    // ---- GET /getHitCount : an endpoint that returns data instead of a file. ----
    if (req.method === 'GET' && url === '/getHitCount') {
        const count = await getHitCount();
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(String(count)); // res.end needs a string or Buffer, not a number
        return;                 // stop here, or the file-serving code below would respond a second time
    }

    // ---- POST /something.txt : save the text the browser sent. ----
    // Note: the method check matters. A GET for the same URL falls through to the file-serving code
    // further down and simply returns the saved file. Same URL, different method, different action.
    if (req.method === 'POST' && url === '/something.txt') {
        let body = '';

        // Collect the body as it arrives, chunk by chunk.
        req.on('data', (chunk) => {
            body += chunk.toString(); // chunks are raw bytes (Buffers); toString turns them into text
        });

        // The whole body has arrived. Only now can we use it.
        req.on('end', () => {
            // JSON.parse THROWS on invalid JSON (e.g. a body of just "hello"). An uncaught throw inside a callback
            // crashes the whole server, so we catch it and tell the client that their request was bad.
            let bodyObject;
            try {
                bodyObject = JSON.parse(body);
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('400 Bad Request: the body must be valid JSON like {"data": "some text"}');
                return;
            }

            // Valid JSON but no text in it, e.g. {} or {"data": 5}. writeFile would throw on undefined,
            // so this is also the client's mistake.
            if (typeof bodyObject.data !== 'string') {
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('400 Bad Request: "data" must be a string');
                return;
            }

            fs.writeFile(SAVED_TEXT_FILE, bodyObject.data, (error) => {
                // Only inside this callback do we know whether the file was actually saved,
                // so this is the only place we can honestly reply.
                if (error) {
                    console.error('Could not save something.txt:', error);
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end('500 Internal Server Error');
                    return;
                }
                res.writeHead(201, { 'Content-Type': 'text/plain' });
                res.end('File created');
            });
        });

        // req.on(...) only REGISTERS the listeners above and returns immediately. The reply is sent later,
        // from inside them. We return so that the file-serving code below doesn't also respond.
        return;
    }

    // ---- Everything else: serve a static file from public/. ----

    // Build the file's path inside public/, and refuse anything that escapes it (e.g. '/..%2f..%2fsecret').
    const filePath = path.join(PUBLIC_DIR, url);
    if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }

    // No encoding argument, so `content` is raw bytes, which works for text and images alike.
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT' || error.code === 'EISDIR') {
                // ENOENT = no such file; EISDIR = the path is a folder, not a file.
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
            } else {
                // Anything else (e.g. no permission to read) is our problem, not the client's.
                console.error(error);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 Internal Server Error');
            }
            return;
        }

        res.writeHead(200, { 'Content-Type': getContentType(filePath) });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`Server started! http://localhost:${PORT}`);
});
