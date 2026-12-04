/**
 * - [Node.js downloads](https://nodejs.org/en/download)
 * - [Node.js: introduction](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs)
 * - [npm documentation](https://docs.npmjs.com/)
 * - [MDN: server-side JavaScript with Node](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction)
 *
 * ----
 *
 * What is Node.js?
 *
 * "Node.js is an open-source and cross-platform JavaScript runtime environment."
 * (Node.js intro)
 *
 * A *runtime* is the program that actually runs your code. Until now the browser has
 * been our runtime. Node.js lets JavaScript run directly on your computer instead:
 *
 * "Node.js runs the V8 JavaScript engine, the core of Google Chrome, outside of the browser."
 *
 * So it's the same JavaScript language and the same engine as in Chrome, just without
 * the web page around it.
 *
 * ----
 *
 * Browser JavaScript vs Node.js
 *
 * MDN says Node "omits browser-specific JavaScript APIs and adds support for more
 * traditional OS APIs including HTTP and file system libraries."
 *
 * - Browser: has `document`, `window`, the DOM, and events like clicks. It can't freely
 *   read files on your computer.
 * - Node.js: has no web page, so no `document` or `window`. It can read and write files,
 *   run a web server, and see things like the working directory.
 * - Both have plain JavaScript (variables, functions, arrays, objects) plus things
 *   like `console.log` and `setTimeout`.
 *
 * Node.js is also built so that slow jobs don't make everything wait:
 * "When Node.js performs an I/O operation, like reading from the network, accessing a
 * database or the filesystem, instead of blocking the thread and wasting CPU cycles
 * waiting, Node.js will resume the operations when the response comes back."
 * This is the same idea as callbacks and the event loop we studied in the browser.
 *
 * ----
 *
 * Installing and checking
 *
 * Download it from nodejs.org/en/download. Pick the version marked "LTS"
 * (Long Term Support), the stable version most people should use. npm is included,
 * so installing Node.js gives you both.
 *
 * Check that both are installed by asking for their version numbers in the terminal:
 *
 *   node -v     // e.g. v24.16.0
 *   npm -v      // e.g. 11.13.0
 *
 * ----
 *
 * Running a file
 *
 * Open a terminal in the folder that holds the file and type `node` followed by the file name:
 *
 *   node main.js
 *
 * Everything this file prints with `console.log` appears in the terminal,
 * not in a browser console. The file path follows the rules from the
 * absolute/relative paths lesson: `node main.js` looks for `main.js` in the working
 * directory.
 *
 * ----
 *
 * Modules in Node.js
 *
 * Node has two ways to load code from other files and built-in modules:
 *
 *   const http = require('node:http');   // CommonJS (older, Node's original style)
 *   import http from 'node:http';        // ES modules (the official JavaScript standard)
 *
 * "Which one you use depends on your project's module system and configuration."
 * To use `import` in `.js` files, MDN says to set `"type": "module"` in the project's
 * package.json, "so that Node treats its .js files as ES modules."
 *
 * ----
 *
 * What is npm?
 *
 * npm stands for "node package manager". MDN: it "provides access to hundreds of
 * thousands of reusable packages". A package is code someone else wrote and shared,
 * so you don't have to write it yourself. npm is three things (npm docs):
 * the registry (the online library of packages), the website, and the command-line
 * tool you type `npm ...` into.
 *
 *   npm init              // creates a package.json file describing your project
 *   npm install morgan    // downloads a package (here, "morgan") into your project
 *
 * Installed packages go into a `node_modules` folder, and package.json keeps a list
 * of which ones your project depends on.
 *
 * ----
 *
 * The code below
 *
 * `process` is an object Node.js gives you that describes the running program.
 * `process.cwd()` returns the current working directory (cwd): the folder the
 * terminal was in when you ran `node main.js`. Try running this file from different
 * folders, e.g. `node 3_installing_node_and_npm/main.js` from the parent folder,
 * and watch the output change.
 */

console.log("Hello, Node!");
console.log(`Current working directory: ${process.cwd()}`);