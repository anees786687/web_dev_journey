/**
 * Content Delivery Networks (CDN)
 * 
 * - [jsDelivr](https://www.jsdelivr.com/)
 * - [MDN: What is a URL?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL)
 * - [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
 * - [MDN: The script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
 *
 * When we download a library and keep it in our project, our own server has to send that file to every
 * user. A CDN is somebody else's server network that hosts the library for us: our page simply points to
 * the CDN's URL, so we do not have to serve the library at all.
 *
 * Without a CDN, all the work lands on our server. When someone visits our page, the browser asks our
 * server for index.html, reads the <script> tags in it, and then comes back to our server again for
 * lodash.min.js and script.js.
 *
 * With a CDN, the browser still asks our server for index.html (and script.js), but the library's
 * <script> tag points somewhere else entirely, so the browser asks the CDN's server for the library.
 *
 * The only thing that changes is the `src` of the library's script tag, from
 *
 *     <script src="lodash.min.js"></script>
 *
 * to
 *
 *     <script src="https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js"></script>
 *
 * (This link can be found on the Lodash website by clicking the CDN link.)
 * Note that the URL pins an exact version, 4.17.21, so the file will not change under us.
 *
 * Nothing else changes: script.js still uses the global `_` and calls `_.shuffle` the same way,
 * and the load order is the same (library first, then our script).
 *
 * Advantages:
 * 1. Easier setup: nothing to download and no extra file to keep in the project.
 * 2. Geography: a CDN has many servers spread around the world, and each user is served by one
 *    physically close to them. That is much faster than one server serving a whole continent.
 * 3. Bandwidth: our server only sends our own files, not the library, so we do not pay to send
 *    that extra data.
 *
 * A common claim you may read is "caching across sites": if another site already loaded the same CDN
 * URL, the browser reuses its copy. This used to be true, but modern browsers (Chrome, Firefox, Safari)
 * now keep a separate cache for each website, for privacy reasons, so this advantage mostly no longer
 * exists. The browser still caches the file for repeat visits to *our* site, though.
 *
 * Disadvantages:
 * 1. Uptime and blocking: if the CDN goes down, the library does not load and any part of our page that
 *    depends on it breaks, even though our own server is working fine. The user's network, firewall or
 *    country may also block the CDN.
 * 2. Privacy and security: every visit to our page also sends a request to the CDN, so the CDN learns
 *    who visited (their IP address) and which page they were on. If the CDN, or the account that
 *    publishes the library, is compromised, it could serve a malicious version of the library. This has
 *    happened in real life (for example, the polyfill.io incident in 2024). One protection is the
 *    `integrity` attribute on the script tag (Subresource Integrity): the browser refuses to run the file
 *    if its contents do not match the expected hash.
 * 3. No offline work: loading the library from a CDN needs an internet connection, so we cannot work
 *    on the project offline.
 *
 * So whether to use a CDN is a trade-off that depends on what we are building.
 *
 * Why are CDNs free?
 *
 * It is a fair question. Most of the big public CDNs are run or sponsored by large internet
 * infrastructure companies. Serving library files is a small extra load next to what they already
 * handle, and offering it for free earns them goodwill among developers.
 */

// The library call works exactly as before,
// even though the library was served from a CDN
console.log(_.shuffle([1,2,3,4]));
