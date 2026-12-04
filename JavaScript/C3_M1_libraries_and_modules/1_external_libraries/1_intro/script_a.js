/**
 * External Libraries
 * 
 * - [MDN: The script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
 * - [MDN: Adding JavaScript to a page](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript#how_do_you_add_javascript_to_your_page)
 * - [npm: the public package registry](https://www.npmjs.com/)
 * - [Lodash documentation](https://lodash.com/docs/)
 *
 * So far we have written JS code that only we use. Other developers also write reusable JS
 * code and share it so anyone can use it. A bundle of such code is called an external library.
 *
 * In this lesson we will see how to download and include an external library from someone else's server,
 * which version of it we want, and what the library's license lets us do with it.
 *
 * In index.html we include this file (script_a.js) and then our own file (script_b.js):
 *
 * <script src="script_a.js"></script>  <- this line could just as well point to a downloaded library;
 *                                         a library is simply a JS file that runs before our own JS file
 * <script src="script_b.js"></script>
 *
 * If script_a.js declares a function or a variable, script_b.js can use it. The two files behave like
 * one big JS file, joined in the order the page loads them: the first file (the library) runs first,
 * and our file runs after it.
 */

function someFunc(data) {
    return 'Hello ' + data;
}

/**
 * One shared space for names
 *
 * Because every script on the page shares one global space for names, every script competes for the
 * same names. If two libraries both declared a global called `helpers`, they would clash: with `var`
 * or `function` the second one silently overwrites the first, and with `let`/`const` the second
 * script fails with a "has already been declared" error.
 *
 * Libraries avoid this by claiming as few global names as possible, usually just **one** name that
 * holds everything; take up just one name and put everything inside it, like one labelled box instead of a hundred loose items
 * Lodash claims `_`, jQuery claims `$`, and marked claims `marked`. Everything the
 * library offers is stored as a property on that one object.
 *
 * Below is a very small library written in that style; our own code that uses it is in script_b.js.
 * This is effectively what the browser ends up with anyway: the library file, then ours, sharing one space.
 */

// Inside script_a.js (our "library"): one global name, `textkit`, holding two functions
const textkit = {
  shout: function (text) {
    return text.toUpperCase() + '!';
  },
  titleCase: function (text) {
    const words = text.split(' ');
    let out = '';

    for (const word of words) {
      out = out + word[0].toUpperCase() + word.slice(1) + ' ';
    }

    return out.trim();
  }
};

/**
 * Why use a library?
 *
 * 1. Saves time    - someone has already solved date formatting, Markdown parsing, drawing charts, etc.
 * 2. Correctness   - a popular library has been used by many people, with inputs we would never think of alone.
 * 3. Maintenance   - the library's maintainers fix bugs as they come up.
 */
