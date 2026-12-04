const movieDetailSection = document.querySelector('#movieDetailSection');
const searchSectionForm = document.querySelector('#searchSectionForm');
const searchInput = document.querySelector('#searchInput');
const movieResult = document.querySelector('#movieResult');
const MY_API_KEY = ''; // get your API key at https://www.omdbapi.com/
const BASE_URL = 'https://www.omdbapi.com/?';


function createMovieDetailListElement(tag, info){
    const liElement = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = `${tag}: `;
    liElement.append(span);
    liElement.append(info);

    return liElement;
}
function makeMovieDiv(result){
    const movieDiv = document.createElement('div');
    const movieImg = document.createElement('img');
    const movieDetail = document.createElement('ul');

    if(result.Response.trim().toLowerCase() === 'false'){
        movieResult.hidden = false;
        movieResult.textContent = `Movie not found...`
        movieResult.style.color = 'red';
        setTimeout(()=>movieResult.textContent="",2000);
        return;
    }
    const title = createMovieDetailListElement('Title',result.Title);
    const year = createMovieDetailListElement('Year',result.Year);
    const cast = createMovieDetailListElement('Cast',result.Actors);
    const genre = createMovieDetailListElement('Genre',result.Genre);

    movieDetail.append(title);
    movieDetail.append(year);
    movieDetail.append(cast);
    movieDetail.append(genre);

    movieImg.src = result.Poster;

    movieDiv.append(movieImg);
    movieDiv.append(movieDetail);
    movieDiv.classList.add('movie');
    movieDetailSection.append(movieDiv);
}

function fetchMovie(movie){
   
    
    const hasMovie = movieDetailSection.querySelector('.movie');
    if(hasMovie){
        hasMovie.remove();
    }
    const params = new URLSearchParams({
        t: movie,
        apikey: MY_API_KEY
    })

    const fullURL = BASE_URL + params.toString();

    fetch(fullURL)
        .then((response)=>{
            if(!response.ok)
                throw new Error(`HTTP error: ${response.status}`);
            
            return response.json();
        })
        .then((result) => {
            makeMovieDiv(result);
        })
        .catch((error)=>{
            console.log(error);
        });
}
searchSectionForm.addEventListener('submit',(event)=>{
    event.preventDefault();
    fetchMovie(searchInput.value);
})