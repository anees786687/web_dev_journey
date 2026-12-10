/**
 * ########## SETTING UP A BUNDLER ##########
 *
 * Webpack is the most widely used bundler, and many other tools are built on top of it.
 *
 * ---------- Step 1: Create the project ----------
 * Make an empty folder and run:
 *
 *     npm init -y
 *
 * This creates a `package.json` file, which keeps track of the project's name,
 * its dependencies and its scripts. (`-y` accepts all the default answers.)
 *
 * ---------- Step 2: Install webpack ----------
 * Install webpack and its command-line tool as DEV dependencies:
 *
 *     npm i -D webpack webpack-cli
 *
 *   - Listing several names separated by spaces installs all of them at once.
 *   - `-D` is short for `--save-dev`.
 *   - A dev dependency is a tool we need while BUILDING the project (like webpack),
 *     but that the finished website does not need in order to RUN.
 *   - A normal dependency (installed with `npm i lodash`, no `-D`) is code that
 *     ends up inside the final bundle and is used by the running page.
 *
 * ---------- Step 3: Write some code ----------
 * Without a config file, webpack uses these defaults:
 *   - entry point (where it starts reading):  ./src/index.js
 *   - output (where it writes the bundle):    ./dist/main.js
 * So create a `src` folder with an `index.js` file inside it. Later, a
 * `webpack.config.js` file can be used to change the entry point and output.
 *
 * ---------- Step 4: Run webpack ----------
 *
 *     npx webpack
 *
 * `npx` runs the webpack that was installed inside this project's `node_modules`
 * (so it doesn't have to be installed globally). When it finishes, a `dist`
 * folder appears containing `main.js` — this is the file the browser will use.
 *
 * Webpack will print a warning that the `mode` option is not set, and that it is
 * falling back to "production". To silence it, run one of these:
 *
 *     npx webpack --mode=production    (small, minified output — for the real site)
 *     npx webpack --mode=development   (readable output — easier to debug)
 *
 * ---------- What does the bundler do? ----------
 *   1. Starting from the entry point, it follows every `import` (our own files AND
 *      libraries from node_modules) and builds a "dependency graph".
 *   2. It combines all of that code into ONE file, plus a small amount of
 *      webpack's own code that makes the imports/exports work in the browser.
 *   3. In production mode it also MINIFIES the bundle: removes comments and
 *      whitespace, shortens variable names, and drops code that is never used
 *      ("tree shaking" / dead-code elimination).
 *
 * If a library's code contains a license comment, webpack moves those comments
 * into a separate file named `main.js.LICENSE.txt`. That keeps the bundle small
 * while still meeting the library's ATTRIBUTION requirement (giving credit to
 * its authors, as its license demands).
 *
 * Open `dist/main.js` to see the bundled version of index.js and its dependencies.
 *
 * ---------- Using the bundle ----------
 * Include the bundle (NOT the files in `src`) in the HTML page:
 *
 *     <script src="dist/main.js"></script>
 *
 * Remember: every time the code in `src` changes, run `npx webpack` again,
 * otherwise the page will still be using the old bundle.
 */

// Import everything that utils.js exports, grouped into one object called `utils`.
// Usage: utils.add(...), utils.sub(...), etc.
import * as utils from './utils.js';

/**
 * ---------- Importing from lodash: three ways ----------
 *
 *   Import                                     | Braces? | Bundle size
 *   -------------------------------------------|---------|----------------------
 *   import shuffle from 'lodash/shuffle.js'    | no      | small
 *   import { shuffle } from 'lodash'           | yes     | large (all of lodash)
 *   import { shuffle } from 'lodash-es'        | yes     | small
 *
 * - `lodash` is an older-style (CommonJS) package. Webpack can't tree-shake it,
 *   so importing from 'lodash' puts the whole library (~70 KB) in the bundle,
 *   even if we use only one function.
 * - 'lodash/shuffle.js' is a file holding just that one function as its
 *   DEFAULT export, so no curly braces, and one import line per function.
 *   (The `.js` ending is required because package.json has "type": "module".)
 * - `lodash-es` is the same library written with modern `export` syntax.
 *   Webpack CAN tree-shake it, so we can use NAMED imports (curly braces) and
 *   only the functions we name end up in the bundle:
 *
 *       import { shuffle, chunk, uniq } from 'lodash-es';
 *
 * This project uses lodash-es (installed with `npm i lodash-es`).
 */
import {shuffle} from 'lodash-es';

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
