Define a function called `setupQuoteGenerator` that takes no arguments. This function will create an interactive quote generator that fetches quotes from a JSON file and displays them to users. Within the function:
1. Use document.querySelector to get references to:
    - The button element with id `getQuoteButton`
    - The paragraph element with id `quoteText`
    - The paragraph element with id `quoteAuthor`
    - The paragraph element with id `loadingMessage`
    - The div element with id `quoteContainer`
2. Create the `fetchQuote` function - this function returns a Promise
    - Use `fetch('quotes.json')` to fetch the quotes data file
    - Chain `.then()` to get the response
    - Return `response.json()` to parse the JSON data
    - Chain another `.then()` to get the parsed data
    - Select a random quote from the data array
    - Return the random quote object
    - The function must return a Promise that resolves to a quote object
3. Create the `displayQuote` function - takes one parameter quote (an object)
    - Set `quoteText.textContent` to the quote's text property
    - Set `quoteAuthor.textContent` to `"— " + quote.author`
    - Add the class `"show"` to quoteContainer using `classList.add()`
    - Hide loading message by setting `loadingMessage.textContent` to empty string
4. Create the `showLoading` function - no parameters
    - Set `loadingMessage.textContent` to `"Loading quote..."`
    - Remove the class `"show"` from `quoteContainer` using `classList.remove()`
    - Set `quoteText.textContent` to empty string
    - Set `quoteAuthor.textContent` to empty string
5. Create the `handleError` function - takes one parameter error
    - Set `quoteText.textContent` to `"Failed to load quote"`
    - Set `quoteAuthor.textContent` to `"Please try again"`
    - Set `loadingMessage.textContent` to empty string
    - Console.log the error for debugging
6. Create the `loadQuote` function - no parameters
    - Call `showLoading()` first
    - Call `fetchQuote()` which returns a promise
    - Chain `.then()` with `displayQuote` as the callback
    - Chain `.catch()` with `handleError` as the callback
7. Add click event listener to the button
    - When getQuoteButton is clicked, call `loadQuote()`
8. Call `loadQuote()` once at the end to display an initial quote
9. Return `true` at the end of the function