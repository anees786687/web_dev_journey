/**
 * ########## A SIMPLE WEB SERVER ##########
 *
 * Every web page has to come from somewhere: something hands the browser the
 * HTML, CSS and JS files. That "something" is a WEB SERVER.
 *
 * The exchange always works the same way:
 *   1. The CLIENT (usually a browser) sends a REQUEST for a URL.
 *   2. The SERVER sends back a RESPONSE.
 *
 * Here we write the server ourselves in Node.js. For now, the client and the
 * server run on the same computer: when the browser visits
 *
 *     http://localhost:3000
 *
 * `localhost` means "this same machine". So it's really just two programs on
 * one computer (the browser and our Node script) exchanging data.
 *
 * Note: it's http:// and NOT https://. HTTPS needs a security certificate, and
 * this server doesn't have one. With https:// the browser fails to connect.
 *
 * ---------- Running it ----------
 *     node simple_server.js        start the server (from this folder)
 *     http://localhost:3000        open this in the browser
 *     Ctrl + C                     stop the server (in the terminal)
 *
 * The server keeps running (and the terminal stays busy) until you stop it.
 * After changing this file, stop the server and start it again; a running
 * server doesn't pick up changes by itself.
 */

// Node's built-in `http` module: the tools for building a web server.
// It comes with Node, so no `npm install` is needed. `require` is the CommonJS
// way of importing (this folder has no package.json with "type": "module").
const http = require('http');

// Create the server. The callback we pass in (the "request handler") runs ONCE
// FOR EVERY REQUEST the server receives. Node gives it two objects:
//   - req (request):  information about what the client asked for
//                     (which URL, which method, headers, ...)
//   - res (response): what we use to build and send our answer back
const server = http.createServer((req, res) => {
    console.log('Got a request!'); // printed in the TERMINAL, not the browser

    // Send 'Hello client!' as the body of the response and finish it.
    // Every request needs a response (see "Forgetting to respond" below).
    res.end('Hello client!');
});

// Creating a server doesn't start it; `listen` does. 3000 is the PORT number.
// The callback runs once the server is ACTUALLY ready (see the notes below).
server.listen(3000, () => {
    console.log('Server is listening on http://localhost:3000');
});

/**
 * ########## NOTES ##########
 *
 * ---------- Ports ----------
 * One computer can run many network programs at once. The PORT number keeps
 * them apart: it tells the computer which program a message is meant for.
 *   - Standard web ports: 80 for HTTP, 443 for HTTPS. We avoid these in
 *     development: listening on ports below 1024 needs special (admin)
 *     permission on most systems, and another program may already be using them.
 *   - Common development ports: 3000, 3030, 8000, 8080, 8888.
 *   - If no port is given, `server.listen()` asks the operating system for any
 *     free port. That's rarely useful here, since we wouldn't know which URL to visit.
 *
 * Only ONE program can listen on a port at a time. Start this server in a
 * second terminal while the first is still running, and you get:
 *
 *     Error: listen EADDRINUSE: address already in use :::3000
 *
 * "EADDRINUSE" = "address in use". Fix: stop the other server (Ctrl + C in its
 * terminal), or use a different port.
 *
 * ---------- Knowing when the server is listening ----------
 * Starting to listen takes a moment. If we had written:
 *
 *     server.listen(3000);
 *     console.log('Server is listening');
 *
 * the message would print RIGHT AWAY, possibly before the server is ready. So
 * `listen` takes an optional second argument: a callback that runs only once
 * the server really is listening. That's why the message is inside the callback.
 * (The same "do this when it's done" callback pattern as event listeners and
 * setTimeout.)
 *
 * ---------- Forgetting to respond ----------
 * Remove the `res.end(...)` line and visit the page again: the terminal still
 * prints "Got a request!", but the browser tab keeps loading forever. Nothing
 * crashed. The server received the request but never answered, and the browser
 * waits until it eventually gives up (times out).
 *
 * So: EVERY request needs a response. `res.end(...)` sends the response
 * (optionally with some text as its body) and tells the browser it's complete.
 * After `res.end`, nothing more can be added to that response.
 *
 * ---------- Why "Got a request!" prints twice ----------
 * One visit in the browser often prints the message TWICE, because the
 * browser sends two requests:
 *   1. one for the page itself:     /
 *   2. one for the tab icon:        /favicon.ico
 * Browsers ask for /favicon.ico on their own. We never made one, and our
 * handler answers EVERY request the same way, so the browser receives
 * 'Hello client!' as its "icon" (and shows a default icon instead). Browsers
 * often remember (cache) the result, so later visits may only print once.
 *
 * To see this yourself, print the URL each request asks for:
 *     console.log('Got a request for', req.url);
 * Using `req.url` to send different responses for different URLs is the next step.
 */
