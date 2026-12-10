/**
 * Webpack config for the "optimizing your bundle" lesson.
 * Full notes are in src/index.js.
 *
 * `entry` and `output` are not set, so webpack uses its defaults:
 *   entry:  ./src/index.js
 *   output: ./dist/main.js
 *
 * The file is `.cjs` because package.json has "type": "module" and this file
 * uses CommonJS syntax (`require` / `module.exports`).
 */

// Generates dist/index.html from our template and adds the <script> tag for
// the bundle to it automatically.
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    // Minified output, with unused code removed. This is webpack's default
    // anyway, but setting it explicitly removes the "mode not set" warning.
    mode: 'production',

    plugins: [
        new HtmlWebpackPlugin({
            template: './src/index.html',
        }),
    ],

    // Libraries NOT to bundle, because the page loads them some other way.
    // Here: `import _ from 'lodash'` uses the global variable `_` created by the
    // lodash CDN <script> in src/index.html, so lodash isn't in main.js.
    externals: {
        lodash: '_',
    },
};
