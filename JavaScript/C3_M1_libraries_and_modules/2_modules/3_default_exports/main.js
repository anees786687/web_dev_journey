/**
 * Importing a default
 *
 * A default import has no curly braces, and you can give it any name you like.
 * This works whether or not the export had a name: the import name is
 * always your choice, because there's only one default per module to pick from.
 *
 * Trade-off: since every file can pick its own name, the same function might
 * be called `greet` in one file and `sayHello` in another. Named exports
 * avoid that because the names have to match (unless you rename them with `as`).
 */
import greet from './default-exports.js';

greet(); // Hello World!


/**
 * Importing a default and named values together
 *
 * The default comes first (no braces), then the named imports in { }.
 * Named imports can still be renamed with `as`.
 */
// import isFreezing, { fahrenheitToCelsius as f2c, celsiusToFahrenheit as c2f } from './weather-utils.js';

// console.log(isFreezing(31)); // true
// console.log(f2c(212));       // 100


/**
 * Where the default goes in a namespace import
 *
 * With `import * as name`, the object you get has a property for each named
 * export, plus a property called `default` that holds the default export.
 *
 * `default` is just the property's name. The function's own name (`isFreezing`)
 * doesn't show up on the object, so `weather.isFreezing` is undefined.
 */
import * as weather from './weather-utils.js';

console.log(weather.default(31));             // true, 31°F is below freezing
console.log(weather.fahrenheitToCelsius(212)); // 100
