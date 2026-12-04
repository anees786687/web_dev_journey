/**
 * prevenDefault() and stopPropagation()
 * 
 * We saw that when a event occurs, it travels down the capture phase to reach the element where the event occurred
 * and the moves up from the element to the root in the bubbling phase.
 * 
 * There are two methods which allow us to interfere with this order; these methods are on the event object that are passed 
 * to the callback
 * 
 * stopPropagation - prevents the event from advancing any further. it stops the event at the element whose callback accepts 
 * the event object and calls this method on the event object, any event listener attached to the target element will still be fired
 * 
 * Consider the example below
 */


const outer = document.querySelector('#outer');
const inner = document.querySelector('#inner');
const button = document.querySelector('#btn');
const googleLink = document.querySelector('a');

outer.addEventListener('click', () => {
    console.log('outer capture')
}, true);
inner.addEventListener('click', () => {
    console.log('inner capture')
}, true);

// here we will stop the event at the capture phase of the event propagation
// when button element gives rise to an event
button.addEventListener('click', (event) => {
    event.stopPropagation();
    console.log('button capture')
}, true);


// no events from the bubbling phase will fire
// as the event stops propagating in the capturing phase itself
outer.addEventListener('click', () => {
    console.log('outer bubbling')
});
inner.addEventListener('click', () => {
    console.log('inner bubbling')
});
button.addEventListener('click', () => {
    console.log('button bubbling')
});

/**
 * Another method that is attached to the event object
 * 
 * preventDefault() - prevent default prevents the browser's built-in behaviour for that element
 * 
 * For example
 * - Clicking a link navigates to its `href`.
 * - Clicking a checkbox toggles it.
 * - Submitting a form reloads the page with the form's data.
 * - Pressing Enter in a form submits it.
 * 
 * preventDefault cancels the normal begaviour of the element
 * 
 * PS - preventDefault was used to prevent a form from refreshing few lessons ago!
 * 
 * Below is an example on an anchor element, when the element is clicked the link never loads
 * as we have called preventDefault() method on the click event
 * 
 * Do note that even though the default behaviour of the element is prvented, event propagation will still occur.
 * 
 * The following is printed
 * 
 * outer capture
 * inner capture
 * inner bubbling
 * outer bubbling
 * 
 * Why? cuz anchor is part of the inner div, so basically the event occurs on the inner div and the propagation chain is maintained
 */

googleLink.addEventListener('click',(event)=>{
    event.preventDefault();

});

