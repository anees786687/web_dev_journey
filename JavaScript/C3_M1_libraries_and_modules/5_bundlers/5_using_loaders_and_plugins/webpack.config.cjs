/**
 * ########## CONFIGURING WEBPACK ##########
 *
 * Running webpack with no configuration works, but real projects usually want
 * more control, for example:
 *   - a different entry point (the file webpack starts from)
 *   - a different name or folder for the output (the bundle)
 *   - a build tuned for debugging (development) or for the live site (production)
 *
 * All of these settings live in a config file in the project's root folder.
 * When you run `npx webpack`, it looks for one automatically:
 *   - if a config file exists, webpack reads its settings from it
 *   - if not, webpack uses its default settings
 *
 * Webpack recognises these names: `webpack.config.js`, `webpack.config.cjs`
 * and `webpack.config.mjs` (plus a few others).
 *
 * Full list of options: https://webpack.js.org/concepts/
 *
 *
 * ########## WHY `.cjs` AND NOT `.js`? ##########
 *
 * This file is written in CommonJS syntax (`require` + `module.exports`), which
 * is the syntax most webpack docs and tutorials use. Webpack runs this file
 * with Node, so Node decides which module system the file uses:
 *
 *   Extension | Treated as
 *   ----------|------------------------------------------------------------
 *   .cjs      | always CommonJS (`require`, `module.exports`)
 *   .mjs      | always an ES module (`import`, `export`)
 *   .js       | depends on "type" in package.json:
 *             |   "type": "module"         -> ES module
 *             |   no "type" / "commonjs"   -> CommonJS
 *
 * This project's package.json has "type": "module", so a `webpack.config.js`
 * would be treated as an ES module, and `require` would crash with:
 *   "ReferenceError: require is not defined in ES module scope"
 * Renaming the file to `.cjs` tells Node "this file is CommonJS" whatever
 * package.json says.
 *
 * The same config as an ES module would look like this (in a `.js` file here,
 * or a `.mjs` file in a CommonJS project):
 *
 *     import path from 'path';
 *
 *     export default {
 *         entry: './src/my_file.js',
 *         output: {
 *             filename: 'output.js',
 *             path: path.resolve(import.meta.dirname, 'output'),
 *         },
 *         mode: 'development',
 *     };
 *
 * (`__dirname` does not exist in ES modules; `import.meta.dirname` is the
 * ES-module version of it, available in recent versions of Node.)
 *
 *
 * ########## COMMONLY USED OPTIONS ##########
 *
 * 1. entry
 *    - The file webpack starts from: the ROOT of the dependency graph.
 *      Webpack reads it, follows every `import` in it, then every `import` in
 *      those files, and so on, until it has found all the code.
 *    - Default: './src/index.js'. Here it is changed to './src/my_file.js'.
 *    - The entry is a RELATIVE path (starting with `./`), measured from the
 *      folder where you run `npx webpack` (the project root).
 *
 * 2. output
 *    An object with two properties:
 *    - filename: the name of the bundle file.
 *        Default: 'main.js'. Here it is changed to 'output.js'.
 *    - path: the FOLDER the bundle is written to.
 *        Default: the `dist` folder inside the project.
 *        Here it is changed to an `output` folder.
 *
 *    `output.path` MUST be an ABSOLUTE path (the full path from the root of
 *    the disk), for example:
 *        /home/<your-name>/Desktop/.../5_using_loaders_and_plugins/output
 *    Typing that out by hand is a bad idea: it only works on YOUR computer, in
 *    THIS exact folder. Move the project, or open it on another machine, and
 *    the path is wrong. So we build the absolute path in code instead:
 *
 *    - `__dirname` is a variable Node gives every CommonJS file. It holds the
 *      absolute path of the folder that file is in (here, the project root).
 *    - `__dirname + '/output'` works, but it joins the strings by hand
 *      (Windows uses `\` between folders instead of `/`).
 *    - `path.resolve(__dirname, 'output')` is the usual way. `path` is a module
 *      built into Node (no npm install needed) for working with file paths.
 *      `resolve` joins the pieces into one absolute path, using the right
 *      separator for the operating system.
 *
 * 3. mode
 *    Changes how the bundle is built:
 *    - 'development': optimised for build speed and debugging. The bundle is
 *      longer, spread over many lines, and includes comments about webpack's
 *      own machinery, so it is readable when something goes wrong.
 *    - 'production' (the default): optimised for the end result. The bundle is
 *      minified (comments, whitespace and unused code removed, variable names
 *      shortened), so it is the smallest and fastest file to download, but
 *      hard for a human to read.
 *    - Use 'development' while building and 'production' for the version you
 *      deploy. Don't mix them up: a development build sends every visitor a
 *      much bigger file, and debugging a production build means reading
 *      minified code.
 *    - If `mode` is left out, webpack falls back to 'production' and prints a
 *      warning reminding you to set it.
 *
 * 4. devtool  (from the 4_source_maps lesson)
 *    - Controls whether, and how, webpack creates a SOURCE MAP: a file that
 *      maps each position in the bundle back to the original file and line,
 *      so error messages point at OUR code, not at the bundle.
 *    - 'source-map' writes a separate map file next to the bundle:
 *        output/output.js.map
 *    - Default: 'eval' in development mode (file names are right but line
 *      numbers aren't), and false (no source map) in production mode.
 *    - A source map contains a copy of the original code, so think before
 *      publishing one with a live site.
 *
 * 5. module.rules  (LOADERS, new in this lesson; full notes in src/my_file.js)
 *    - A list of rules. Each rule says: "for every imported file whose name
 *      matches `test`, run the loaders in `use`".
 *    - Loaders in `use` run from RIGHT TO LEFT.
 *    - Here: .css files go through css-loader (CSS into a JS module), then
 *      style-loader (module into a <style> tag on the page).
 *
 * 6. plugins  (PLUGINS, new in this lesson; full notes in src/my_file.js)
 *    - A list of plugin INSTANCES (created with `new`), each with its own options.
 *    - Here: html-webpack-plugin generates output/index.html from our template
 *      (./index.html) and adds the <script> tag for the bundle automatically.
 *
 *
 * ########## RUNNING IT ##########
 *
 *     npx webpack
 *
 * Webpack finds this config file by itself. The `output` folder will contain:
 *     output.js        the bundle (our JS + the CSS, via the loaders)
 *     output.js.map    its source map
 *     index.html       the page generated by html-webpack-plugin
 * Open output/index.html in the browser, and run the command again after
 * every change in `src` or in the template.
 */

// Load Node's built-in `path` module (CommonJS syntax: `require` instead of `import`).
const path = require('path');

// Load the plugin installed with `npm install --save-dev html-webpack-plugin`.
// It is a class, so the name starts with a capital letter, and we create an
// instance of it with `new` in the `plugins` list below.
const HtmlWebpackPlugin = require('html-webpack-plugin');

// `module.exports` is CommonJS's version of `export default`:
// whatever is assigned here is what webpack receives when it loads this file.
module.exports = {
    // Where webpack starts reading the code.
    entry: './src/my_file.js',

    // Where webpack writes the finished bundle: <project folder>/output/output.js
    output: {
        filename: 'output.js',
        path: path.resolve(__dirname, 'output'),
    },

    // Readable, unminified output while we are learning and debugging.
    mode: 'development',

    // Create a separate source map (output/output.js.map), so errors in the
    // browser point to the original file and line in `src`.
    devtool: 'source-map',

    // LOADERS: tell webpack how to handle files that aren't JavaScript.
    module: {
        rules: [
            {
                // Apply this rule to any imported file ending in .css (any case).
                test: /\.css$/i,
                // Run right to left: css-loader first, then style-loader.
                use: ['style-loader', 'css-loader'],
            },
        ],
    },

    // PLUGINS: add features to the build as a whole.
    plugins: [
        new HtmlWebpackPlugin({
            // Our HTML file to copy. The plugin adds the <script> tag itself.
            template: './index.html',
            // Available in the template as htmlWebpackPlugin.options.title.
            title: 'Using webpack plugins',
        }),
    ],
};
