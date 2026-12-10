/**
 * Small math helpers, imported by my_file.js (the entry point).
 * Webpack follows the `import` in my_file.js to this file and includes it in the bundle.
 */

function add(a, b) {
    return a + b;
}

function sub(a, b) {
    return a - b;
}

function mul(a, b) {
    return a * b;
}

// `throw` stops the function and reports the error.
// (Just *returning* `new Error(...)` would hand back an Error object as if it
// were a normal result, and the calling code would carry on without noticing.)
function div(a, b) {
    if (b === 0) throw new Error('Cannot divide by 0');
    return a / b;
}

// Remainder of a / b. Same check as div: `a % 0` gives NaN in JavaScript.
function mod(a, b) {
    if (b === 0) throw new Error('Cannot divide by 0');
    return a % b;
}

// Named exports: other files import these by their exact names.
export { add, sub, mul, div, mod };

