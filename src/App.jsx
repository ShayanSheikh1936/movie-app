import React, { useState, useEffect } from 'react';

const API_KEY = '669731368dd3243db7811fc86a75552d';
const BASE_URL = 'https://api.themoviedb.org/3';
const ACTION_GENRE_ID = 28;

const MovieSearch = () => {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState(false);
  const [heroMovie, setHeroMovie] = useState(null);
  const [hoveredMovieId, setHoveredMovieId] = useState(null);

  // Fetch action movies for Netflix-style carousel
  const fetchActionMovies = async (pageNum = 1) => {
    setLoading(true);
    setError('');
    setSearchMode(false);
    try {
      const url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${ACTION_GENRE_ID}&page=${pageNum}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.results) {
        setMovies(data.results.slice(0, 10));
        setTotalPages(data.total_pages);
        // Pick a random movie for hero section (only on first page)
        if (pageNum === 1 && data.results.length > 0) {
          const randomIdx = Math.floor(Math.random() * data.results.length);
          setHeroMovie(data.results[randomIdx]);
        }
      } else {
        setMovies([]);
        setError('No movies found.');
        setHeroMovie(null);
      }
    } catch (err) {
      setError('Failed to fetch movies.');
      setMovies([]);
      setHeroMovie(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch movies by search query
  const fetchSearchedMovies = async (searchQuery) => {
    setLoading(true);
    setError('');
    setSearchMode(true);
    setHeroMovie(null);
    try {
      const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.results) {
        setMovies(data.results);
      } else {
        setMovies([]);
        setError('No movies found.');
      }
    } catch (err) {
      setError('Failed to fetch movies.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query.trim()) {
      fetchSearchedMovies(query);
    } else {
      fetchActionMovies(page);
    }
    // eslint-disable-next-line
  }, [query, page]);

  const handlePrev = () => {
    if (page > 1) setPage(page - 1);
  };
  const handleNext = () => {
    if (page < totalPages) setPage(page + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black p-0 flex flex-col items-center justify-between">
      <header className="w-full bg-gradient-to-r from-black via-gray-900 to-black py-6 px-8 flex items-center justify-between shadow-lg">
        <h1 className="text-4xl font-extrabold text-red-600 tracking-widest drop-shadow-lg">Watch_Zone</h1>
        <span className="text-white text-lg font-semibold">Latest Movies</span>
      </header>
      {/* Hero Section */}
      {!query.trim() && heroMovie && (
        <section
          className="w-full h-[420px] relative flex items-end mb-10"
          style={{
            backgroundImage: heroMovie.backdrop_path
              ? `url(https://image.tmdb.org/t/p/original${heroMovie.backdrop_path})`
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />
          <div className="relative z-10 p-10 max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 drop-shadow-lg">
              {heroMovie.title}
            </h2>
            <p className="text-lg text-gray-200 mb-6 line-clamp-4 drop-shadow-lg">
              {heroMovie.overview || 'No description available.'}
            </p>
            <div className="flex items-center space-x-4">
              <span className="bg-red-600 text-white px-4 py-1 rounded font-bold text-sm shadow">⭐ {heroMovie.vote_average || 'N/A'}</span>
              <span className="text-gray-300 text-sm">{heroMovie.release_date || 'N/A'}</span>
            </div>
          </div>
        </section>
      )}
      <div className="w-full max-w-7xl">
        <div className="flex justify-between items-center mb-6 px-2">
          <h2 className="text-2xl text-white font-bold">{query.trim() ? 'Search Results' : 'Action Movies'}</h2>
          <input
            type="text"
            className="w-72 px-4 py-2 rounded-lg border border-gray-700 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-red-500 shadow-lg"
            placeholder="Search for a movie..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        {loading ? (
          <div className="text-red-400 text-xl font-semibold animate-pulse ml-2">Loading...</div>
        ) : error ? (
          <div className="text-red-400 text-lg font-semibold ml-2">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 pb-4">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="bg-gray-900 rounded-lg shadow-lg overflow-hidden flex flex-col hover:scale-105 transition-transform duration-200 border-2 border-gray-800 relative group"
                onMouseEnter={() => setHoveredMovieId(movie.id)}
                onMouseLeave={() => setHoveredMovieId(null)}
              >
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-80 object-cover"
                  />
                ) : (
                  <div className="w-full h-80 bg-gray-700 flex items-center justify-center text-gray-400">No Image</div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-transparent to-transparent p-3">
                  <h3 className="text-lg font-bold text-white truncate">{movie.title}</h3>
                  <div className="flex items-center mt-1">
                    <span className="text-yellow-400 font-semibold text-sm mr-2">⭐ {movie.vote_average || 'N/A'}</span>
                    <span className="text-gray-300 text-xs">{movie.release_date || 'N/A'}</span>
                  </div>
                </div>
                {/* Hover Overlay */}
                <div
                  className={`absolute inset-0 bg-black/90 bg-opacity-90 text-white p-5 flex flex-col justify-center items-center transition-opacity duration-300 z-20 ${hoveredMovieId === movie.id ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                >
                  <h3 className="text-xl font-bold mb-2 text-center">{movie.title}</h3>
                  <p className="text-sm text-gray-200 mb-2 line-clamp-5 text-center">{movie.overview || 'No description available.'}</p>
                  <div className="flex flex-wrap gap-2 justify-center mb-2">
                    <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold">⭐ {movie.vote_average || 'N/A'}</span>
                    <span className="bg-gray-800 text-gray-200 px-3 py-1 rounded-full text-xs">{movie.release_date || 'N/A'}</span>
                  </div>
                  {movie.genre_ids && movie.genre_ids.length > 0 && (
                    <div className="flex flex-wrap gap-2 justify-center mt-2">
                      {movie.genre_ids.map((gid) => (
                        <span key={gid} className="bg-gray-700 text-gray-300 px-2 py-1 rounded-full text-xs">Genre ID: {gid}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {!query.trim() && (
          <div className="flex justify-center items-center mt-6 space-x-4">
            <button
              onClick={handlePrev}
              disabled={page === 1}
              className={`px-4 py-2 rounded bg-gray-800 text-white font-bold transition-colors duration-200 ${page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600'}`}
            >
              Previous
            </button>
            <span className="text-white font-semibold">Page {page}</span>
            <button
              onClick={handleNext}
              disabled={page === totalPages}
              className={`px-4 py-2 rounded bg-gray-800 text-white font-bold transition-colors duration-200 ${page === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600'}`}
            >
              Next
            </button>
          </div>
        )}
      </div>
      {/* Footer Section */}
      <footer className="w-full bg-black/90 py-6 mt-16 flex justify-center items-center border-t border-gray-800">
        <span className="text-gray-400 text-sm">&copy; {new Date().getFullYear()}<span className='text-red-600 font-bold'> WatchZone Movies</span>  &mdash; Powered by TMDB &mdash; Developed by <span className="text-red-600">Shayan Sheikh</span></span>
      </footer>
    </div>
  );
};

export default MovieSearch;
