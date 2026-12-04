/**
 * The Event Loop
 *
 * - [MDN: The event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
 * - [MDN: Call stack](https://developer.mozilla.org/en-US/docs/Glossary/Call_stack)
 * - [MDN: setTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
 *
 *
 * 1. The Call Stack
 * -----------------
 * Consider the following code:
 *
 *     function multiply(x, y) {
 *         return x * y;
 *     }
 *
 *     function square(n) {
 *         return multiply(n, n);
 *     }
 *
 *     function printSquare(n) {
 *         const squared = square(n);
 *         console.log(squared);
 *     }
 *
 *     printSquare(5);
 *
 * When printSquare() is called, it calls square(), which in turn calls multiply().
 * At its deepest point, the call stack looks like this:
 *
 *     Global -> printSquare() -> square() -> multiply()   (multiply is at the top)
 *
 * As each function returns, it is popped off the top: multiply() first, then square(),
 * then printSquare().
 *
 * `Global` represents all the code written outside any function. It is the first thing
 * on the stack and the last thing to leave.
 *
 * JS is single-threaded, so it can only run one thing at a time. The call stack is
 * simply a record of what is running right now and who called it.
 *
 *
 * 2. A Puzzle
 * -----------
 * Now consider the following code:
 */

console.log('A');

setTimeout(()=>{
    console.log('B');
}, 0);


setTimeout(()=>{
    console.log('C');
}, 0);

console.log('D');

/**
 * Reading the code top to bottom, you might expect the output to be:
 *
 *     A, B, C, D
 *
 * After all, both timeouts have a delay of 0 ms, so shouldn't their callbacks run immediately?
 *
 * But the actual output is:
 *
 *     A, D, B, C
 *
 * To understand why, we need to meet a new data structure that lives alongside the call
 * stack: the queue.
 *
 *
 * 3. The Queue and the Event Loop
 * -------------------------------
 * The queue holds callbacks that are ready to run but waiting for their turn. The catch is
 * that a callback in the queue can only move onto the call stack once the stack is
 * completely empty. In our example, that means it has to wait until `Global` has finished
 * and left the stack. This is why A and D are printed first: they are ordinary synchronous
 * code that runs while `Global` is still on the stack.
 *
 * The mechanism that moves callbacks from the queue onto the stack is called the
 * event loop.
 *
 * The event loop is the core scheduling mechanism that lets JavaScript be asynchronous and
 * non-blocking, even though it runs on a single thread. Instead of freezing the page (or
 * server) while waiting for a timer, a network request or a database query, the JS runtime
 * hands that work off to the host environment (the browser or Node.js). When the work is
 * done, its callback is queued, and the event loop runs it later.
 *
 *
 * 4. The Core Components
 * ----------------------
 * Four structures work together:
 *
 *   - Call Stack (LIFO): tracks the functions currently executing. A function is pushed
 *     when it is called and popped when it returns.
 *
 *   - Web APIs / Node background threads: where long-running async work (setTimeout,
 *     fetch requests, DOM event listeners) is handled, outside the main JS thread.
 *
 *   - Microtask Queue: callbacks that must run as soon as the current code finishes,
 *     before anything else. This includes Promise handlers (.then / .catch / .finally)
 *     and queueMicrotask().
 *
 *   - Macrotask Queue (also called the Task or Callback Queue): ordinary async callbacks
 *     such as those from setTimeout, setInterval, DOM events and I/O.
 *
 *
 * 5. How the Event Loop Works (Order of Priority)
 * -----------------------------------------------
 * The event loop behaves like a never-ending while loop that follows a strict order:
 *
 *   1. Run synchronous code: execute whatever is on the call stack until it is empty.
 *
 *   2. Drain the microtask queue: run every pending microtask until the queue is empty.
 *      If a microtask schedules another microtask, that one also runs in this same step.
 *
 *   3. Render (browser only): the browser may recalculate layout and repaint the screen.
 *
 *   4. Run one macrotask: take exactly one task from the macrotask queue, push it onto
 *      the call stack and run it.
 *
 *   5. Repeat: go back to step 2.
 *
 * So when a timer or an event fires, its callback does not run straight away. It goes into
 * the queue and waits, in FIFO (first in, first out) order, for the call stack to empty.
 * Callbacks therefore run in the order they were queued, which is why B is printed before C.
 *
 *
 * 6. Putting It All Together
 * --------------------------
 *   1. `Global` goes on the stack.
 *   2. `console.log('A')` runs. A is logged.
 *   3. The first setTimeout runs. It hands its timer to the browser and returns immediately.
 *      With a delay of 0, the timer finishes almost at once and the callback (B) joins the
 *      queue. It cannot run yet, because `Global` is still on the stack.
 *   4. The second setTimeout does the same, and its callback (C) joins the queue behind B.
 *   5. `console.log('D')` runs. D is logged.
 *   6. `Global` finishes and is popped off. The stack is now empty.
 *   7. The event loop sees B waiting, moves it onto the stack and runs it. B is logged.
 *   8. The stack is empty again, so the event loop does the same with C. C is logged.
 *
 * Key takeaway: a delay of 0 does not mean "run now". It means "run as soon as the call
 * stack is free".
 */
