/**
 * Absolute and relative paths
 *
 * - [MDN: What is a file path?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files)
 * - [Node.js: the path module](https://nodejs.org/api/path.html)
 * - [MDN: String.prototype.split()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split)
 *
 * A path says where a file or directory is. We have already seen how to link files
 * from a web page. Now the same idea is applied to files on a computer, which is what
 * the console and npm work with.
 *
 * Consider the following file system. By convention, a name ending with `/` is a directory.
 *
 *   /
 *   ├── home/
 *   │   ├── alice/
 *   │   │   ├── code/
 *   │   │   │   ├── personal-website/
 *   │   │   │   │   └── main.js
 *   │   │   │   └── data-analysis/
 *   │   │   └── Pictures/
 *   │   └── bob/
 *   │       └── Pictures/
 *   │           └── vacation.jpg
 *   └── shared/
 *
 * ----
 *
 * Four special directories
 *
 * `/`  is the root directory. Everything on the file system is inside it.
 * `.`  is the working directory: the one you are currently in, such as the folder
 *      you have open in VS Code or in a terminal.
 * `..` is the parent directory: the directory that contains the working directory.
 * `~`  is the home directory: the current user's own folder, `/home/alice` for Alice.
 *
 * ----
 *
 * Absolute vs relative paths
 *
 * An absolute path starts from the root and spells out every directory on the way down.
 * It means the same thing no matter where we are in the file system. For example:
 *
 *   /home/alice/code/personal-website/main.js
 *
 * A relative path starts at the working directory, so it only means something if we
 * know where we are. If the working directory is `/home/alice`, the relative path to
 * `main.js` is:
 *
 *   code/personal-website/main.js
 *
 * Working directory + relative path = absolute path:
 *
 *   /home/alice                       (working directory)
 * + code/personal-website/main.js     (relative path)
 * = /home/alice/code/personal-website/main.js   (absolute path)
 *
 * ----
 *
 * Going up
 *
 * To reach something outside the working directory, use `..`. If we are in `/home/alice`
 * and want `vacation.jpg`, we can write:
 *
 *   ../bob/Pictures/vacation.jpg
 *
 * We can work out the absolute path by folding the `..` in. Starting from `/home/alice`,
 * `..` cancels out `alice`, leaving `/home`, and then `bob/Pictures/vacation.jpg` is appended:
 *
 *   /home/alice/../bob/Pictures/vacation.jpg = /home/bob/Pictures/vacation.jpg
 *
 * Each `..` cancels out one directory, so a deeper working directory needs more `..`.
 * If the working directory is `/home/alice/code/personal-website` and we want `vacation.jpg`:
 *
 *   /home/alice/code/personal-website/../../../bob/Pictures/vacation.jpg = /home/bob/Pictures/vacation.jpg
 *
 * Count them off against the tree: up out of `personal-website`, up out of `code`,
 * up out of `alice`, and now we are in `/home`.
 *
 * ----
 *
 * The home shortcut
 *
 * `~` stands for the current user's home directory. If Alice is logged in:
 *
 *   ~/code/data-analysis = /home/alice/code/data-analysis
 *
 * ----
 *
 * Telling relative and absolute paths apart
 *
 * - Starts with `/` or `~`: absolute. The location is fully specified.
 *   (`~` is really a shortcut the terminal expands into an absolute path like `/home/alice`.)
 * - Anything else, including paths starting with `./` or `../`: relative. You need to know
 *   the working directory to know what it points at.
 */
