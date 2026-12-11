/*
 * simple_server.js
 * ----------------
 * A small HTTP server written with only Node's built-in modules (no Express).
 *
 * It does two jobs:
 *   1. GET requests  -> sends back static files from the /public folder
 *                       (index.html, style.css, script.js, ...)
 *   2. POST /add_user -> receives a JSON user from the registration form
 *                       and saves it into users.json
 *
 * Run it with:  node simple_server.js   then open http://localhost:3000
 */

// Built-in Node modules (no npm install needed)
const http = require('http');   // create the web server
const fs = require('fs');       // read and write files on disk
const path = require('path');   // build file paths safely on any OS

const PORT = 3000;

// "FP" = file path. __dirname is the folder this file lives in, so these
// paths work no matter which folder you run `node` from.
const PUBLIC_FP = path.join(__dirname,'public');      // folder of files the browser may request
const USERS_FP = path.join(__dirname,'users.json');   // where registered users are stored

// Maps a file extension to its MIME type. The browser reads the
// Content-Type header to know how to treat a file (render HTML, apply CSS,
// run JS, show an image...). Without it, a CSS file might be ignored.
const CONTENT_TYPE  = {
    '.html' : 'text/html',
    '.css'  : 'text/css',
    '.js'   : 'text/javascript',
    '.jpg'  : 'image/jpeg',
    '.jpeg' : 'image/jpg',
    '.png'  : 'image/png',
    '.ico'  : 'image/x-icon'
};


// Creates users.json containing an empty object "{}".
// fs.writeFile uses a callback, so we wrap it in a Promise so callers can
// use .then()/.catch() or await.
function createUsersFile(filePath){
    return new Promise((resolve, reject)=>{
        fs.writeFile(filePath,JSON.stringify({}),(error)=>{
            if(error){
                reject(error);
                return;
            }

            resolve('File created!');
        })
    })
}

// Returns the Content-Type for a file based on its extension,
// e.g. "style.css" -> "text/css".
// Unknown extensions fall back to 'application/octet-stream', which means
// "some binary data" (browsers usually download it instead of showing it).
function getContentType(filePath){
    const ext = path.extname(filePath).toLowerCase();
    return CONTENT_TYPE[ext] || 'application/octet-stream';
}


// Reads users.json and resolves with its contents as a plain string.
// (Turning that string into an object is done later with JSON.parse.)
function getUsers(filePath){
    return new Promise((resolve, reject)=>{
        // 'utf8' makes readFile give us text instead of a raw Buffer
        fs.readFile(filePath,'utf8',(error,content)=>{
            if(error){
                reject(new Error(`Failed to read file at ${filePath}: ${error.message}`));
                return;
            }

            resolve(content);
        })
    })
}

// Adds one user to users.json.
// Steps: read the file -> parse to an object -> add the user -> turn back
// into a string -> write the whole file again.
// Because this is an async function, it always returns a Promise, and any
// error thrown inside it becomes a rejected Promise for the caller to catch.
async function addUser(filePath, user){
    // 1. Read the current contents of users.json (as a string)
    let users = await getUsers(filePath);

    // 2. Parse the JSON string into a JS object. If the file is corrupted,
    //    JSON.parse throws; we re-throw with a clearer message.
    try{
        users = JSON.parse(users);
    }
    catch(parserError){
        throw new Error(`JSON parser error: ${parserError.message}`);
    }

    // 3. Pick the next ID from how many users already exist
    //    (2 users saved -> the new one becomes "user_3").
    //    The spread (...users) copies all existing users into a new object,
    //    and [`user_${...}`] is a "computed key": the key name is built at runtime.
    let userID = Object.keys(users).length;
    users = {...users, [`user_${userID + 1}`]: user};
    console.log(users);


    // 4. Turn the object back into a JSON string so it can be saved as text
    users = JSON.stringify(users);

    // 5. Overwrite users.json with the updated data
    return new Promise((resolve, reject)=>{
        fs.writeFile(filePath,users,(error)=>{
            if(error){
                reject(new Error(`Error while writing to file at ${filePath}: ${error.message}`));
                return;
            }

            resolve('User added!');
        });
    });
}

// On startup: if users.json doesn't exist yet, create it with an empty
// object so that addUser() always has a valid file to read.
// If even that fails, stop the program (exit code 1 = "ended with an error").
if(!fs.existsSync(USERS_FP)){
    createUsersFile(USERS_FP)
        .then((response)=>{
            console.log(response);
        })
        .catch((error)=>{
            console.error(error);
            process.exit(1);
        })
}


// The request handler: this function runs once for EVERY request the server
// receives. `req` describes what the browser asked for (method, URL, body),
// and `res` is what we use to send the answer back.
const server = http.createServer(async (req,res)=>{
    // Get just the path part of the URL (e.g. "/style.css"), without any
    // ?query string. new URL() needs a full address, so we give it a dummy
    // base 'http://localhost'.
    // decodeURIComponent turns things like "%20" back into a space. It throws
    // on broken input such as "/%E0", so we catch that and answer 400
    // instead of letting the whole server crash.
    let url = '';
    try{
        url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    }catch(error){
        res.writeHead(400,{'Content-Type':'text/plain'});
        res.end('400 Bad Request');
        return;
    }

    // Visiting the site root ("/") should show the home page
    if(url === '/' || url === '/index.html'){
        url = 'index.html';
    }

    // ---------- ROUTE: POST /add_user (save a new user) ----------
    if(req.method === 'POST' && url === '/add_user'){
        // A request body doesn't arrive all at once. It comes in pieces
        // ("chunks"), and the 'data' event fires once per chunk.
        // We glue the chunks together into one string.
        let body = '';
        req.on('data',(chunk)=>{
            body += chunk.toString();
        });


        // The 'end' event fires once the LAST chunk has arrived, so only
        // here do we have the complete body and can safely parse it.
        let user = null;
        req.on('end', async ()=>{
            // Validate what the client sent. Never trust it blindly!
            // We only accept a real object like {"First_Name": "..."}.
            // typeof null and typeof [] are both 'object' in JS, so
            // those two need their own extra checks.
            // Invalid JSON makes JSON.parse throw, which also lands in catch.
            try{
                user = JSON.parse(body);
                if(typeof user !== 'object' || user === null || Array.isArray(user)){
                    throw new Error();
                }
            }
            catch(error){
                // 400 = "the client sent something wrong"
                res.writeHead(400,{'Content-Type' : 'text/plain'});
                res.end('400 Bad Request');
                return;
            }

            // Save the user to users.json
            try{
                const userAdded = await addUser(USERS_FP, user);
                // 201 = "Created": the standard reply when something new was saved
                res.writeHead(201,{'Content-Type' : 'text/plain'});
                res.end('User registered');
            }
            catch(error){
                // 500 = "something went wrong on the server's side"
                // (e.g. users.json couldn't be read or written)
                res.writeHead(500,{'Content-Type' : 'text/plain'});
                res.end('500 Internal Server Error');
            }
        });
        // Return now: the response is sent later, inside the 'end' handler.
        return;
    }

    // ---------- Everything else: serve a static file from /public ----------

    // Turn the URL into a real path on disk, e.g.
    // "/style.css" -> ".../2_get_vs_post_requests/public/style.css"
    const filePath = path.join(PUBLIC_FP, url);

    // Security check (stops "path traversal"): a URL like "/../users.json"
    // would point OUTSIDE the public folder. If the final path doesn't start
    // with the public folder, refuse with 403 Forbidden.
    if(!filePath.startsWith(PUBLIC_FP + path.sep)){
        res.writeHead(403, {'Content-Type' : 'text/plain'});
        res.end('403 Forbidden');
        return;
    }

    // Read the file and send it to the browser.
    // No 'utf8' here on purpose: we get a raw Buffer, which also works for
    // images and other binary files.
    fs.readFile(filePath,(error, content)=>{
        if(error){
            // ENOENT = "Error NO ENTry": the file doesn't exist
            // EISDIR = the path is a folder, not a file
            if(error.code === "ENOENT" || error.code === "EISDIR"){
                res.writeHead(400,{'Content-Type' : 'text/plain'});
                res.end('400 Bad Request');
            }
            else{
                res.writeHead(500,{'Content-Type' : 'text/plain'});
                res.end('500 Internal Server Error');
            }
            return;
        }

        // 200 = OK. Send the file along with the right Content-Type.
        res.writeHead(200, {'Content-Type' : getContentType(filePath)});
        res.end(content);
    });

});

// Start listening for requests on the chosen port.
// The callback runs once the server is ready.
server.listen(PORT,()=>{
    console.log(`Server started! http://localhost:3000`);
})

