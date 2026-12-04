/**
 * Creating promises manually
 * 
 * - [MDN: Promise() constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise)
 * - [MDN: Promise.resolve()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/resolve)
 * - [MDN: Promise.reject()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/reject)
 * - [MDN: How to use promises](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Promises)
 *
 * There are two ways to get a promise:
 * - Call a function that returns a promise
 * - Create a promise yourself with `new Promise(...)`
 *
 * 1. Functions that return a promise
 *
 * Many built-in functions return a promise. One of them is `Promise.resolve(value)`, which
 * returns a promise that is already fulfilled with the value you pass it.
 *
 * The one you'll use most is `fetch(url)`, which requests data over the network. It returns a
 * promise that is fulfilled with a Response object once the server replies.
 * (Note: fetch only rejects if the request can't be made at all, e.g. no network connection.
 * An error reply like 404 still fulfills the promise. You check `response.ok` for that.)
 */

const fulfilledPromise = Promise.resolve('Hi!');

/**
 * In the browser console this logs:
 *
 *     Promise {<fulfilled>: 'Hi!'}
 *         [[Prototype]]: Promise
 *         [[PromiseState]]: "fulfilled"
 *         [[PromiseResult]]: "Hi!"
 */
console.log(fulfilledPromise);


/**
 * 2. Creating a promise with `new Promise`
 *
 * `new Promise(...)` uses the Promise constructor to create a new promise object.
 * We pass it a function, called the EXECUTOR, which we write ourselves.
 *
 * - The executor runs IMMEDIATELY, as soon as the promise is created.
 * - JavaScript passes it two functions, `resolve` and `reject`:
 *     - `resolve(value)`: call it to fulfill the promise with `value`.
 *     - `reject(reason)`: call it when something went wrong, passing information about what.
 * - Only the first call counts. Once the promise is fulfilled or rejected, later calls are ignored.
 *
 * Here the executor starts a 3 second timer, and the timer callback calls `resolve`.
 *
 * The console shows the promise as pending, because that was its state when it was logged:
 *
 *     Promise {<pending>}
 *         [[Prototype]]: Promise
 *         [[PromiseState]]: "fulfilled"
 *         [[PromiseResult]]: "resolved manual promise"
 *
 * If you expand it after 3 seconds, the details show "fulfilled". That's because the console
 * shows the promise's CURRENT state when you expand it, not its state at the time of the log.
 * 
 * A note about the console. When you log a pending promise, some browsers show `pending` 
 * and never update that line, even after the promise settles. 
 * Expanding the object usually shows the current state. 
 * If it does not, right-click the logged promise, choose "Store as global variable", 
 * and evaluate that variable to see its state now.
 */
const manualPromise = new Promise((resolve, reject) => {
    setTimeout(() => {
        resolve('resolved manual promise');
    }, 3000);
});

console.log(manualPromise);

/**
 * Manual promises can be rejected as well, by calling `reject`.
 *
 *     Promise {<pending>}
 *         [[Prototype]]: Promise
 *         [[PromiseState]]: "rejected"
 *         [[PromiseResult]]: "rejected manual promise"
 *
 *     Uncaught (in promise) rejected manual promise
 *
 * The "Uncaught (in promise)" error appears because nothing handles the rejection.
 * To handle it, attach a `.catch`:
 *
 *     rejectedPromise.catch((error) => console.log('caught: ' + error));
 *
 * (With async/await, you would use `try/catch` around the `await` instead.)
 */
const rejectedPromise = new Promise((resolve, reject) => {
    setTimeout(() => {
        reject('rejected manual promise');
    }, 3000);
});

console.log(rejectedPromise);

/**
 * 3. Wrapping a callback function in a promise
 *
 * Some older functions (and libraries) don't return promises. They take a callback instead.
 * We can't chain `.then` on them or `await` them, but we can WRAP them in a promise.
 * This is the most common real reason to use `new Promise` yourself.
 *
 * The idea: inside the executor, call the callback-based function, and when its callback
 * gives us the value, pass that value to `resolve`. The callback's result becomes the
 * promise's result.
 */

// A callback-based function: it doesn't return anything useful.
// It gives us the name by calling `callback('Ada')` after 200ms.
function fetchNameWithCallback(callback) {
    setTimeout(() => callback('Ada'), 200);
}

// The promise-based version of the same function.
// It returns a promise right away, and fills it when the callback fires.
function fetchName() {
    return new Promise((resolve, reject) => {
        // The executor runs immediately: it starts the callback-based work...
        fetchNameWithCallback((value) => {
            // ...and when the callback gets the value, we use it to fulfill the promise.
            resolve(value);
        });
    });
}

// Now we can use it like any other promise.
fetchName().then((value) => {
    console.log(`Got name: ${value}`); // Got name: Ada
    return 'papa';
}).then((value) => console.log(`Hello! ${value}`));

/**
 * The flow:
 *
 *   time 0ms
 *   ├─ fetchName() is called
 *   │   └─ new Promise(...) creates promise P (pending) and runs the executor immediately
 *   │       └─ the executor calls fetchNameWithCallback(cb)
 *   │           └─ setTimeout starts a 200ms timer, then returns
 *   ├─ fetchName() returns P (still pending)
 *   └─ .then(...) is attached to P; its callback waits
 *
 *   time 200ms
 *   ├─ the timer fires and calls cb('Ada')
 *   │   └─ cb calls resolve('Ada')  →  P is fulfilled with 'Ada'
 *   └─ P is fulfilled, so the .then callback runs with 'Ada'
 *       └─ logs "Got name: Ada"
 *
 * Who calls what:
 *
 *   setTimeout  ──calls──►  cb('Ada')  ──calls──►  resolve('Ada')  ──fills──►  P  ──runs──►  .then callback
 *
 * A real callback API can also fail. Many use an "error-first" callback, `callback(error, value)`.
 * In that case, the wrapper calls `reject` for the error and `resolve` for the value:
 *
 *     return new Promise((resolve, reject) => {
 *         someCallbackApi((error, value) => {
 *             if (error) reject(error);
 *             else resolve(value);
 *         });
 *     });
 *
 * Then a `.catch` on the returned promise handles the failure.
 */

