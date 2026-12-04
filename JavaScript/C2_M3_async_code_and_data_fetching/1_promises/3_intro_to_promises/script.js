/**
 * Intro to Promises
 *
 * Suppose we want to get data from another website and use it on ours. Fetching that data
 * takes time, so the code can't just wait for it. Promises are one way to handle work like this.
 *
 * Previously we saw the trouble with nested callbacks. When callbacks are nested inside
 * callbacks, the code forms a "pyramid of doom", also called callback hell. The deep
 * nesting makes the code hard to read and debug.
 *
 * Callback hell happens when we have several async operations that depend on each other:
 * each one needs the result of the previous one, so they have to run in a specific order.
 * With callbacks, the only way to run B after A is to start B inside A's callback, so every
 * step adds another level of nesting:
 *
 *     function fetchFirst(callback) {
 *         setTimeout(() => callback('one'), 100);
 *     }
 *
 *     function fetchSecond(callback) {
 *         setTimeout(() => callback('two'), 100);
 *     }
 *
 *     function fetchThird(callback) {
 *         setTimeout(() => callback('three'), 100);
 *     }
 *
 *     fetchFirst((value1) => {               // value1 is 'one'
 *         fetchSecond((value2) => {          // value2 is 'two' (starts after 'one' arrives)
 *             fetchThird((value3) => {       // value3 is 'three' (starts after 'two' arrives)
 *                 console.log(value1 + ', ' + value2 + ', ' + value3);
 *             });
 *         });
 *     });
 *
 * In plain words: wait for 'one' → then wait for 'two' → then wait for 'three' → then log all three.
 *
 * With three steps this doesn't look too bad, but with more steps the code quickly becomes a mess.
 *
 * The root problem is this: when we ask for a `thing` and pass a callback to receive it, the
 * `thing` only exists inside that callback. If any other code needs the `thing`, it has to be
 * placed inside the callback (or the callback has to hand it over somehow). That is why each
 * step ends up nested inside the previous one.
 *
 * Promises (and async/await, which is built on top of promises) solve this. Here we study promises.
 *
 * A promise is an object that represents a value that will be available in the future.
 * Think of it as an empty box that will be filled later.
 *
 * A promise is always in one of three states:
 * - Pending:   the box is still empty. A pending promise eventually settles into one of the two states below.
 * - Fulfilled: the value has arrived and the box holds it.
 * - Rejected:  something went wrong while trying to fill the box; the box holds the reason (the error).
 *
 * Once a promise is fulfilled or rejected it is "settled" and never changes state again.
 *
 * Promises help because an async function can return the promise object right away, instead of
 * taking a callback. That object can be stored in a variable, passed to other functions, or kept
 * in an array. It starts empty (pending) and later holds the `thing` (fulfilled). Any code that
 * has the promise can attach a handler to it and get the `thing` when it arrives.
 *
 * So a promise turns a future value into an object we can work with right now.
 *
 * Promise objects have two main methods for reading the result:
 * - `.then(callback)`  runs the callback when the promise is fulfilled and passes it the value.
 * - `.catch(callback)` runs the callback when the promise is rejected and passes it the error.
 *
 * To try these out, we use two helpers that create promises that are already settled:
 * - `Promise.resolve(value)`  creates a promise that is already fulfilled with `value`.
 * - `Promise.reject(reason)`  creates a promise that is already rejected with `reason`.
 */

const fulfilled = Promise.resolve('The value has arrived');
console.log(fulfilled); // logs the Promise object itself, not the value

fulfilled.then((value) => {
    // `value` is the value the promise was fulfilled with
    console.log(value);
});

// This line is logged BEFORE the value above, even though the promise is already fulfilled.
// `.then` callbacks never run immediately. Like timer and event listener callbacks, they wait
// in a queue until the call stack is empty, and then the event loop moves them onto the stack.
// One difference: promise callbacks go in the *microtask* queue, which is emptied before the
// next timer or event callback runs. So a resolved promise's `.then` runs before a setTimeout(..., 0).
console.log('This line runs before the value is logged');

// When a promise is rejected, we use `.catch` to handle the error
const failed = Promise.reject('something went wrong');

failed.catch((error) => {
    console.log('caught: ' + error);
});

/**
 * Chaining `.then`
 *
 * So far this doesn't look much better than callbacks: we still pass one callback to `.then`
 * and another to `.catch`. The real payoff is CHAINING.
 *
 * Start with the simplest possible chain, using numbers:
 */

Promise.resolve(1)
    .then((x) => x + 1)             // gets 1,  returns 2
    .then((x) => x * 10)            // gets 2,  returns 20
    .then((x) => console.log(x));   // gets 20, logs 20

/**
 * Each `.then` callback does just two things:
 * 1. GETS the value from the step before it.
 * 2. RETURNS a new value for the step after it.
 *
 * Like people in a line: each one receives a number, changes it and passes the result on.
 *
 * THE PATTERN (repeated for every step):
 *
 *     A promise fills → its callback runs with the value → whatever the callback returns
 *     goes into the next promise.
 *
 *     fetchFirst()      // promise A
 *         .then(step1)  // step1 runs when A fills; its result goes into B
 *         .then(step2)  // step2 runs when B fills; its result goes into C
 *         .then(step3)  // step3 runs when C fills; its result goes into D
 *
 * What happens underneath:
 * - When the chain is first built, each `.then` immediately returns a new, EMPTY promise
 *   (B, C, D) as a placeholder, because its callback hasn't run yet. The next `.then` is
 *   attached to that placeholder.
 * - So each `.then` READS FROM the promise it was called on and WRITES TO the promise it returned.
 * - Later, when the callback runs, JavaScript fills the placeholder for you (you never call
 *   `resolve` inside a `.then`):
 *     - callback returns a normal value → the promise holds that value
 *     - callback returns a promise      → the promise WAITS for it, then holds the same value
 *     - callback throws an error        → the promise is rejected with that error
 *
 * The callback only needs to return a promise when it has to wait for something (like a fetch).
 * If it can finish right away, it just returns a normal value, e.g. `x + 1`.
 *
 * Each callback is its own separate function. When it finishes, its variables are gone.
 * Only the returned value moves on.
 *
 * RULE: what a callback returns is what the next step gets.
 */

/**
 * Chaining async steps
 *
 * For a chain of async steps, the fetch functions must return promises instead of taking callbacks:
 *
 *     function fetchFirst() {
 *         return new Promise((resolve) => setTimeout(() => resolve('one'), 100));
 *     }
 *     // fetchSecond and fetchThird are the same, resolving with 'two' and 'three'
 *
 * - `(resolve) => ...` is the EXECUTOR. It runs immediately when the promise is created and
 *   just starts the timer. The promise is pending.
 * - `() => resolve('one')` is the timer callback. After 100ms it calls `resolve('one')`,
 *   which fills the promise with 'one'.
 * - With `new Promise` you fill the promise yourself by calling `resolve(value)` (or `reject(error)`).
 *   With `.then`, JavaScript fills the new promise for you with whatever the callback returns.
 *
 * Now the pyramid of doom becomes a flat chain:
 *
 *     fetchFirst()
 *         .then((value1) => fetchSecond())       // returns a promise, so the chain waits for 'two'
 *         .then((value2) => fetchThird())        // waits for 'three'
 *         .then((value3) => console.log(value3)) // logs 'three'
 *         .catch((error) => console.log(error));
 *
 * Errors: if any step fails (rejects), the remaining `.then` callbacks are SKIPPED and the
 * error goes straight to `.catch`. One `.catch` covers the whole chain.
 *
 * The callback must RETURN the promise, or the chain won't wait for it:
 *
 *     .then((v) => fetchSecond())              // ✅ arrow function without {} returns it automatically
 *     .then((v) => { return fetchSecond(); })  // ✅
 *     .then((v) => { fetchSecond(); })         // ❌ returns undefined, so the chain doesn't wait
 *
 * Problem: the chain above only logs 'three'. Each step returned only the new value, so 'one'
 * and 'two' were dropped, and no later step can get them back.
 */

/**
 * Keeping all the values: pass them along in an array
 *
 * A step can only return ONE thing, so we pack the values into an array (a "bag")
 * and pass the bag down the chain:
 *
 *     fetchFirst()
 *         .then((value1) => fetchSecond().then((value2) => [value1, value2]))
 *         .then(([value1, value2]) => fetchThird().then((value3) => [value1, value2, value3]))
 *         .then(([value1, value2, value3]) => console.log(value1 + ', ' + value2 + ', ' + value3))
 *         .catch((error) => console.log(error));
 *
 * Step 1 (A's callback) gets 'one':
 * - fetchSecond() returns a promise S, which will hold 'two'.
 * - `.then` is called on S, creating promise P right away.
 * - The inner callback is written inside step 1, so it can still see value1 (a CLOSURE).
 * - When 'two' arrives, the inner callback returns ['one', 'two'], so P holds that array.
 *   (S just keeps holding 'two'. It isn't changed.)
 * - Step 1 returns P. B waits for P and copies its value, so B holds ['one', 'two'].
 *
 * Step 2 (B's callback) gets ['one', 'two']:
 * - `([value1, value2])` unpacks the array into NEW variables. They only share names with
 *   step 1's variables.
 * - It does the same trick to add 'three', so C ends up holding ['one', 'two', 'three'].
 *
 * Step 3 (C's callback) gets ['one', 'two', 'three'], unpacks it and logs all three.
 *
 * It's the same pattern as the numbers example. The only extras are:
 * - the ARRAY, because a step can only return one thing
 * - the INNER `.then`, because the step has to wait for the next fetch before it can build the array
 *
 * This works, but it's clumsy. (If the steps didn't depend on each other, `Promise.all` could run
 * them together and give back all the values at once.)
 */

/**
 * async/await (covered next)
 *
 * With async/await, everything happens inside ONE function, so all three values stay
 * available until the end. No bag is needed:
 *
 *     async function run() {
 *         try {
 *             const value1 = await fetchFirst();   // pauses run() until 'one' arrives
 *             const value2 = await fetchSecond();  // then until 'two' arrives
 *             const value3 = await fetchThird();   // then until 'three' arrives
 *             console.log(value1 + ', ' + value2 + ', ' + value3);
 *         } catch (error) {
 *             console.log(error);                  // a rejection from any await lands here
 *         }
 *     }
 *
 *     run();
 *
 * - `await` only works inside an `async` function (or at the top level of a <script type="module">).
 * - It pauses only that function, not the rest of the program, and resumes it when the promise settles.
 *
 * IN ONE LINE:
 * Variables don't survive between `.then` steps. Only the returned value does, so anything
 * you need later has to be passed along in what you return.
 */
