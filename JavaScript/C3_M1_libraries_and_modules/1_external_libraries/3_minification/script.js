/**
 * Minification
 *
 * Further reading:
 * - [MDN: Minification](https://developer.mozilla.org/en-US/docs/Glossary/Minification)
 * - [Lodash download options](https://lodash.com/)
 * - [MDN: The script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
 * - [MDN: Function.prototype.toString()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/toString)
 *
 * Minification is the process of making code shorter while keeping it functionally identical.
 * Libraries are minified to make the file smaller, and a smaller file downloads faster for the user.
 *
 * Consider the following function:
 *
 *     // Calculate the area of a rectangle,
 *     // given its width and its height.
 *     function calculateArea(width, height) {
 *       const area = width * height;
 *
 *       return area;
 *     }
 *
 * It can be minified in these steps:
 * 1. Remove the comments: comments are descriptions for people; the browser ignores them.
 * 2. Shorten names: the browser does not care what local variables and parameters are called,
 *    so `width` can become `a` and `height` can become `b`. (Minifiers only rename names that are
 *    private to the code, never names other code relies on, such as a library's public `_`.)
 * 3. Remove whitespace: spaces, indentation and newlines are there so developers can read the code;
 *    the browser can do without most of them.
 * 4. Simplify: the `area` variable is not needed, so the function can just `return a*b`.
 *
 * A program called a minifier (for example Terser) reads our readable source code and produces the
 * short version, which is what gets served to users. We never edit the minified file by hand; it is
 * generated output. To change something, we edit the source and run the minifier again.
 *
 * This folder contains lodash.min.js, the minified version of the Lodash library.
 *
 * Saving a few characters on one function does not seem like much, but across a large library or
 * codebase it adds up to a noticeably smaller download and a faster-loading page.
 */

// Calculate the area of a rectangle,
// given its width and its height.
function calculateArea(width, height) {
  const area = width * height;

  return area;
}

// The same function, minified by hand
function ca(a,b){return a*b}

// String(fn) gives back a function's source code, so .length counts its characters.
// Note: the two comments above calculateArea are outside the function, so they are not counted;
// the real saving (with comments removed) is even bigger than what is printed here.
console.log('readable: ' + String(calculateArea).length + ' characters');
console.log('minified: ' + String(ca).length + ' characters');
console.log('same answer for 4 and 5? ' + (calculateArea(4, 5) === ca(4, 5)));

// Using the minified Lodash library works exactly like using the readable version:
// we still call its functions through the one global name `_`
console.log(_.shuffle([1,2,3,4]));
