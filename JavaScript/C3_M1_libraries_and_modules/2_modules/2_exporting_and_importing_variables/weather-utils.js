/**
 * Exporting variables
 * - [MDN: export](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export)
 * - [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
 * - [MDN: Math.round()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round)
 *
 * A module keeps everything to itself by default.
 * To make a value visible to other files, the module must explicitly `export` it.
 * The value can be a function, a variable, a constant, an object, etc.
 * Anything that is not exported stays private to this file.
 *
 * There are two ways to export:
 * 1. Put `export` in front of every declaration.
 * 2. Declare everything normally, then use one `export { ... }` list at the end.
 *
 * Both forms do exactly the same thing. Which one to use is a matter of taste:
 * - `export` in front keeps the information next to the thing it describes.
 * - The list at the end gives you one place to see everything the module shares.
 *
 * Note: an exported `let` is a live binding. When `bumpCount()` changes
 * `readingCount` here, files that import it see the new value too.
 * Importing files can read `readingCount` but cannot reassign it.
 */


// Way 1: `export` in front of every declaration

// export function fToC(temp){
//     return (temp - 32) * 5/9;
// }

// export function cToF(temp){
//     return (temp * 9/5) + 32;
// }

// export let readingCount = 0;

// export function bumpCount(){
//     readingCount++;
// }


// Way 2: declare everything normally, then export it all in one list at the bottom

function fToC(temp){
    return (temp - 32) * 5/9;
}

function cToF(temp){
    return (temp * 9/5) + 32;
}

// Files that import `readingCount` can read it but can't change it.
// Only code inside this file can change it.
let readingCount = 0;

// To let other files change `readingCount`, export a function that changes it.
// The function belongs to this file, so it's allowed to change the variable.
function bumpCount(){
    readingCount++;
}

/**
 * The public surface (also called the module's API)
 *
 * The public surface is the list of everything a module exports: the names
 * other files are allowed to import and use. Everything else is private.
 *
 * Why keep it small and deliberate?
 * - Other files can only depend on what you export, so you can freely change
 *   or rename private helpers without breaking anything elsewhere.
 * - Once something is exported and other files use it, renaming or removing it
 *   breaks those files. So only export what other files actually need.
 * - Exporting a function like `bumpCount` instead of letting other files change
 *   `readingCount` directly means this module decides exactly how its data can change.
 */
export {fToC, cToF, readingCount, bumpCount};
