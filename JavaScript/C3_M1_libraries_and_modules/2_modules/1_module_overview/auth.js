// to use the clear() function from cart.js, we have to import it
import {clear} from './cart.js'

let count = 0; // variable with the same name in both JS files

function recordFailedLogin(){
    count += 1;
    clear(); // a function imported from cart.js
}