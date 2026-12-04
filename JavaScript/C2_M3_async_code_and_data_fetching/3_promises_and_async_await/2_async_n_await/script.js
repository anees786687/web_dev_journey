/**
 * async and await
 * 
 * - [MDN: async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN: await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)
- [MDN: try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)

 *
 * These two keywords let us write async code that READS like synchronous code.
 *
 * Example: show "Timer started", wait 5 seconds, then show "Timer over".
 *
 * 1. Synchronous pause (easy to read, but DOESN'T WORK)
 *
 *    button.addEventListener('click', () => {
 *        timeContent.textContent = 'Timer started';
 *        syncPause(5000);   // freezes the whole page for 5 seconds
 *        timeContent.textContent = 'Timer over';
 *    });
 *
 *    The page freezes: no clicks, no scrolling, and the browser doesn't even
 *    get a chance to paint "Timer started" before it is replaced.
 *
 * 2. Async version (works, and it's what we normally use)
 *
 *    button.addEventListener('click', () => {
 *        timeContent.textContent = 'Timer started';
 *        setTimeout(() => timeContent.textContent = 'Timer over', 5000);
 *    });
 *
 *    This works, but the "what happens next" code is tucked away inside a
 *    callback, which gets hard to read as the steps pile up.
 *
 * With async/await we can write the code in the first style (top to bottom)
 * and still get the behavior of the second (the page doesn't freeze).
 *
 *
 * `await` pauses until a promise SETTLES (fulfills or rejects).
 *   - If it fulfills, the `await` expression evaluates to the fulfilled value.
 *   - If it rejects, `await` THROWS the rejection reason (catch it with try/catch).
 *
 * So instead of:
 *
 *    myPromise.then((value) => {
 *        // some code
 *    });
 *
 * we can write:
 *
 *    const value = await myPromise;
 *    // some code
 *
 * Two rules of await:
 *   - `await` can only be used inside a function declared `async`
 *     (or at the top level of a JS module, i.e. <script type="module">).
 *   - The pause is non-blocking. `await` only suspends the async function it's in.
 *     The rest of the page keeps going: event listeners still fire and
 *     animations keep running.
 */

const button = document.querySelector('button');
const feedback = document.querySelector('#feedback');
const timerCount = document.querySelector('#timerCount');

// Returns a promise that fulfills after 5 seconds
function dummyPromise() {
    return new Promise((resolve) => {
        setTimeout(() => resolve('Promise is resolved'), 5000);
    });
}

button.addEventListener('click', async () => {
    feedback.textContent = 'Timer has started';

    // Reset the counter so the timer works again on the next click
    let count = 0;
    timerCount.textContent = `Count: ${count}`;

    // Counts up every second while we wait. This keeps running during the
    // `await` below, which proves the pause doesn't freeze the page.
    const intervalId = setInterval(() => {
        count++;
        timerCount.textContent = `Count: ${count}`;
        if (count === 5) clearInterval(intervalId);
    }, 1000);

    // The click handler pauses here for 5 seconds, but the page doesn't
    await dummyPromise();

    feedback.textContent = 'Timer is done';
});


/**
 * Each await replaces a .then
 *
 * In earlier lessons we wrote fetch like this:
 *
 *    function getUMichEvents() {
 *        return fetch('https://events.umich.edu/day/json?v=2')
 *            .then((response) => response.json())
 *            .then((value) => {
 *                console.log(value);
 *                return value;
 *            });
 *    }
 *
 * The same thing with async/await:
 *
 *    async function getUMichEvents() {
 *        const response = await fetch('https://events.umich.edu/day/json?v=2');
 *        const value = await response.json();
 *        console.log(value);
 *        return value;
 *    }
 *
 * No .then at all. The first await waits for fetch to give us a response,
 * and the second await waits for response.json() to turn the body into data.
 *
 *
 * Why `await` "composes" (fits together like building blocks):
 *
 *   `await` works on ANY promise. And an `async` function ALWAYS returns a
 *   promise. Put those two facts together and you get this:
 *   an async function can be awaited by another async function.
 *
 *   getUMichEvents itself is built this way. It awaits fetch() and
 *   response.json(), which are just functions that return promises.
 *   It doesn't care how they work inside, only that they hand back a promise.
 *
 *   And because getUMichEvents is async, it returns a promise too. So someone
 *   else can await IT, exactly the same way:
 *
 *      async function showEventCount() {
 *          const events = await getUMichEvents();   // just like awaiting fetch
 *          console.log(`There are ${events.length} events today`);
 *      }
 *
 *   And showEventCount could be awaited by yet another function, and so on.
 *   Small async steps snap together into bigger ones, and every level reads
 *   top to bottom with no .then chains or nested callbacks.
 */

async function getUMichEvents() {
    const response = await fetch('https://events.umich.edu/day/json?v=2');
    const value = await response.json();

    console.log(value);

    return value;
}

// An async function ALWAYS returns a Promise, even though we wrote `return value`.
// So this logs "Promise {<pending>}", not the events data.
const eventsPromise = getUMichEvents();
console.log(eventsPromise);

// To get the actual data we have to wait for that promise, by awaiting it
// inside another async function (this is the "composing" described above):
async function showEventCount() {
    try {
        const events = await getUMichEvents();
        console.log(`There are ${events.length} events today`);
    } catch (error) {
        console.error('Could not load events:', error);
    }
}

showEventCount();


/**
 * Error handling: try/catch inside an async function does the job of .catch
 * in a promise chain. When an awaited promise rejects, `await` throws, so
 * control jumps straight to the catch block.
 * Without try/catch (or a .catch on the returned promise), you get an
 * "Uncaught (in promise)" error.
 */
async function loadData() {
    try {
        const value = await Promise.reject(new Error('server unavailable'));
        console.log('got ' + value); // never runs, the line above throws
    } catch (error) {
        console.log('could not load: ' + error.message);
    }
}

loadData();


/**
 * Where promises do and don't fit
 *
 * Promises replace callbacks in many situations, but not all of them.
 * A promise SETTLES ONCE and stays settled. That makes it a poor fit for
 * anything that happens repeatedly.
 *
 * A click listener may fire hundreds of times, so it can't be a promise.
 * Neither can setInterval. Promises are for "this one operation will
 * eventually produce one result", which is exactly what fetching is.
 *
 * Many APIs return promises (fetch included), but callbacks aren't going
 * anywhere. Event listeners and timers still use them.
 */
