/**
 * JSON formatted data
 *
 * - [MDN: JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)
 * - [MDN: JSON.stringify()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)
 * - [MDN: JSON.parse()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)
 * - [MDN: Response.json()](https://developer.mozilla.org/en-US/docs/Web/API/Response/json)
 *
 * JSON stands for JavaScript Object Notation. It is a format for representing structured
 * data as text, and it is commonly used for passing information over the internet.
 *
 * It looks like a JS object, so it is easy to read. Many other languages also support it.
 *
 * Why JSON exists: websites, APIs, databases and servers communicate using text. We cannot
 * send a JS object over the internet, only a string. JSON is the agreed-upon standard for
 * converting structured data (objects and arrays) into a string and back again.
 *
 * JS provides two methods for this conversion:
 * - `JSON.stringify(object)` converts an object into a JSON-formatted string.
 * - `JSON.parse(string)` converts a JSON-formatted string back into an object.
 */

const student = {
    name: 'Anees',
    age: 34,
    qualification: 'BTech EXTC',
    address: {
        city: 'Mumbai',
        area: 'Andheri'
    }
};

// Convert the object above into a string
const studentString = JSON.stringify(student);
console.log(typeof studentString, studentString); // 'string' '{"name":"Anees",...}'

// Convert the JSON string back into an object
console.log(JSON.parse(studentString));

/**
 * What JSON cannot represent:
 * - Functions: they are silently left out by JSON.stringify().
 * - Circular references: if object A references object B and B references A,
 *   JSON.stringify() throws a TypeError. One of the references must be removed.
 * - Object instances: a Promise, Date or any other class instance cannot be stored as-is.
 *   A Date is the exception: JSON.stringify() automatically calls date.toJSON(), which
 *   returns date.toISOString() (e.g. "2026-11-18T10:30:00.000Z"). After JSON.parse() it is
 *   just a string, so rebuild it with `new Date(string)`.
 */

const invalids = {
    name: 'Anees',
    func: function () {
        console.log(this.name);
    },
    today: new Date()
};

// `func` is dropped and `today` becomes an ISO string
console.log(JSON.stringify(invalids)); // {"name":"Anees","today":"2026-11-18T..."}

// Getting a real Date back after parsing
const parsedInvalids = JSON.parse(JSON.stringify(invalids));
console.log(typeof parsedInvalids.today);             // 'string'
console.log(new Date(parsedInvalids.today).getFullYear()); // e.g. 2026

// Circular reference example
// The links are added after the object exists, because an object literal
// cannot refer to itself while it is still being created.
const family = {
    parent: { name: 'Parent' },
    child: { name: 'Child' }
};
family.parent.child = family.child;  // parent -> child
family.child.parent = family.parent; // child -> parent (closes the circle)

// try/catch so the error is shown without stopping the rest of the script
try {
    JSON.stringify(family);
} catch (error) {
    console.log(error); // TypeError: Converting circular structure to JSON
}

/**
 * JSON and fetch
 *
 * Most APIs respond with JSON. There are two ways to handle it:
 *
 * 1. Call text() on the Response object, then parse it with JSON.parse()
 *
 *    fetch(url)
 *        .then((response) => response.text())
 *        .then((text) => {
 *            const data = JSON.parse(text);
 *            console.log(data);
 *        });
 *
 * 2. Call json() on the Response object, which reads the body and parses it in one step
 *
 *    fetch(url)
 *        .then((response) => response.json())
 *        .then((data) => {
 *            console.log(data);
 *        });
 *
 * Example using a real feed:
 */

const url = 'https://events.umich.edu/day/json?v=2';

fetch(url)
    .then((response) => {
        // fetch() only rejects on network failure, not on HTTP errors like 404 or 500,
        // so check response.ok before parsing
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
    })
    .then((events) => {
        // `events` is an array of objects, where each object represents one event
        for (const event of events) {
            const eventHeading = document.createElement('h2');
            eventHeading.textContent = event.combined_title;

            const eventDescription = document.createElement('p');
            eventDescription.textContent = event.description;

            document.body.append(eventHeading, eventDescription);
        }
    })
    .catch((error) => {
        console.log(error);
    });
