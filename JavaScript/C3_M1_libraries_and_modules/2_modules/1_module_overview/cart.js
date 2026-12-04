let count = 0; // variable with the same name in both JS files

function addItem(item){
    count += 1;
}

// use the `export` keyword so this function can be imported by another module
export function clear() {
    count = 0;
}