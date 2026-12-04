/**
 * Combining Promises
 * 
 * - [MDN: Promise.all()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN: Promise.race()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)
 *
 * We can combine promises to control how and when our async code runs.
 * Each of these takes an array (any iterable) of promises and returns a NEW promise.
 *
 * Promise.all([p1, p2, p3...])
 *   - Fulfills when ALL the promises fulfill, with an array of their values
 *     (in the same order as the input array, not the order they finished in).
 *   - Rejects as soon as ANY promise rejects, with that promise's reason.
 *
 * Promise.allSettled([p1, p2, p3...])
 *   - Waits for ALL the promises to settle (fulfill or reject) and never rejects.
 *   - Fulfills with an array of result objects, one per promise:
 *       { status: 'fulfilled', value: ... }  or  { status: 'rejected', reason: ... }
 *
 * Promise.any([p1, p2, p3...])
 *   - Fulfills with the value of the FIRST promise to fulfill (rejections are ignored).
 *   - Rejects only if ALL the promises reject, with an AggregateError.
 *
 * Promise.race([p1, p2, p3...])
 *   - Settles the same way as the FIRST promise to settle, whether it fulfills or rejects.
 */

const OMDB_API_KEY = '';

const btn = document.querySelector('button');

// Build the OMDB URL, e.g. http://www.omdbapi.com/?apikey=...&t=inception
const OMDB_URL = 'http://www.omdbapi.com/?';
const movie = 'inception';
const omdb_params = new URLSearchParams({
    apikey: OMDB_API_KEY,
    t: movie
});

const omdbFullURL = OMDB_URL + omdb_params.toString();

// Build the Datamuse URL (ml = "means like", i.e. words related to the movie title)
const DATAMUSE_BASE_URL = 'https://api.datamuse.com/words?';
const datamuse_params = new URLSearchParams({
    ml: movie
});

const DATAMUSE_URL = DATAMUSE_BASE_URL + datamuse_params.toString();


// Promise.all: fetch from both the OMDB and Datamuse APIs at the same time
// and wait until both have responded
btn.addEventListener('click', () => {

    Promise.all([fetch(omdbFullURL), fetch(DATAMUSE_URL)])
        .then((results) => {
            // results is [omdbResponse, datamuseResponse].
            // .json() also returns a promise, so we use Promise.all again
            // to wait for both bodies to be parsed
            return Promise.all([results[0].json(), results[1].json()]);
        })
        .then((data) => {
            const omdbResponse = data[0];
            const dataMuseResponse = data[1];

            console.log(omdbResponse);
            console.log(dataMuseResponse);
        })
        .catch(error => console.error(error)); // runs if either fetch fails
});


// Promise.race: add a timeout to a fetch.
// We make a second promise that rejects after a set time and race it against
// the API call. If the timer finishes first, the race rejects with 'Time out!'.
// If the fetch finishes first, we get the response as usual.
//
// NOTE: the executor's parameters are always (resolve, reject) in that order.
// Writing `new Promise((reject) => ...)` would actually name RESOLVE "reject",
// so the timeout would fulfill instead of reject. Use `_` to skip resolve.
const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Time out!')), 3000); // 3 seconds
});

Promise.race([fetch(omdbFullURL), timeoutPromise])
    .then(r => r.json())
    .then(data => console.log('Got data from OMDB API', data))
    .catch(error => console.error(error));

// NOTE: race only stops us WAITING for the fetch. The request keeps running
// in the background. To actually cancel it, use an AbortController, e.g.
//   fetch(url, { signal: AbortSignal.timeout(3000) })
