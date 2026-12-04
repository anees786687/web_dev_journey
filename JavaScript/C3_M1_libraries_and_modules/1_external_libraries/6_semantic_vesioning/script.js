/**
 * Semantic Versioning
 * 
 * - [Semantic Versioning specification](https://semver.org/)
 * - [npm: about semantic versioning](https://docs.npmjs.com/about-semantic-versioning)
 * - [D3 release notes](https://github.com/d3/d3/releases)
 * - [MDN: String.prototype.split()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split)
 *
 * The version of almost any library we use is three numbers separated by `.`
 * For instance, lodash 4.17.21. This format is a set standard known as semantic versioning (SemVer).
 * The three numbers are not arbitrary; each one tells you what kind of change was made.
 *
 * Consider:
 *
 *    MAJOR . MINOR . PATCH
 *      4   .  17   .  21
 *
 * - The MAJOR version is incremented when there is a breaking change: anything that stops old code from working.
 * - The MINOR version is incremented when new features are added in a backward-compatible way (old uses still work).
 * - The PATCH version is incremented for backward-compatible bug fixes (and internal changes that don't affect how the library is used).
 *
 *
 * Say we publish a library named simple_math.js. Version 1.0.0 has two functions: add and subtract.
 *
 * Now we make 4 changes in turn:
 * 1. add is optimized further. Nothing about how it is used has changed, and no new feature is added. This is a patch: 1.0.1
 * 2. A bug in subtract is fixed. This again is a patch: 1.0.2
 * 3. A multiply function is added, and all existing calls still work. This is a minor bump: 1.1.0 (note that the patch number has gone back to 0)
 * 4. subtract is renamed to minus. Anyone calling subtract will now get an error, so this is a breaking change and the major version goes up: 2.0.0 (both minor and patch are reset)
 *
 * The resetting is part of the rule: bumping a number resets every number to its right back to zero.
 *
 * The version number is how you decide whether an upgrade is safe:
 * Going from `4.17.15` to `4.17.21` is a patch change: bug fixes, nothing you call has changed, so take it.
 * Going from `4.17.21` to `4.18.0` adds features you can ignore.
 * Going from `6.7.0` to `7.0.0` is the one to read the release notes for, because the maintainers are telling you something you were using may be gone or may behave differently.
 *
 * Note: versions starting with 0 (e.g. 0.3.2) are special. A 0.x.y version means the library is still in initial development,
 * and anything may change at any time, even in a minor bump.
 *
 *
 * This is also why CDNs and package tools let you say how much change you are willing to accept:
 * the latest patch of the version you pinned, the latest minor, the latest version overall, or one exact version and nothing else.
 * On the Lodash CDN page those are literally the choices in a dropdown.
 *
 * Pre-release versions:
 *
 * Sometimes a version has a suffix after the three numbers. For example, Chart.js has released versions like 4.0.0-alpha.3
 *
 * The suffix (everything after the `-`) marks a pre-release: a version published before the real 4.0.0 so devs can try it early.
 * A pre-release counts as LOWER than the plain version, so 4.0.0-alpha.3 comes before 4.0.0.
 * Anything with `alpha`, `beta` or `rc` (release candidate) in it is a version that is not yet finished.
 * PRODUCTION CODE WOULD NORMALLY NOT POINT TO PRE-RELEASE VERSIONS.
 *
 * Semantic versioning is a convention, not a guarantee. It is the most widely used versioning scheme there is,
 * but it is neither universal nor enforced. Maintainers can (and sometimes do) ship breaking changes in a minor or patch release by mistake.
 * So treat a version number as a statement of intent rather than a promise.
 *
 */
