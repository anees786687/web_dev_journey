/**
 * Default exports
 * - [MDN: export default](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export#using_the_default_export)
 *
 * A module can export any number of values, but sometimes a module is built
 * around one main thing. For example:
 * - greet.js might contain just a `greet` function.
 * - api.js might contain just the settings for connecting to a server.
 *
 * For that one main thing, use `export default`.
 *
 * Rules:
 * - A module can have only ONE default export. Writing `export default` twice
 *   in the same file is a SyntaxError.
 * - Because there's only one, it doesn't need a name. The function below has no
 *   name at all; the importing file chooses what to call it.
 */

export default function () {
    console.log('Hello World!');
}

/**
 * The default can be any expression, not just a function. An object is common
 * for configuration or connection settings:
 *
 *     export default {
 *         baseUrl: 'https://example.com/api',
 *         timeoutMs: 5000
 *     };
 *
 * (This is commented out because this file already has a default export,
 * and a second one would be a SyntaxError.)
 */
