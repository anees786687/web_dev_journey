/**
 * Fetch
 *
 * The `fetch` function lets us get data from other files or websites. We don't know how long
 * that will take, so fetch is built on promises.
 *
 * `fetch` is built into the browser. Its one required argument is the URL of the resource.
 *
 * Getting the data involves TWO promises:
 *
 * 1. Calling `fetch(url)` returns a promise. It is fulfilled with a Response object once the
 *    server replies. The Response describes the reply, for example:
 *    - `status`: the HTTP status code. `200` means everything went well, `404` means not found.
 *    - `statusText`: a short description, such as `OK`.
 *    - `ok`: `true` if the status is in the 200–299 range (a successful reply).
 *    - `url`: the full URL that was actually requested. Even though we pass the relative
 *      `./info.txt`, this is the complete address.
 *
 * 2. The Response doesn't contain the content directly. To read it, we call one of its methods,
 *    and each of these returns ANOTHER promise:
 *    - `text()` is fulfilled with the content as a string.
 *    - `json()` is fulfilled with the content parsed from JSON into a JavaScript object (next lesson).
 *    The body can only be read once, so call only one of these per response.
 *
 * So the full journey is: call `fetch` → get a promise → wait for it → get a Response →
 * call `text()` on it → get another promise → wait for that → finally get the text.
 *
 * Note: `fetch` only rejects if the request can't be made at all (for example, no network).
 * An error reply like 404 still FULFILLS the promise, so check `response.ok` to catch that.
 *
 * Note: fetching a local file like `./info.txt` needs a server (for example Live Server).
 * Opening index.html directly from disk (a file:// address) makes the fetch fail.
 *
 * Here we are fetching a text file sitting next to our page. 
 * The same function fetches anything: user data, saved game files, a list of a user's friends, stock prices, images loaded on demand rather than at page load.
 * 
 * Most interestingly, it fetches from other people's servers. 
 * 
 * 
 * 
 * 
 */
 

const url = './info.txt';

fetch(url)
    .then((response) => {
        /**
         * The logged Response looks like this in the browser console:
         *
         *     Response
         *         body: (...)
         *         bodyUsed: true
         *         headers: Headers {}
         *         ok: true
         *         redirected: false
         *         status: 200
         *         statusText: "OK"
         *         type: "basic"
         *         url: "http://127.0.0.1:5500/JavaScript/async_code_and_data_fetching/1_promises/6_the_fetch_function/info.txt"
         *         [[Prototype]]: Response
         *
         * `bodyUsed` shows `true` even though we log BEFORE calling `text()`. That's because the
         * console shows the object's current state when you expand it, and by then `text()`
         * has already read the body.
         */
        console.log(response);

        // `text()` returns a promise that is fulfilled with the file's content as a string.
        // We return that promise, so the promise returned by this `.then` waits for it and
        // copies its value (the text). The next `.then` then receives the text.
        return response.text();
    })
    .then((text) => console.log(text))   // logs the content of info.txt
    .catch((error)=>console.log(error));

/**
 * Why does `text()` return a promise?
 *
 * A server reply comes in two parts:
 * 1. The HEADERS: a small block at the start with the status (200), statusText, content type, etc.
 * 2. The BODY: the actual content (our text, a JSON file, an image...).
 *
 * `fetch`'s promise is fulfilled as soon as the HEADERS arrive. At that point we already know
 * whether the request worked (`status`, `ok`), but the body may still be DOWNLOADING.
 * For a small file it arrives almost instantly. For a big file or a slow connection, it can take seconds.
 *
 * So `text()` has to wait for the rest of the body to download and then turn the raw bytes into
 * a string. That takes time, so it returns a promise. (`json()` is the same, plus it parses the text.)
 *
 * The upside: we can check `response.ok` first and decide whether to read the body at all.
 *
 * The flow, with the promises named:
 *
 *     fetch(url)                                 // promise A: fulfills when the HEADERS arrive
 *         .then((response) => {                  // runs right after the headers arrive
 *             return response.text();            // promise T: fulfills when the BODY is fully read
 *         })                                     // promise B: waits for T, then copies the text
 *         .then((text) => console.log(text));    // runs only after the body is fully read
 *
 * 1. The headers arrive → A is fulfilled with the Response.
 * 2. The first callback runs and returns T (the promise from `text()`).
 * 3. The promise returned by the first `.then` (B) WAITS for T. This is where we wait for the body.
 * 4. The body finishes → T is fulfilled with the text → B copies it.
 * 5. The second `.then` runs with the text.
 *
 * So the first `.then`'s CALLBACK runs early (headers only), but the promise returned by the
 * first `.then` (B) waits for the body, because the callback returned `response.text()`.
 */
