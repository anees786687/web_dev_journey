/**
 * Query Strings
 *
 * - [MDN: URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)
 * - [MDN: URLSearchParams.set()](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/set)
 * - [MDN: What is a URL? (parameters)](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL#parameters)
 * - [Datamuse API documentation](https://www.datamuse.com/api/)
 *
 * A query string is extra information sent to the server. Web APIs read it and decide
 * what to send back. It is how we ask the server for exactly what we want.
 *
 * Consider the following URL:
 *
 *   https://api.datamuse.com/words?ml=giraffe
 *
 *   https            - protocol: the language used to talk to the server
 *   api.datamuse.com - host name: the server we are talking to
 *   /words           - path: the location of what we are asking for on the server
 *   ?ml=giraffe      - query string: what we want from that path
 *
 * Query string structure
 *
 * A query string starts with a question mark, followed by key-value pairs:
 * - an equals sign `=` separates a key from its value
 * - an ampersand `&` separates one key-value pair from the next
 *
 *   ?sl=jirraf&topics=animal  - two pairs, separated by &
 *   (sl = "sounds like", so the misspelling is intentional)
 *
 *   https://example.com/search?query=javascript&sort=asc&page=2
 *   - three pairs: query=javascript, sort=asc, page=2
 *
 * Query strings hold key-value pairs just like JS objects do, only with a different syntax.
 *
 * URLSearchParams
 *
 * Instead of typing ?, & and = by hand, we can use `new URLSearchParams(object)`, where
 * the object holds the key-value pairs for the query.
 *
 * It also encodes special characters for us. Not every character is allowed in a query
 * string; spaces, for example, are not. If a key or value contains spaces, URLSearchParams
 * converts them automatically. We write the plain value we mean and get back a valid
 * query string, without having to remember which characters need escaping.
 *
 * In the example below, the spaces in 'ringing in the ears' come out as `+` signs.
 */

const param = new URLSearchParams({
    query: 'Javascript',
    sort: 'asc',
    page: 2,
    sound: 'ringing in the ears'
});

console.log(param);
console.log(`https://example.com/search?${param.toString()}`);


/**
 * We can also add or read one key-value pair at a time:
 * - `.set(key, value)` adds a pair, or replaces the value if the key already exists.
 * - `.get(key)` returns the value as a string, or `null` if the key is absent.
 */

param.set('ml','girrafe');
param.set('topics','animal');

console.log(param);
console.log(param.get('query'));
console.log(param.get('page'));

/**
 * Query strings and fetch
 *
 * Using a query string with fetch follows this pattern:
 * 1. Keep the base URL: everything up to and including the `?`
 * 2. Build the query string with URLSearchParams()
 * 3. Join the two together
 * 4. Pass the result to fetch()
 *
 * Example: the Datamuse API, a free API for working with words.
 * `ml` = "means like" (words with a similar meaning), `max` = maximum number of results.
 */
const meaningLikeForm = document.querySelector('#meaningLikeForm');
const meaningLikeInput = document.querySelector('#meaningLike');
const meaningLikeSubmit = document.querySelector('#meaningLikeSubmit');
const meaningLikeData = document.querySelector('#meaningLikeData');

const BASE_URL = 'https://api.datamuse.com/words?';

meaningLikeForm.addEventListener('submit',(event)=>{
    event.preventDefault();
    let ipVal = meaningLikeInput.value;
    const queries = new URLSearchParams({
        ml: ipVal,
        max: 20
    })
    const fullURL = BASE_URL + queries.toString();
    meaningLikeData.style.color = 'black';
    meaningLikeData.textContent = `fetching data...`;
    fetch(fullURL)
        .then((response)=>{
            if(!response.ok)
                throw new Error(`HTTP error: ${response.status}`);

            return response.json();
        })
        .then((results)=>{
            // `results` is an array of objects like { word: 'tinnitus', score: 123 }
            let wordArray = []
            for(const result of results){
                wordArray.push(result.word);
            }
            meaningLikeData.textContent = wordArray.join(', ');
        })
        .catch((error)=>{
            meaningLikeData.textContent = error;
            meaningLikeData.style.color = 'red';
        })
});
