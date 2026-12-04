/**
 * Mixing default and named exports
 *
 * A module can have one default export AND any number of named exports.
 * Here, `isFreezing` is the main thing (the default), and the two
 * conversion functions are extra helpers (named exports).
 */
export function fahrenheitToCelsius(temp) {
  return (temp - 32) * 5 / 9;
}

export function celsiusToFahrenheit(temp) {
  return temp * 9 / 5 + 32;
}

// The default export can still have a name (`isFreezing`). That name is used
// inside this file, but importing files are free to call it something else.
export default function isFreezing(tempF) {
  return fahrenheitToCelsius(tempF) <= 0;
}
