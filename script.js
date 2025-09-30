// OMDB API Key
if (!window.OMDB_API_KEY) window.OMDB_API_KEY = "2410d30"; // Replace with your own key

const elements = {
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    movieResults: document.getElementById('movieResults'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    modalWrap: document.getElementById("modalWrap"),
    modalPoster: document.getElementById("modalPoster"),
    modalTitle: document.getElementById("modalTitle"),
    modalYear: document.getElementById("modalYear"),
    modalRuntime: document.getElementById("modalRuntime"),
    modalGenres: document.getElementById("modalGenres"),
    modalPlot: document.getElementById("modalPlot"),
    ratingStars: document.getElementById("ratingStars"),
    reviewText: document.getElementById("reviewText"),
    reviewsList: document.getElementById("reviewsList"),
    saveReviewBtn: document.getElementById("saveReview"),
    clearReviewsBtn: document.getElementById("clearReviews"),
    closeModalBtn: document.getElementById("closeModal")
};

// Event listeners
document.addEventListener("DOMContentLoaded", () => {
    loadDefaultMovies();
    elements.searchBtn.addEventListener("click", searchMoviesHandler);
    elements.searchInput.addEventListener("keypress", e => {
        if (e.key === "Enter") searchMoviesHandler();
    });
    elements.closeModalBtn.addEventListener("click", () => elements.modalWrap.setAttribute("aria-hidden", "true"));
});

// Show loading
function showLoading(show) {
    elements.loadingSpinner.style.display = show ? "block" : "none";
    elements.movieResults.style.display = show ? "none" : "grid";
}

// Fetch movies from OMDb
async function fetchMovies(query) {
    try {
        const res = await fetch(`https://www.omdbapi.com/?apikey=${window.OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`);
        const data = await res.json();
        return data.Search || [];
    } catch (e) {
        console.error(e);
        return [];
    }
}

// Display movies
function displayMovies(movies, append = false) {
    if (!append) elements.movieResults.innerHTML = '';
    movies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";
        card.innerHTML = `
            <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/250x350?text=No+Image'}" alt="${movie.Title}">
            <h3>${movie.Title}</h3>
            <p>Year: ${movie.Year}</p>
            <div class="stars" id="stars-${movie.imdbID}">
                <span data-value="1">&#9733;</span>
                <span data-value="2">&#9733;</span>
                <span data-value="3">&#9733;</span>
                <span data-value="4">&#9733;</span>
                <span data-value="5">&#9733;</span>
            </div>
            <textarea placeholder="Write your review..." data-id="${movie.imdbID}"></textarea>
            <button onclick="saveReview('${movie.imdbID}')">Save Review</button>
            <div id="reviews-${movie.imdbID}" style="margin-top:5px;"></div>
        `;
        elements.movieResults.appendChild(card);
        setupStarRating(movie.imdbID);
        loadReviews(movie.imdbID);
    });
}

// Star rating
function setupStarRating(id) {
    const stars = document.querySelectorAll(`#stars-${id} span`);
    let rating = parseInt(localStorage.getItem(`rating-${id}`)) || 0;
    highlightStars(stars, rating);
    stars.forEach(star => {
        star.addEventListener("click", () => {
            rating = parseInt(star.dataset.value);
            localStorage.setItem(`rating-${id}`, rating);
            highlightStars(stars, rating);
        });
    });
}

function highlightStars(stars, rating) {
    stars.forEach(star => star.style.color = parseInt(star.dataset.value) <= rating ? "gold" : "gray");
}

// Save review
function saveReview(id) {
    const textArea = document.querySelector(`textarea[data-id='${id}']`);
    const text = textArea.value.trim();
    if (!text) return;
    const reviews = JSON.parse(localStorage.getItem(`review-${id}`)) || [];
    reviews.push(text);
    localStorage.setItem(`review-${id}`, JSON.stringify(reviews));
    textArea.value = '';
    loadReviews(id);
}

// Load reviews
function loadReviews(id) {
    const reviews = JSON.parse(localStorage.getItem(`review-${id}`)) || [];
    const container = document.getElementById(`reviews-${id}`);
    container.innerHTML = reviews.map(r => `<p>⭐ ${r}</p>`).join('');
}

// Search handler
async function searchMoviesHandler() {
    const query = elements.searchInput.value.trim();
    if (!query) return alert("Enter a movie name");
    showLoading(true);
    const movies = await fetchMovies(query);
    displayMovies(movies);
    showLoading(false);
}

// Default movies
const defaultMovies = [
    "tt27441481","tt27540542","tt15433956","tt1533748",
    "tt12392504","tt1825683","tt1630029","tt4154796",
    "tt2395427","tt0848228","tt0120737","tt0167261","tt1375666"
];

async function loadDefaultMovies() {
    for (let id of defaultMovies) {
        const res = await fetch(`https://www.omdbapi.com/?apikey=${window.OMDB_API_KEY}&i=${id}`);
        const movie = await res.json();
        displayMovies([movie], true); // append instead of replacing
    }
}
