/**
 * Downloading library code
 * 
 * We know that tow script files loaded share the same space. if a.js declares something
 * then b.js can use it. It is like two files are joined to be one big file
 * 
 * In this example we have used an external library name loadash, 
 * the source code for this library can be found at https://lodash.com/ under the `Full Build` link
 * For now the source code is saved in this directory as loadash.js
 * 
 * To use this library we must include it before we include our script in html
 * 
 * <script src="lodash.js"></script>
 * <script src="script.js"></script>
 * 
 * loadash is a general purpose utility functions library which consists of many functions
 * Few of which are 
 * 
 * - `_.chunk(array, size)` splits an array into smaller arrays of the given size.
 * - `_.shuffle(array)` returns the array's items in a random order.
 * - `_.partition(array, test)` splits an array into two: the items that pass a test, and the items that do not.
 * - `_.defaults(object, defaults)` fills in any properties an object is missing.
 * 
 * Everything is dependent on a single global name `_` to ensure no clash occurs 
 * 
 * 
 * Two possible mistakes that give the error `_ is not defined` are:
 * 1. Forgetting to add the library entirely
 * 2. Loading it in the wrong order
 */

// using the loadash lib

console.log(_.shuffle([1,2,3,4]));