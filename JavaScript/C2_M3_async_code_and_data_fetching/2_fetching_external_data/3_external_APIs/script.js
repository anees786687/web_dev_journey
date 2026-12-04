/**
 * External (Web) APIs
 *
 * - [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
 * - [MDN: URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)
 * - [Datamuse API documentation](https://www.datamuse.com/api/)
 * - [OMDb API](https://www.omdbapi.com/)
 * - [Public APIs: a large list of free APIs](https://github.com/public-apis/public-apis)
 * 
 * lookup public apis github page for various free apis
 *
 * A web API is a service on the internet that our programs can send requests to in order
 * to get data. There are many free APIs available, and browsing them is a good source of
 * project ideas.
 *
 * The tools needed to send a request and use the data:
 * - fetch()
 * - URLSearchParams()
 * - response.json()
 *
 * Every API is different, so reading its documentation is essential. Each API decides
 * four things for itself:
 * - the base URL that requests are sent to
 * - which query parameters it accepts, and what each one means
 * - whether it requires an API key
 * - the shape of the response body (which fields it contains)
 *
 * Example: the Datamuse API (`sl` = "sounds like")
 */

// const BASE_URL = 'https://api.datamuse.com/words?';

// const params = new URLSearchParams({
//     sl: 'giraffe'
// });

// const fullURL = BASE_URL + params.toString();

// fetch(fullURL)
//     .then((response) => {
//         if(!response.ok)
//             throw new Error(`HTTP error: ${response.status}`);
//         return response.json()
//     })
//     .then((responses)=>{
//         for(const response of responses){
//             console.log(response.word);
//         }
//     })
//     .catch((error) => {
//         console.log(error);
//     })

/**
 * APIs with keys
 *
 * Some APIs require an API key: a string that identifies which developer is making the
 * request. APIs use keys to authenticate requests, track usage and enforce limits.
 *
 * Warning: keys in front-end code are public
 * Any key in our JS code can be seen by anyone who views the page source, or who inspects
 * the request in the DevTools Network panel.
 *
 * This is a problem for paid APIs or APIs that access private data. The usual fix is to
 * keep the key on a server we control, and have that server call the API on the page's
 * behalf. (More on this later.)
 *
 * Example: the Open Movie Database (OMDb) API, which uses `t` for the movie title and
 * `apikey` for the API key.
 */

// const MY_API_KEY = ''; // get you oown key omdbapi.com
// const BASE_URL = 'https://www.omdbapi.com/?';

// const param = new URLSearchParams({
//     t: 'the godfather ',
//     apikey: MY_API_KEY
// })

// const fullURL = BASE_URL + param.toString();

// fetch(fullURL)
//     .then((response) => {
//         if(!response.ok)
//             throw new Error(`HTTP error: ${response.status}`);

//         return response.json();
//     })
//     .then((responses)=>{
//         console.log(responses)
//         const img = document.createElement('img');
//         img.src = responses.Poster;
//         document.body.append(img);
//     })
//     .catch((error) => {
//         console.log(error);
//     })

