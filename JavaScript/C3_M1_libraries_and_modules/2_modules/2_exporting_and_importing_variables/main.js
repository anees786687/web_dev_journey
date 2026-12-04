/**
 * Importing values
 * - [MDN: import](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import)
 *
 * There are a few ways to import from a module. Only one is active below;
 * the others are left as comments for reference.
 */


// 1. Named imports: list the names you want inside { }, separated by commas.
//    The names must match the names the module exported.
//
//    You can rename an import with `as`. This is useful when a name from the
//    module clashes with a name already used in this file.
//    After renaming, you must use the new name: increaseReadingCount(), not bumpCount().
//
// import { fToC, cToF, readingCount, bumpCount as increaseReadingCount } from "./weather-utils.js";


// 2. Namespace import: `import * as name` puts every export into one object.
//    This is a trade-off, not just a shortcut:
//    + You don't have to keep a list of names up to date.
//    - Every use needs the prefix (weather.fToC instead of fToC).
//    - Someone reading the import line can't tell which names this file actually uses.
import * as weather from "./weather-utils.js";

console.log(weather.fToC(100)); // 37.77777777777778
console.log(weather.cToF(100)); // 212


/**
 * Imported values are read-only
 *
 * An import is not a copy that you own. It is a live link (a "binding")
 * back to the variable inside `weather-utils.js`:
 * - Live: when the module changes the value, this file sees the new value.
 * - Read-only: this file cannot change the value itself.
 *
 * So this line would throw a TypeError:
 *     weather.readingCount = 2;
 * (With a named import, `readingCount = 2;` throws a TypeError too.)
 *
 * To change the value, the module has to export a function that does the
 * change for you. Here, that function is `bumpCount()`.
 */

weather.bumpCount();
weather.bumpCount();
weather.bumpCount();

console.log(weather.readingCount); // 3, the live link shows the updated value


/**
 * 3. Side-effect import: run a file without importing anything from it.
 *    Leave out the names and the `from`:
 *
 *     import "./utils/init.js";   // example path only, this file doesn't exist here
 *
 * This runs `init.js` once and imports none of its exports.
 * It is uncommon. Use it when the file's whole job is a side effect,
 * like registering something or setting up configuration.
 *
 * Good to know: a module only runs once, even when many files import it.
 * Every importer shares the same module, so they all see the same `readingCount`.
 */
