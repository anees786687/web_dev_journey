// Start your solution here!
function setupQuoteGenerator(){

  const quoteButton = document.querySelector('#getQuoteButton');
  const quoteText = document.querySelector('#quoteText');
  const quoteAuthor = document.querySelector('#quoteAuthor');
  const loadingMessage = document.querySelector('#loadingMessage');
  const quoteContainer = document.querySelector('#quoteContainer');

  function fetchQuote(){
    return fetch("quotes.json")
      .then((response)=>{
        return response.json();
      })
      .then((json)=>{
        let randomIndex = Math.floor(Math.random() * json.length) + 0;
        return json[randomIndex];
      })
  }


  function displayQuote(quoteObject){
    quoteText.textContent = quoteObject.text;
    quoteAuthor.textContent = `— ${quoteObject.author}`;
    quoteContainer.classList.add('show');
    loadingMessage.textContent = '';
  }

  function showLoading(){
    loadingMessage.textContent = 'Loading quote...';
    quoteContainer.classList.remove('show');
    quoteText.textContent = '';
    quoteAuthor.textContent = '';
  }

  function handleError(error){
    quoteText.textContent = 'Failed to load quote';
    quoteAuthor.textContent = 'Please try again';
    loadingMessage.textContent = ''
    console.log('Failed to show quote!');
  }


  function loadQuote(){
    showLoading();
    fetchQuote()
      .then((quote)=>{
        displayQuote(quote);
      })
      .catch((error)=>{
        handleError(error);
      });
  }
  quoteButton.addEventListener('click',()=>{
    loadQuote();
  });

  loadQuote();
}

setupQuoteGenerator()