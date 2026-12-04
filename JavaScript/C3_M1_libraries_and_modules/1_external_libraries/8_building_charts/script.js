const userIPInfo = document.querySelector('#userIpInfo');
const locationIP = document.querySelector('input#location');
const getWeather = document.querySelector('#getWeather');
const response = document.querySelector('#response');

function showError(err){
    response.textContent = '';
    response.textContent = err
}

async function getWeatherFunc(location) {
    
    let weatherData = null;
    let geoCodeData = null;
    // first we geocode the location using googles geocode API
   
    const geoCodeParams = new URLSearchParams({ name: location, count: 1 });
    const geoCodeFullURL = 'https://geocoding-api.open-meteo.com/v1/search?' + geoCodeParams.toString();

    
    try {
        const geocode_response = await fetch(geoCodeFullURL);
        geoCodeData = await geocode_response.json();
        if(!geocode_response.ok)
            throw new Error(`HTTP Error: ${geocode_response.status}`);
        const { latitude, longitude } = geoCodeData.results[0];

        const weatherParams = new URLSearchParams({
            latitude, longitude,
            daily: 'temperature_2m_mean',
            forecast_days: 7,
            timezone: 'auto'
        });
        const weatherFullURL = 'https://api.open-meteo.com/v1/forecast?' + weatherParams.toString();

        const weatherResponse = await fetch(weatherFullURL);
        if(!weatherResponse.ok)
            throw new Error(`HTTP Error: ${weatherResponse.status}`);
        weatherData = await weatherResponse.json();

    }catch(error){
        showError(error.toString());
    }

    return weatherData;
}



// lives outside the handler so it remembers the chart from the previous click
let chart = null;

getWeather.addEventListener('click', async () => {
    const ctx = document.getElementById('myChart');

    const location = locationIP.value
    if(location === ''){
        showError('Please enter city name!');
        return;
    }
    const weather = await getWeatherFunc(location);
    if(!weather) {
        showError('City not recognized!');
        return;
    }
    
    // clear any previous error messages;
    response.textContent = `Showing temperature forecast for ${location.charAt(0).toUpperCase() + location.slice(1)}`;
    // array of dates for the three day forecast
    let days = weather.daily.time;

    // array of avg temps for the three day forecast
    let temps = weather.daily.temperature_2m_mean;


    // a canvas can only hold one chart, so remove the old one first
    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'line',
        data: {
        labels: days,
        datasets: [{
                label: 'Temperature',
                data: temps,
                borderWidth: 1
            }]
        }
    });

})