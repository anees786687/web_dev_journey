/**
 * ########## SOURCE MAPS ##########
 *
 * ---------- The problem ----------
 * Bundling and minifying are great for the browser (one small file to download),
 * but bad for US when something goes wrong. An error thrown from a minified
 * production bundle looks something like this:
 *
 *     Uncaught TypeError: o.split is not a function
 *         at main.js:1:450
 *
 * Three things make this message nearly useless:
 *   1. WRONG NAMES: we never wrote a variable called `o`. The minifier renames
 *      variables to short names to save space, so we can't recognise our code.
 *   2. WRONG LINE: minifying puts the whole bundle on ONE line, so every error
 *      says "line 1". Only the column (450) changes, which means nothing to us.
 *   3. WRONG FILE: main.js is not a file we wrote. It is all of our files (and
 *      the libraries we import) glued together, so we can't tell which of our
 *      files the error came from.
 *
 * ---------- The solution: a source map ----------
 * A source map is an EXTRA file the bundler writes next to the bundle. It is
 * named after the bundle with `.map` added on the end (main.js -> main.js.map,
 * output.js -> output.js.map).
 *
 * It works like a lookup table: for each position in the bundle, it records
 * which source file, line, column and original variable name that code came
 * from. When the browser's DevTools are open, the browser reads the map and
 * translates errors back into OUR code. The same error might then look like:
 *
 *     Uncaught TypeError: name.split is not a function
 *         at formatName (src/utils.js:12:17)
 *
 * The real variable name, the real file and the real line.
 *
 * ---------- Turning it on ----------
 * In webpack.config.cjs, add the `devtool` option:
 *
 *     devtool: 'source-map'
 *
 * Run `npx webpack` again and the output folder will contain:
 *
 *     output/
 *         output.js         <- the bundle
 *         output.js.map     <- the source map
 *
 * (A production build that includes a library with a license comment would
 * also contain `output.js.LICENSE.txt`. That file has nothing to do with
 * source maps.)
 *
 * How does the browser find the map? Webpack adds a special comment to the
 * very last line of the bundle:
 *
 *     //# sourceMappingURL=output.js.map
 *
 * ---------- What is inside a source map ----------
 * It is a JSON file. Shortened, ours looks roughly like this:
 *
 *     {
 *       "version": 3,
 *       "file": "output.js",
 *       "sources": ["webpack://4_source_maps/./src/my_file.js",
 *                   "webpack://4_source_maps/./src/utils.js", ...],
 *       "names": [],
 *       "mappings": "AAAA,SAASA,EAAT,GAAsB;AAAA...",
 *       "sourcesContent": ["/**\n * ########## SOURCE MAPS ...", ...]
 *     }
 *
 *   - version:        the source map format version (3 is the current one).
 *   - file:           the bundle this map belongs to.
 *   - sources:        the original files that went into the bundle.
 *                     (`webpack://` is just a label webpack uses; the part after
 *                     it is the "name" from package.json.) The list includes
 *                     the lodash-es files too, not only our own.
 *   - names:          the original variable/function names, before minifying.
 *                     Ours is EMPTY: in development mode nothing is renamed,
 *                     so there is nothing to look up. A production build fills it.
 *   - mappings:       the actual lookup table. It is heavily compressed to keep
 *                     the file small, so it isn't readable by humans. Decoding
 *                     it is the browser's job.
 *   - sourcesContent: a full copy of every original source file.
 *
 * ---------- A practical warning ----------
 * Because of `sourcesContent`, publishing a source map publishes your original
 * source code, comments included. Anyone can read it in DevTools. That is fine
 * for many projects (especially open-source ones), but not for all of them.
 * That's why `devtool` has many possible values, for example:
 *
 *   devtool value            | What you get
 *   -------------------------|---------------------------------------------------
 *   'source-map'             | full map in a separate file (what we use here)
 *   'hidden-source-map'      | map file is created, but the bundle doesn't link
 *                            | to it, so browsers won't load it. Teams upload it
 *                            | privately to an error-tracking service instead.
 *   'nosources-source-map'   | map WITHOUT sourcesContent: correct file names and
 *                            | line numbers in errors, but the code isn't exposed
 *   'eval'                   | webpack's default in development mode (see below)
 *   false                    | no source map (the default in production mode)
 *
 * Full list: https://webpack.js.org/configuration/devtool/
 */

// Import everything utils.js exports, grouped into one object called `utils`.
import * as utils from './utils.js';

// Named import from lodash-es: only `shuffle` ends up in the bundle.
import { shuffle } from 'lodash-es';

const a = 19;
const b = 5;

console.log(utils.add(a, b)); // 24
console.log(utils.sub(a, b)); // 14
console.log(utils.mul(a, b)); // 95
console.log(utils.div(a, b)); // 3.8
console.log(utils.mod(a, b)); // 4

// Returns a NEW array with the same numbers in a random order
// (the original array is not changed).
console.log(shuffle([2, 3, 12, 43, 124, 32]));

/**
 * ---------- Experiment: an error with and without a source map ----------
 *
 * Uncomment the `console.log(y)` line at the bottom of this file. `y` was never
 * declared, so it throws an error. Run `npx webpack`, open index.html in the
 * browser and look at the console.
 *
 * WITHOUT `devtool` in the config (mode: 'development'):
 *
 *     Uncaught ReferenceError: y is not defined
 *         at eval (my_file.js:91:13)
 *         at ./src/my_file.js (output.js:389:1)
 *         at __webpack_require__ (output.js:429:41)
 *         at output.js:470:37
 *         at output.js:472:12
 *
 *   The file name is right, but the line number (91) is wrong, and the trace
 *   is full of webpack's own code (`__webpack_require__`, output.js).
 *   The file name is there because in development mode webpack defaults to
 *   `devtool: 'eval'`. It runs each module inside `eval()` and labels it with
 *   its file name, but the code it runs has been slightly rewritten by webpack,
 *   so the line numbers don't match our file.
 *
 * WITH `devtool: 'source-map'`:
 *
 *     Uncaught ReferenceError: y is not defined
 *         at my_file.js:78:1
 *
 *   The correct file and the correct line: line 78 is where `console.log(y)`
 *   was when this was tested. Since then, the longer comments above have moved
 *   it further down.
 *
 * Comment the line out again afterwards, otherwise the error stops the rest of
 * the code from running.
 */
// console.log(y);
