// This file calls a function that is declared in script_a.js.
// The call works because script_a.js was loaded (and ran) before this file,
// and both files share the same global space for names.
console.log(someFunc("Anees"));

/**
 * If we forget to include the library file, or include it in the wrong order (after our file),
 * any call to its functions or use of its variables throws a ReferenceError.
 *
 * Load order matters so much that the <script> element has attributes (such as `defer` and `async`)
 * for controlling when a script runs (more on this later).
 *
 * Below, `someOtherFunc` is not declared in any loaded file, so calling it throws an error.
 */

try {
    someOtherFunc('Hi');
} catch (error) {
    console.log(`Error: ${error.message}`); // Error: someOtherFunc is not defined
}


/**
 * One shared space for names
 *
 * Two functions, but only one global name (`textkit`). Real libraries have hundreds of functions
 * and still take up a single global name.
 * You do not need to understand how `titleCase` works inside; not having to is exactly the point of using a library.
 */

// Inside our own file: we reach every library function through the one name `textkit`
console.log(textkit.shout('hello'));             // HELLO!
console.log(textkit.titleCase('hello there'));   // Hello There
