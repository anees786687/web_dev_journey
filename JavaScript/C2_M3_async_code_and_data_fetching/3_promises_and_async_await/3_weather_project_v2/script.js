// ===== Setup =====

// Grab the elements we need from the page once, up front.
const addressInput = document.querySelector('#address');
const submitButton = document.querySelector('#getWeather');
const results = document.querySelector('#results');

const API_KEY = ''; // get your key at https://www.weatherapi.com
const BASE_URL = 'https://api.weatherapi.com/v1/current.json?';


// ===== Rendering =====

// Builds the weather display from the API response and puts it in #results.
function showWeather(data) {
    const { location, current } = data; // pull out the two parts we use

    // Condition: text (e.g. "Sunny") + icon
    const condition = document.createElement('div');
    condition.id = 'condition';

    const conditionText = document.createElement('h3');
    conditionText.textContent = current.condition.text;

    const conditionIcon = document.createElement('img');
    conditionIcon.src = current.condition.icon;
    conditionIcon.alt = current.condition.text; // describes the image for screen readers

    condition.append(conditionText, conditionIcon);

    // Weather stats: city, humidity, temperature
    const weather = document.createElement('div');
    weather.id = 'weather';

    const city = document.createElement('p');
    // The \n shows up as a line break because the CSS uses white-space: pre-line
    city.textContent = `City:\n${location.name}, ${location.region}, ${location.country}`;

    const humidity = document.createElement('p');
    humidity.textContent = `Humidity:\n${current.humidity}%`;

    const temp = document.createElement('p');
    temp.textContent = `Temperature:\n${current.temp_c} °C`;

    weather.append(city, humidity, temp);

    // Replace whatever was shown before with the new result
    results.replaceChildren(condition, weather);
}

// Shows an error message in #results.
function showError(message) {
    const errMsg = document.createElement('p');
    errMsg.textContent = message;
    errMsg.style.color = 'red';
    results.replaceChildren(errMsg);
}


// ===== Fetching =====

async function getWeather() {
    const city = addressInput.value.trim();

    // Don't bother calling the API with an empty search
    if (!city) {
        showError('Please enter a city');
        return;
    }

    // URLSearchParams builds "key=...&q=..." and encodes special characters (spaces etc.)
    const params = new URLSearchParams({
        key: API_KEY,
        q: city,
    });
    
    try{
        const response = await fetch(BASE_URL + params.toString());
        if (!response.ok) {
            const err = new Error(`HTTP error: ${response.status}`);
            err.status = response.status;
            throw err; // jumps straight to .catch()
        }
        const data = await response.json();
        showWeather(data);
    }       
    catch(error){
        if (error.status === 400) {
            showError('Could not locate the city');
        } else if (error.status === 401 || error.status === 403) {
            showError('Invalid or missing API key');
        } else {
            showError('Something went wrong, please try again');
        }
    }
   
}


// ===== Events =====

submitButton.addEventListener('click', getWeather);

// Let the user press Enter in the input instead of clicking the button
addressInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') getWeather();
});
