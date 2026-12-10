/**
 * ########## OPTIMIZING YOUR BUNDLE ##########
 *
 * This small app shows a button that fires confetti (in random shapes) when
 * clicked. It uses two libraries:
 *   - lodash           for `_.sample`, which picks a random item from an array
 *   - canvas-confetti  for the confetti itself
 *
 * By default, webpack copies ALL the code of every library we import into
 * dist/main.js. Libraries can be big, so the bundle gets big, and a big bundle
 * means a slower first page load. Below are three ways to make it smaller.
 *
 *
 * ---------- 1. Load a library from a CDN with `externals` ----------
 * A CDN (Content Delivery Network) is a set of servers around the world that
 * host popular files. Many sites use the same CDN copy of a library, so a
 * visitor's browser may already have it downloaded (cached).
 *
 * Step 1: load lodash from the CDN in the HTML template (src/index.html):
 *
 *     <script src="https://cdn.jsdelivr.net/npm/lodash@4.18.1/lodash.min.js"></script>
 *
 *   This script creates a GLOBAL variable called `_` (window._) that holds
 *   lodash. The version in the URL should match the one in package.json.
 *
 * Step 2: tell webpack NOT to bundle lodash, using `externals` in the config:
 *
 *     externals: {
 *         lodash: '_',
 *     }
 *
 *   Read this as: "when the code does `import ... from 'lodash'`, don't bundle
 *   lodash. Use the global variable `_` instead; it will already exist on the
 *   page." Our code stays the same (`import _ from 'lodash'`); webpack swaps in
 *   the global behind the scenes.
 *
 * Result, from webpack's build summary:
 *
 *     Without externals:
 *         ./src/index.js + 1 modules         27.7 KiB
 *         ./node_modules/lodash/lodash.js     533 KiB   <- all of lodash
 *
 *     With externals:
 *         ./src/index.js + 2 modules          28 KiB    <- lodash is gone
 *
 * (Those sizes are BEFORE minifying. The 28 KiB is mostly canvas-confetti,
 * which section 3 deals with.)
 *
 * The trade-off: the page now depends on the CDN being reachable, and the
 * lodash <script> tag must come BEFORE our bundle, so that `_` exists by the
 * time our code runs.
 *
 *
 * ---------- 2. Set `mode: 'production'` ----------
 * Production mode minifies the bundle and removes unused code. Webpack already
 * uses production mode when `mode` is missing, but it prints a warning, so it's
 * better to set it explicitly (as webpack.config.cjs now does).
 *
 *
 * ---------- 3. Dynamic import: load code only when it's needed ----------
 * A normal (static) import at the top of a file:
 *
 *     import confetti from 'canvas-confetti';
 *
 * puts the library in main.js, so EVERY visitor downloads it while the page
 * loads, even if they never click the button.
 *
 * A DYNAMIC import is a function call that can go anywhere, e.g. inside a
 * click handler:
 *
 *     const { default: confetti } = await import('canvas-confetti');
 *
 *   - import(...) returns a PROMISE that resolves to the module object.
 *   - The library's default export is in its `default` property, hence
 *     `{ default: confetti }` (destructuring, renaming `default` to `confetti`).
 *
 * When webpack sees import(...), it puts that library in a SEPARATE file (a
 * "chunk"). After building, a file like dist/685.js appears: that is
 * canvas-confetti. The browser only downloads it the first time the button is
 * clicked. After that it's cached, so later clicks don't download it again.
 *
 * The number in the name is an id webpack picks. To give the chunk a readable
 * name, add a "magic comment":
 *     import(/* webpackChunkName: "confetti" *\/ 'canvas-confetti')
 * (without the backslash; it's only there so it doesn't end this comment)
 *
 * The trade-off: on the FIRST click, the user has to wait for the chunk to
 * download, so on a slow connection there's a short delay before the confetti
 * appears.
 *
 * IMPORTANT: a dynamically imported library only exists INSIDE the code that
 * awaits it. Anything that uses `confetti`, including creating the shapes
 * below, must happen after the import, not at the top level of the file.
 *
 *
 * Useful links
 *   - canvas-confetti docs:   https://www.kirilv.com/canvas-confetti/
 *   - webpack externals:      https://webpack.js.org/configuration/externals/
 *   - webpack code splitting: https://webpack.js.org/guides/code-splitting/
 */

// lodash is listed in `externals`, so webpack does NOT bundle it. This import
// becomes the global `_` that the CDN <script> in src/index.html creates.
import _ from 'lodash';

// NO static import of canvas-confetti here: it is loaded with a dynamic
// import() inside the click handler, so it ends up in its own chunk.

const btn = document.querySelector('button#confetti');

// Options passed to confetti() on every click.
const confettiOptions = {
    scalar: 2,               // make each piece twice the normal size
    spread: 180,             // spread pieces across a half circle
    particleCount: 30,       // number of pieces per click
    origin: { y: -0.1 },     // start just ABOVE the top of the screen
    startVelocity: -35,      // negative = shoot downwards, so it rains down
    colors: ['#f93963', '#a10864', '#ee0b93'],
};

/**
 * Builds the three custom confetti shapes (SVG paths converted into shapes
 * canvas-confetti can draw). It needs the `confetti` library as a parameter,
 * because the library only becomes available after the dynamic import.
 */
function createShapes(confetti) {
    // pumpkin shape from https://thenounproject.com/icon/pumpkin-5253388/
    const pumpkin = confetti.shapeFromPath({
        path: 'M449.4 142c-5 0-10 .3-15 1a183 183 0 0 0-66.9-19.1V87.5a17.5 17.5 0 1 0-35 0v36.4a183 183 0 0 0-67 19c-4.9-.6-9.9-1-14.8-1C170.3 142 105 219.6 105 315s65.3 173 145.7 173c5 0 10-.3 14.8-1a184.7 184.7 0 0 0 169 0c4.9.7 9.9 1 14.9 1 80.3 0 145.6-77.6 145.6-173s-65.3-173-145.7-173zm-220 138 27.4-40.4a11.6 11.6 0 0 1 16.4-2.7l54.7 40.3a11.3 11.3 0 0 1-7 20.3H239a11.3 11.3 0 0 1-9.6-17.5zM444 383.8l-43.7 17.5a17.7 17.7 0 0 1-13 0l-37.3-15-37.2 15a17.8 17.8 0 0 1-13 0L256 383.8a17.5 17.5 0 0 1 13-32.6l37.3 15 37.2-15c4.2-1.6 8.8-1.6 13 0l37.3 15 37.2-15a17.5 17.5 0 0 1 13 32.6zm17-86.3h-82a11.3 11.3 0 0 1-6.9-20.4l54.7-40.3a11.6 11.6 0 0 1 16.4 2.8l27.4 40.4a11.3 11.3 0 0 1-9.6 17.5z',
        matrix: [0.020491803278688523, 0, 0, 0.020491803278688523, -7.172131147540983, -5.9016393442622945],
    });

    // tree shape from https://thenounproject.com/icon/pine-tree-1471679/
    const tree = confetti.shapeFromPath({
        path: 'M120 240c-41,14 -91,18 -120,1 29,-10 57,-22 81,-40 -18,2 -37,3 -55,-3 25,-14 48,-30 66,-51 -11,5 -26,8 -45,7 20,-14 40,-30 57,-49 -13,1 -26,2 -38,-1 18,-11 35,-25 51,-43 -13,3 -24,5 -35,6 21,-19 40,-41 53,-67 14,26 32,48 54,67 -11,-1 -23,-3 -35,-6 15,18 32,32 51,43 -13,3 -26,2 -38,1 17,19 36,35 56,49 -19,1 -33,-2 -45,-7 19,21 42,37 67,51 -19,6 -37,5 -56,3 25,18 53,30 82,40 -30,17 -79,13 -120,-1l0 41 -31 0 0 -41z',
        matrix: [0.03597122302158273, 0, 0, 0.03597122302158273, -4.856115107913669, -5.071942446043165],
    });

    // heart shape from https://thenounproject.com/icon/heart-1545381/
    const heart = confetti.shapeFromPath({
        path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
        matrix: [0.03333333333333333, 0, 0, 0.03333333333333333, -5.566666666666666, -5.533333333333333],
    });

    return [pumpkin, tree, heart];
}

// The shapes are created on the first click and then reused, so we don't
// rebuild them every time. `null` means "not created yet".
let shapes = null;

// `async` lets us use `await` inside the handler.
btn.addEventListener('click', async () => {
    // Download canvas-confetti the first time (later clicks reuse the cached
    // module), then take its default export and call it `confetti`.
    // this is known as lazy-loading
    const { default: confetti } = await import('canvas-confetti');

    if (shapes === null) {
        shapes = createShapes(confetti);
    }

    confetti({
        ...confettiOptions,            // copy all the options above
        shapes: [_.sample(shapes)],    // lodash: pick ONE random shape per click
    });
});
