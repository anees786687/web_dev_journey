/**
 * Getting promise values using .then
 *
 * - [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
 * - [MDN: Promise.prototype.then()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then)
 * - [MDN: Promise.prototype.catch()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch)
 * - [MDN: Promise.prototype.finally()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally)
 *
 * 1. Reading a promise's value with .then
 *
 * We read a promise's value with `.then()`, and we chain `.then()` calls to avoid callback hell.
 *
 * `.then` takes two arguments, both functions:
 * - `onFulfilled(value)`: called if the promise is fulfilled. It receives the value the promise holds.
 * - `onRejected(reason)`: called if the promise is rejected. It receives the reason (the error).
 *   This one is optional.
 *
 * In the example below, if the age is 18 or more, the promise is resolved and the string passed
 * to `resolve` becomes the promise's value. Otherwise the promise is rejected, and the string
 * passed to `reject` becomes the reason.
 */
// let age = prompt("Enter your age!");
// const myPromise = new Promise((resolve, reject) => {
//     if (age >= 18) resolve('You are an adult');
//     else reject('You are a child');
// });

// myPromise.then(
//     (value) => {
//         console.log(value);    // runs if fulfilled
//     },
//     (error) => {
//         console.log(error);    // runs if rejected
//     }
// );

/**
 * 2. .then returns a new promise
 *
 * `.then` doesn't just read the value. It also returns a NEW promise, which is resolved with
 * whatever its callback returns.
 *
 * So each promise holds the value that the previous promise's callback returned:
 * - promise1 holds 'Value 1'.
 * - Its callback returns ['Value 1', 'Value 2'], so promise2 holds that array.
 * - promise2's callback returns ['Value 1', 'Value 2', 'Value 3'], so promise3 holds that array.
 */
// debugger;
// const promise1 = Promise.resolve('Value 1');

// const promise2 = promise1.then((value1) => {
//     console.log(`promise 1 gave: ${value1}`);
//     return [value1, 'Value 2'];
// });

// const promise3 = promise2.then((value2) => {
//     console.log(`promise 2 gave: ${value2}`);
//     return [...value2, 'Value 3'];
// });

// promise3.then((value3) => {
//     console.log(`promise 3 gave: ${value3}`);
// });

/**
 * 3. Returning a promise from a callback
 *
 * If the callback returns a promise, the promise returned by `.then` waits for it to be
 * fulfilled and then copies its value.
 */

// Returns a promise that is fulfilled with `value` after `ms` milliseconds
function delayPromise(value, ms) {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// Returns a promise that is rejected with `reason`.
// Note: the executor's FIRST parameter is always resolve and the SECOND is reject,
// whatever we name them. So we need both parameters to be able to call reject.
function messesPromise(reason) {
    return new Promise((resolve, reject) => reject(reason));
}

// debugger;
// const promise_1 = delayPromise('Value 1', 300);

// const promise_2 = promise_1.then((value) => {
//     return delayPromise([value, 'Value 2'], 300);   // promise_2 waits for this promise
// });

// const promise_3 = promise_2.then((value) => {
//     return delayPromise([...value, 'Value 3'], 300);
// });

// promise_3.then((value) => console.log(value));     // ['Value 1', 'Value 2', 'Value 3']

/**
 * 4. Writing it as a chain
 *
 * The code above stores every promise returned by `.then` in a variable. That isn't needed,
 * because each variable is only used once. So we can write the whole thing as a promise chain.
 *
 * This reads much better than the pyramid of doom, where the code keeps shifting to the right.
 * A promise chain reads like a ladder, from top to bottom. Each callback only runs once the
 * previous promise is fulfilled, and it receives that promise's value.
 */
delayPromise('Value 1', 300)
    .then((value1) => delayPromise([value1, 'Value 2'], 300))
    .then((value2) => delayPromise([...value2, 'Value 3'], 300))
    .then((value3) => console.log(value3));   // ['Value 1', 'Value 2', 'Value 3']

/**
 * 5. Handling errors with .catch
 *
 * Things can go wrong while a promise is being fulfilled, so we need to handle that.
 * The `.catch` method handles a rejection from any step before it.
 *
 * Here the second step returns a rejected promise. The remaining `.then` is skipped, and the
 * error goes straight to `.catch`.
 *
 * Without the `.catch`, the failure would only appear as an uncaught error in the console,
 * and the user would see nothing at all.
 */
delayPromise('Value 1', 300)
    .then((value1) => delayPromise([value1, 'Value 2'], 300))
    .then((value2) => messesPromise('Something went wrong'))   // rejects
    .then((value3) => console.log(value3))                     // skipped
    .catch((error) => console.log(error));                     // 'Something went wrong'

/**
 * 6. .catch vs .finally
 *
 * - `.catch(onRejected)` is the same as `.then(undefined, onRejected)`. It runs only when
 *   something earlier was rejected. Most people find it easier to read than the two-argument `.then`.
 *
 * - `.finally(onFinally)` runs when the promise is settled, meaning fulfilled OR rejected.
 *   Its callback gets no arguments, so it can't see the value or the error. Whatever it returns
 *   is ignored, and the chain passes the earlier value or error through. (The exception: if the
 *   callback throws or returns a rejected promise, the chain is rejected with that error.)
 *   It is for cleanup that has to happen either way, such as hiding a loading spinner.
 */
delayPromise('Value 1', 300)
    .then((value1) => delayPromise([value1, 'Value 2'], 300))
    .then((value2) => delayPromise([...value2, 'Value 3'], 300))
    .then((value3) => console.log(value3))
    .finally(() => console.log('khalaas'));   // runs last, whether the chain succeeded or failed
