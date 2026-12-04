/**
 * - [npm: npm install](https://docs.npmjs.com/cli/v10/commands/npm-install)
 * - [npm: package.json](https://docs.npmjs.com/cli/v10/configuring-npm/package-json)
 * - [npm: about semantic versioning](https://docs.npmjs.com/about-semantic-versioning)
 * - [npm: package-lock.json](https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json)
 * - [npm: npm run](https://docs.npmjs.com/cli/v10/commands/npm-run-script)
 * - [npm: about devDependencies](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#devdependencies)
 * - [Node.js: determining module system](https://nodejs.org/api/packages.html#determining-module-system)
 * - [MDN: JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)
 *
 * ----
 *
 * npm install
 *
 * "This command installs a package and any packages that it depends on."
 * There are two common ways to use it:
 *
 *   npm install lodash    // add a NEW package to the project
 *   npm install           // no name: install everything already listed in package.json
 *
 * `npm i` is a shortcut for `npm install`.
 *
 * When you name a package, npm does three things:
 *   1. downloads it into the `node_modules` folder
 *   2. adds it to `dependencies` in package.json
 *      ("`npm install` saves any specified packages into `dependencies` by default")
 *   3. writes the exact version it picked into package-lock.json
 *
 * Useful variations:
 *
 *   npm install lodash@4.17.21   // a specific version
 *   npm install -D some-tool     // --save-dev: goes in `devDependencies` (tools only
 *                                //   needed while developing, like test frameworks)
 *   npm install -E lodash        // --save-exact: saves "4.18.1" instead of "^4.18.1"
 *   npm install -g some-tool     // --global: installs for your whole computer,
 *                                //   not just this project
 *
 * The no-name version is what you run after downloading someone else's project
 * (or your own on a new computer): package.json says what's needed, and npm fetches it.
 *
 * ----
 *
 * package.json
 *
 * The file that describes this project. It "must be actual JSON, not just a
 * JavaScript object literal", so keys need double quotes and there are no comments
 * or trailing commas. `npm init` creates it. The fields in this folder's package.json:
 *
 *   "name", "version"    what the project is called, and which version it is
 *   "description"        a short sentence about it
 *   "main"               "the primary entry point to your program" (here `index.js`)
 *   "scripts"            commands you can run with `npm run <name>`, e.g. `npm test`
 *   "type": "module"     lets this file use `import` instead of `require()`
 *   "dependencies"       "a simple object that maps a package name to a version range":
 *                          "lodash": "^4.18.1"
 *
 * How main works
 *
 *   `main` is the entry point when someone loads the WHOLE package by its name.
 *   For example, `import _ from 'lodash'` in this file:
 *     1. 'lodash' has no `./` in front, so Node looks for `node_modules/lodash/`
 *     2. it reads `node_modules/lodash/package.json`, which has "main": "lodash.js"
 *     3. it loads `node_modules/lodash/lodash.js`, and that's what `_` becomes
 *   You never need to know the file is called lodash.js. `main` handles that.
 *
 *   When you run a specific file yourself, `main` is ignored:
 *     node index.js   // runs index.js, doesn't look at main
 *     node .          // "run this folder": DOES use main (here, index.js)
 *
 *   If `main` is left out, it defaults to `index.js`. It mostly matters once you
 *   publish a package for other people to load by name.
 *
 * dependencies vs devDependencies
 *
 *   dependencies      packages the code needs to RUN. This file does
 *                     `import _ from 'lodash'`, so without lodash it would crash.
 *   devDependencies   tools that help while WORKING ON the project but are never
 *                     imported by the code, e.g. a testing tool, a code formatter
 *                     like Prettier, or a tool that restarts `node` when you save.
 *
 *   Quick test: does my code `import` or `require` it?
 *     yes -> dependency         npm install lodash
 *     no  -> devDependency      npm install -D prettier
 *
 *   Running `npm install` in your own project installs BOTH kinds, because you are
 *   the one working on it. The split matters later:
 *     - when an app is set up on a server to run for real, it's often installed with
 *       `npm install --omit=dev`, which skips the devDependencies
 *     - when someone installs a package you published, they get its dependencies
 *       but not its devDependencies (they only need it to run)
 *
 * How scripts work
 *
 *   "scripts" is "a dictionary containing script commands": each key is a nickname,
 *   and each value is a terminal command. Instead of remembering and typing a long
 *   command, you give it a short name and run it with `npm run <name>`:
 *
 *     "scripts": {
 *       "dev": "node index.js"
 *     }
 *
 *     npm run dev     // npm looks up "dev" and runs `node index.js` for you
 *
 *   - `npm run` on its own lists every script in package.json.
 *   - A few names are special and work without `run`: `npm start`, `npm test`,
 *     `npm stop`, `npm restart`. For any other name you need `npm run`.
 *   - Scripts run from the project's root folder (the one with package.json),
 *     so paths in them like `index.js` are relative to that folder.
 *   - Scripts can use packages from `node_modules` by name. If `prettier` is a
 *     devDependency, `"format": "prettier --write ."` works, even though typing
 *     `prettier` straight into the terminal wouldn't. npm adds `node_modules/.bin`
 *     to the places it looks for commands while a script runs.
 *   - Adding `pre` or `post` to a script's name runs it automatically before or after
 *     that script: a "prebuild" script runs right before `npm run build`.
 *
 *   The "test" script `npm init` put in this package.json is just a placeholder:
 *
 *     "test": "echo \"Error: no test specified\" && exit 1"
 *
 *   `echo` prints the message, and `exit 1` ends with an error code (anything other
 *   than 0 means "failed"). So `npm test` reports a failure until you replace it with
 *   a real test command. The `\"` is how you put a double quote inside a JSON string.
 *
 * ----
 *
 * Semantic versioning (semver)
 *
 * Package versions have three numbers, MAJOR.MINOR.PATCH, e.g. 4.18.1:
 *
 *   PATCH (4.18.1 -> 4.18.2)  backward compatible bug fixes
 *   MINOR (4.18.1 -> 4.19.0)  backward compatible new features
 *   MAJOR (4.18.1 -> 5.0.0)   "changes that break backward compatibility"
 *
 * "Backward compatible" means code that worked with the old version still works.
 * A MAJOR bump is a warning: your code might need changes.
 *
 * The symbol in front of the version in package.json says which updates are allowed:
 *
 *   "4.18.1"    exactly 4.18.1, nothing else
 *   "~4.18.1"   patch updates only: 4.18.2 is OK, 4.19.0 is not
 *   "^4.18.1"   minor and patch updates: 4.19.0 is OK, 5.0.0 is not
 *   "*"         any version at all (risky)
 *
 * npm uses `^` by default, so this project accepts any lodash 4.x.x from 4.18.1 up,
 * but never 5.0.0, which might break this code.
 *
 * ----
 *
 * package-lock.json
 *
 * Created automatically. It "describes the exact tree that was generated, such that
 * subsequent installs are able to generate identical trees".
 *
 * package.json says "any lodash from ^4.18.1". package-lock.json records exactly
 * which one was installed:
 *
 *   "version":   "4.18.1"                                 the exact version
 *   "resolved":  "https://registry.npmjs.org/lodash/..."  where it was downloaded from
 *   "integrity": "sha512-..."                             a fingerprint to check the
 *                                                         download wasn't changed
 *
 * It also lists the packages your packages depend on, which package.json doesn't.
 *
 * It "is intended to be committed into source repositories" so that everyone who
 * runs `npm install` on this project gets exactly the same versions. Don't edit it
 * by hand; npm keeps it up to date.
 *
 * ----
 *
 * What to commit to git
 *
 *   package.json        yes, it lists what the project needs
 *   package-lock.json   yes, it lists the exact versions
 *   node_modules/       no. It's big and can be rebuilt anytime with `npm install`.
 *                       Add `node_modules/` to a .gitignore file.
 *                       (It also has its own hidden `node_modules/.package-lock.json`,
 *                       a cache npm uses to speed things up.)
 *
 * ----
 *
 * The code below
 *
 * `import _ from 'lodash'` loads the package npm installed. There's no `./` or `../`
 * in front of 'lodash', so Node doesn't treat it as a path. It looks in `node_modules`.
 * By convention, lodash is imported as `_`.
 * `_.shuffle()` returns a new array with the items in random order, so each run of
 * `node index.js` prints a different order.
 */


import _ from 'lodash'

console.log(_.shuffle([12,35,34,123,5323,23]));