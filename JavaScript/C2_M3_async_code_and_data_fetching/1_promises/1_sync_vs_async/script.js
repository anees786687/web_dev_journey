/**
 * Sync Vs Async
 * 
 * - [MDN: Introducing asynchronous JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing)
 * [MDN: setTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
 * [MDN: The event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
 * 
 * 
 * We have been using callbacks for sometime but lets see why JS relies heavily on callbacks
 * 
 * Suppose we got 2 unrelated task, that is, either task dont depend on each others results.
 * 
 * There are two ways these two tasks can be done
 *  - Synchronous: Say Task A is started first, it has to finish first and then only task B will start
 *  - Asynchronous: A or B can be started first and the second task can be started right away after that
 * 
 * JS runs code synchronously as it is single-threaded, which means it can only do one thing at a time
 * But with callbacks we get the benefit of asynchronous style
 * 
 * The major drawback of synchronous style of execution is that if JS is stuck on something, nothing else
 * can run, that is, no other code, no typing or no scrolling. To the user, the page has frozen and will stay
 * frozen until the currently executing task is complete.
 * 
 * In the following code, we can press the `Increment counter` button right away and the 
 * counter will increase. But if we press `Start Synchronous Timer` button the `sleep()` function
 * will be called which halts the execution for 5 seconds. During this time, if we press 
 * `Increment counter` nothing will happen as the program is stuck in the empty while loop. This aint
 * good when we got big programs, that one `blocking` line can hold the entire program as hostage 
 */

const counterButton = document.querySelector('#counter-button');
const counterResponse = document.querySelector('#counter-response');
const syncTimerButton = document.querySelector('#sync-timer-button');
const syncTimerResponse = document.querySelector('#sync-timer-response');
const asyncTimerButton = document.querySelector('#async-timer-button');
const asyncTimerResponse = document.querySelector('#async-timer-response');

let counter = 0;

function sleep(time){
    let timeNow = Date.now();
    while(Date.now() - timeNow < time);
}
counterButton.addEventListener('click',()=>{
    counterResponse.textContent = `Counter value: ${++counter}`;
});

syncTimerButton.addEventListener('click', ()=>{
    syncTimerResponse.textContent = 'Timer started';
    sleep(5000);
    syncTimerResponse.textContent = 'Timer done';
})

/**
 * Now let's look at the asynchronous way of doing the same thing.
 *
 * Clicking the `Start Asynchronous Timer` button calls `setTimeout()`. The call itself returns
 * almost instantly: it just hands a timer and a callback over to the browser (a Web API), and
 * JS moves on to the next line.
 *
 * The browser counts down the timer in the background. When the time is up, it places the
 * callback in the task queue. The event loop then waits until the call stack is empty and
 * pushes the callback onto the stack, where it finally runs.
 *
 * Because JS was never stuck waiting, the page stays responsive the whole time. We can keep
 * clicking `Increment counter`, typing or scrolling while the timer runs.
 */

asyncTimerButton.addEventListener('click',()=>{
    asyncTimerResponse.textContent = 'Async timer started';

    setTimeout(()=>{
        asyncTimerResponse.textContent = 'Async timer done';
    },5000);
})

/**
 * Generally, addEventListener, setTimeout, setInterval have the same shape:
 * 
 * We call some function (`addEventListener`, `setTimeout`, `setInterval`) and give it when to act and what to do, the callback.
 * That function returns immediately. It may hand back some information about the task, like the timer ID `setTimeout` returns, or nothing at all, like `addEventListener`.
 * Later, at the right moment, the browser puts our callback on the queue and it runs. It may be handed detail about what happened, like the event object.
 * 
 * The name says it: a callback is us saying "do not make me wait; call me back when it is time."
 * 
 * Anything that could take a long time in a browser is done this way. Timers are the familiar
 * example. The important one, and the subject of this module, is fetching data over the network,
 * which can take a second or more and must never freeze the page.
 */