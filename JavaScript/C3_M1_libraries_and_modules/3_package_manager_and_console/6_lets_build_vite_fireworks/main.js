/**
 * In this project we will create an application that uses this package
 * to show fireworks on the webpage. For this we will use a common build tool
 * called `Vite` https://vite.dev/
 * 
 * 1. First we install Vite - instructions can be found on the website. use the command npm install -D vite
 * as vite is development dependency rather than a lib that our code depends on 
 * 
 * 2. use npx vite to create a development server
 * 
 * 3. Now we install the fireworks.js lib using npm install fireworks-js (more info on https://github.com/crashmax-dev/fireworks-js/)
 */

// importing fireworks js
import {Fireworks} from 'fireworks-js'

const container = document.querySelector('.container');

const fireworks = new Fireworks(container);
fireworks.start()