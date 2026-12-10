/**
 * ########## LOADERS AND PLUGINS ##########
 *
 * Out of the box, webpack only understands JavaScript (and JSON). But a web
 * app is more than JS: it has HTML, CSS, images, fonts and data files.
 * Webpack has two ways of dealing with everything else:
 *
 *   - LOADERS = per-file translators.
 *     A loader teaches webpack how to read ONE kind of file (.css, .scss, .ts,
 *     .png, ...) and turn it into a module, so it can be `import`ed and added
 *     to the dependency graph like any JS file. Loaders work as "pre-processors":
 *     they run on each matching file as webpack imports it.
 *
 *   - PLUGINS = whole-build workers.
 *     A plugin adds features to the BUILD as a whole, not to one file. It hooks
 *     into webpack's lifecycle (start -> compile -> optimise -> write files)
 *     and can do things like generate extra files (e.g. an HTML page),
 *     optimise or minify the output, or inject values into the code.
 *
 * One nuance: plugins don't only run at the very end on the finished bundle.
 * They can tap into ANY stage of the build. For example, a plugin can watch for
 * file changes during development, inject global constants while modules are
 * being built, or split and minify chunks right before files are written to disk.
 */

/**
 * ########## LOADERS ##########
 *
 * ---------- Example: importing CSS ----------
 * Say we have a CSS file at src/styles/page.css:
 *
 *     body {
 *         background-color: black;
 *         color: white;
 *     }
 *
 * We could link it from the HTML with <link rel="stylesheet" ...> as usual.
 * OR we can import it from JavaScript, right next to the code that needs it:
 *
 *     import './styles/page.css';
 *
 * Notice there is no `from` and no name: we don't need any value from the
 * file. We only want webpack to include it.
 *
 * ---------- Installing the loaders ----------
 * Webpack can't read CSS by itself, so it needs two loaders:
 *   - css-loader:   reads the CSS file (and any `@import` / `url()` inside it)
 *                   and turns it into a JavaScript module.
 *   - style-loader: takes that module and, when the page runs, injects the CSS
 *                   into the page inside a <style> element in the <head>.
 *
 *     npm install --save-dev style-loader css-loader
 *
 * (They are DEV dependencies: they're only needed while building.)
 *
 * ---------- Telling webpack to use them ----------
 * In the config file, loaders go in `module.rules`. Each rule says "for files
 * matching THIS pattern, use THESE loaders":
 *
 *     module.exports = {
 *         entry: './src/my_file.js',
 *         module: {
 *             rules: [
 *                 {
 *                     test: /\.css$/i,
 *                     use: ['style-loader', 'css-loader'],
 *                 },
 *             ],
 *         },
 *     };
 *
 * test: a regular expression (regex) that webpack checks against each imported
 * file's name. Piece by piece, /\.css$/i means:
 *   - /  ... /  the slashes mark the start and end of the regex.
 *   - \.        a literal dot. On its own, `.` in a regex means "any
 *               character", so the backslash "escapes" it to mean a real dot.
 *   - css       the letters c, s, s.
 *   - $         "end of the name": `.css` must be the very END, so it matches
 *               `page.css` but not `page.css.map`.
 *   - i         a flag meaning case-insensitive, so `.CSS` or `.Css` match too.
 *
 * use: the list of loaders to run on matching files. Loaders run from RIGHT TO
 * LEFT (last to first), each one passing its result to the next:
 *     page.css -> css-loader (CSS into a JS module)
 *              -> style-loader (module into a <style> tag on the page)
 * So the order matters: swap them and the CSS will not be applied correctly.
 *
 * Note: with style-loader, the CSS is added by JavaScript after the bundle
 * runs, so the page can briefly appear unstyled. Production builds often use
 * `mini-css-extract-plugin` instead, which puts the CSS in a separate .css file.
 *
 * CSS is only the most common case. There are loaders for images and fonts,
 * for data formats (CSV, XML, YAML...), and for translating other languages
 * into JavaScript (TypeScript, for example).
 */

// Ask webpack to include page.css. The loaders above turn it into a <style> tag.
import './styles/page.css';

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
 * ########## PLUGINS ##########
 *
 * A loader handles one file at a time. A plugin can act on the build as a
 * whole, at different stages of the build.
 *
 * ---------- The problem: hand-written HTML ----------
 * So far we have written index.html ourselves and pointed it at the bundle with
 * a hand-written <script src="dist/main.js"> tag. If the bundle's name or
 * folder changes in the webpack config, the HTML silently breaks: the page
 * loads, but the script 404s and nothing runs.
 *
 * ---------- The solution: html-webpack-plugin ----------
 * This plugin GENERATES the HTML page for us, with the correct <script> tag
 * added automatically.
 *
 *     npm install --save-dev html-webpack-plugin
 *
 * Then in the config file:
 *
 *     const HtmlWebpackPlugin = require('html-webpack-plugin');
 *
 *     module.exports = {
 *         entry: './src/my_file.js',
 *         plugins: [
 *             new HtmlWebpackPlugin(),
 *         ],
 *     };
 *
 *   - `require` the plugin, then create an instance of it with `new`. This is
 *     the usual pattern for webpack plugins (a plugin is a class).
 *   - `plugins` is a list of plugin instances. Each one can be given its own
 *     options object, e.g. new HtmlWebpackPlugin({ title: '...' }).
 *
 * Run `npx webpack` and an index.html appears in the output folder
 * (here: output/index.html), already containing a tag like:
 *
 *     <script defer src="output.js"></script>
 *
 * If we rename the bundle later, the next build updates this tag too.
 *
 * IMPORTANT: from now on, open output/index.html in the browser, not the
 * index.html in the project root. The root one is only the template.
 *
 * ---------- Using a template ----------
 * By default, the generated page has an empty <body>, which isn't much use.
 * We can give the plugin our own HTML file to use as a TEMPLATE. The plugin
 * copies it and adds the <script> tag:
 *
 *     plugins: [
 *         new HtmlWebpackPlugin({
 *             template: './index.html',
 *         }),
 *     ],
 *
 * This project's template is the index.html in the project root. Because the
 * plugin adds the <script> tag itself, the template must NOT contain one;
 * otherwise the page ends up with two (see the comment in index.html).
 *
 * ---------- Passing values from the config into the template ----------
 * Any option given to the plugin can be read from inside the template:
 *
 *     // webpack.config.cjs
 *     new HtmlWebpackPlugin({
 *         template: './index.html',
 *         title: 'Using webpack plugins',
 *     })
 *
 *     <!-- index.html (the template) -->
 *     <title><%= htmlWebpackPlugin.options.title %></title>
 *
 * `<%= ... %>` means "put the value of this JavaScript expression here". This
 * is the same idea as the `.ejs` (Embedded JavaScript) templates mentioned
 * earlier. In the generated output/index.html, it becomes:
 *
 *     <title>Using webpack plugins</title>
 */
