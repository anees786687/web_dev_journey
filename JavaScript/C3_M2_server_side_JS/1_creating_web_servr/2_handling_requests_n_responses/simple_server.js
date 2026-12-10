/**
 * ########## HANDLING REQUESTS AND RESPONSES ##########
 *
 * Useful links
 *   - Node.js: response.writeHead()
 *       https://nodejs.org/api/http.html#responsewriteheadstatuscode-statusmessage-headers
 *   - MDN: HTTP response status codes
 *       https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
 *   - MDN: Content-Type
 *       https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type
 *   - MDN: HTTP messages
 *       https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages
 *
 * So far our server answered EVERY request the same way. A real server doesn't:
 * visiting the home page and visiting a page that doesn't exist should get
 * different answers. To tell requests apart we look at the REQUEST object, and
 * to answer properly we need to know more about the RESPONSE object.
 *
 * ---------- Running it ----------
 *     node simple_server.js       start the server
 *     Ctrl + C                    stop it (restart after every change)
 * Then try these in the browser:
 *     http://localhost:3000            -> "Hi client!"
 *     http://localhost:3000/about      -> "About us!" ...
 *     http://localhost:3000/anything   -> "Page not found!" (status 404)
 *
 *
 * ########## WHAT IS IN A REQUEST ##########
 *
 * The request object (`req`) describes the incoming message. The two most
 * important properties are:
 *   - req.url:    the PATH that was requested, e.g. '/' or '/about'
 *   - req.method: WHAT the client wants to do. GET (fetch something) is what
 *                 the browser uses when you visit a page; POST (send data, e.g.
 *                 a form) is the other common one. There are others too (PUT,
 *                 DELETE, ...). More on these later.
 *
 * Visiting http://localhost:3000 gives a req.url of '/'.
 * Visiting http://localhost:3000/about gives '/about'.
 * The `http://localhost:3000` part is not included: that part was only used to
 * REACH this server, so the server doesn't need it. What arrives is the path.
 *
 * Careful: req.url also includes any QUERY STRING (the part after `?`). So
 * http://localhost:3000/about?lang=en gives '/about?lang=en', which does NOT
 * equal '/about', and our server would answer 404. Real servers split the
 * query string off first; we'll ignore it for now.
 *
 * ---------- Routing ----------
 * Choosing what to do based on the URL is called ROUTING. At its core, it's a
 * set of if / else if statements:
 *
 *     if (req.url === '/') {
 *         res.end('Hi client!');
 *     } else if (req.url === '/about') {
 *         res.end('About us!');
 *     } else {
 *         res.end('Page not found!');
 *     }
 *
 * Server frameworks (like Express) give us a neater way to write the same
 * thing, but underneath, they make this same decision for every request.
 *
 *
 * ########## WHAT IS IN A RESPONSE ##########
 *
 * Every HTTP response has two parts:
 *   1. the HEAD: a STATUS CODE plus HEADERS (information ABOUT the response)
 *   2. the BODY: the actual content (text, HTML, an image, ...)
 *
 * `res.end(text)` only deals with the body. To set the head ourselves, we use:
 *
 *     res.writeHead(statusCode, headers)
 *
 *     res.writeHead(404, { 'Content-Type': 'text/plain' });
 *     res.end('Page not found!');
 *
 * - STATUS CODE: tells the client WHAT HAPPENED, as a number.
 *   Without writeHead, Node sends 200 ("OK") by default. So in the routing
 *   example above, the "Page not found!" page would still be reported as a
 *   SUCCESS: the browser (and search engines, scripts, ...) would think the page
 *   exists. To report the error, we have to send 404 explicitly.
 *
 * - Content-Type HEADER: tells the client HOW TO READ the body.
 *     'text/plain'  -> show it as plain text
 *     'text/html'   -> read it as HTML (tags become elements on the page)
 *   Getting this wrong has visible effects: HTML sent as text/plain shows up as
 *   raw tags on the screen.
 *   (Adding '; charset=utf-8', e.g. 'text/plain; charset=utf-8', tells the
 *   browser how the text is encoded, so characters like emoji or accents
 *   display correctly.)
 *
 * ORDER MATTERS: the head is sent BEFORE the body, so writeHead must be called
 * before res.write / res.end. Calling writeHead after the body has started
 * throws an error: ERR_HTTP_HEADERS_SENT ("headers already sent").
 *
 * ---------- Sending the body in parts ----------
 *   - res.write(text): sends a piece of the body. The response stays OPEN,
 *     so more can follow.
 *   - res.end(text?):  sends an optional last piece, then FINISHES the
 *     response. Nothing can be added after this.
 * `res.end('x')` is a shortcut for `res.write('x'); res.end();`.
 *
 * ---------- Some important status codes ----------
 *
 *   Code      | Meaning
 *   ----------|-----------------------------------------------------------
 *   200       | OK: the request succeeded
 *   301, 302  | Redirect: what you asked for is somewhere else
 *             | (301 = moved permanently, 302 = temporarily)
 *   400       | Bad Request: the client sent something malformed
 *   403       | Forbidden: you are not allowed to access this
 *   404       | Not Found: there is nothing at this URL
 *   500       | Internal Server Error: something broke on OUR side
 *
 * The first digit gives the category: 2xx success, 3xx redirect,
 * 4xx the CLIENT made a mistake, 5xx the SERVER made a mistake.
 */

// Node's built-in http module (no npm install needed).
const http = require('http');

// This callback runs once for every request. We look at req.url to decide
// which response to send (routing).
const server = http.createServer((req, res) => {
    // Handy while learning: see every path the browser asks for, including
    // /favicon.ico, which now gets a proper 404.
    console.log(req.method, req.url);

    if (req.url === '/') {
        // Home page: status 200 (OK), body is plain text.
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Hi client!');
    } else if (req.url === '/about') {
        // Same head, but the body is sent in several pieces with res.write.
        // Nothing adds spaces or new lines between the pieces, so '\n' adds
        // a line break (it shows as a new line because this is text/plain).
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.write('About us!\n');
        res.write('Programming is fun!\n');
        res.end(); // all pieces sent: finish the response
    } else {
        // Any other URL: status 404, so the client knows the page doesn't exist.
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Page not found!');
    }
});

// Start the server on port 3000. The callback runs once it's ready.
server.listen(3000, () => {
    console.log('Server is listening on http://localhost:3000');
});
