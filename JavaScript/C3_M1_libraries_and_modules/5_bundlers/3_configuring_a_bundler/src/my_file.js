/**
 * ########## ENTRY POINT ##########
 *
 * This is the file webpack starts from. Normally that would be `src/index.js`,
 * but `webpack.config.cjs` sets `entry: './src/my_file.js'` instead.
 * Webpack follows the imports below to find all the other code, then bundles
 * everything into `output/output.js` (also set in the config).
 *
 * ---------- Quick recap of the setup (from 2_setting_up_a_bundler) ----------
 *
 *     npm init -y                     creates package.json
 *     npm i -D webpack webpack-cli    installs webpack as a DEV dependency
 *     npx webpack                     builds the bundle
 *
 *   - A dev dependency (`-D`, short for `--save-dev`) is a tool needed while
 *     BUILDING the project, but not by the finished page while it RUNS.
 *   - A normal dependency (`npm i lodash-es`, no `-D`) is code that ends up
 *     inside the bundle and is used by the running page.
 *   - `npx` runs the webpack installed in this project's `node_modules`, so it
 *     doesn't have to be installed globally.
 *
 * ---------- What the bundler does ----------
 *   1. Starting from the entry point, it follows every `import` (our own files
 *      AND libraries from node_modules) and builds a "dependency graph".
 *   2. It combines all of that code into ONE file, plus a little of webpack's
 *      own code that makes imports/exports work in the browser.
 *   3. In production mode it also MINIFIES the bundle: removes comments and
 *      whitespace, shortens variable names, and drops code that is never used
 *      ("tree shaking" / dead-code elimination).
 *
 * If a library's code contains a license comment, a production build moves
 * those comments into a separate `<bundle name>.LICENSE.txt` file. That keeps
 * the bundle small while still meeting the license's ATTRIBUTION requirement
 * (giving credit to the library's authors).
 *
 * ---------- Using the bundle ----------
 * The HTML page loads the bundle, NOT the files in `src`:
 *
 *     <script src="output/output.js"></script>
 *
 * Every time the code in `src` changes, run `npx webpack` again, otherwise the
 * page keeps using the old bundle.
 */

// Import everything utils.js exports, grouped into one object called `utils`.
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
