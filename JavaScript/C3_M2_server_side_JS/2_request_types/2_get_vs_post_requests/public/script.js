/*
 * script.js (runs in the BROWSER, not in Node)
 * ---------
 * Takes over the registration form: instead of letting the browser submit
 * it the old-fashioned way (which reloads the page), we collect the values
 * ourselves, send them to the server as JSON with fetch(), and show the
 * server's reply under the form.
 */

// Grab the elements we need once, up front.
// "IP" = input field.
const form = document.querySelector('#formContainer form');
const fNameIP = document.getElementById('fName');
const lNameIP = document.getElementById('lName');
const emailIP = document.getElementById('userEmail');
const phoneIP = document.getElementById('phone')
const interestedCourseIP = document.getElementById('interestedCourse');
const submitFeedback = document.getElementById('submitFeedback');   // <p> that shows the server's reply

// 'submit' only fires after the browser's built-in checks pass
// (required, type="email", pattern=...). So by this point every field is filled in.
form.addEventListener('submit',(event)=>{
    // Stop the default behaviour (a full page reload and a form-encoded POST).
    // We'll send the data with fetch instead.
    event.preventDefault();

    // Radio buttons: find whichever one in the "gender" group is :checked.
    // This is looked up inside the handler because the choice can change
    // between submits.
    const genderIP = document.querySelector('input[name=gender]:checked');

    // Build the object that will be sent to the server.
    // These keys are exactly what ends up stored in users.json.
    const studentInfo = {
        'First_Name'    : fNameIP.value,
        'Last_Name'     : lNameIP.value,
        'Email'         : emailIP.value,
        'Phone'         : phoneIP.value,
        'Gender'        : genderIP.value,
        'Course'        : interestedCourseIP.value
    }


    console.log(studentInfo);

    // Clear the form and put the cursor back in the first field.
    // Safe to do now: the values are already copied into studentInfo.
    form.reset();
    fNameIP.focus();

    // Send the data to the server's POST /add_user route.
    fetch('/add_user', {
        method: 'POST',
        // Tells the server the body is JSON
        headers: {'Content-Type' : 'application/json'},
        // A request body must be text, so convert the object to a JSON string
        body : JSON.stringify(studentInfo)
    })
    // fetch resolves with a Response object; .text() reads its body as a
    // string (this is also a Promise, hence the second .then)
    .then((response)=>response.text())
    .then((content)=>{
        // Show the server's message (e.g. "User registered") for 3 seconds
        submitFeedback.textContent = content;
        setTimeout(()=>{
            submitFeedback.textContent = '';
        }, 3000);
    });
})
