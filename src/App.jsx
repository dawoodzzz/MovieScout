import { useState, useEffect } from "react";
import Search from "./components/Search.jsx";
import Spinner from "./components/Spinner.jsx";
import MovieCard from "./components/MovieCard.jsx";
import {useDebounce} from 'react-use';



const API_BASE_URL = "https://api.themoviedb.org/3";


const App = () => {
  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const API_OPTIONS = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
  };
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [movieList, setMovieList] = useState([]);
  const [isLoding, setIsLoding] = useState(false); 
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useDebounce(()=> setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query='') => {
      setIsLoding(true);
      setErrorMessage('');

    try {
      const endpoint =
      query
      ?`${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
       :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS);
      
      if (!response.ok) {
        setMovieList([]);
        throw new Error("Failed to fetch movies");
      }

      const data = await response.json();
      console.log(data);
      setMovieList(data.results || []);
      return data;
    } catch (error) {
      console.log(`error fetching movies: ${error}`);
      setErrorMessage(error.message || "Failed to fetch movies");
    }finally{
      setIsLoding(false);
    }
  };

  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  return (
    <main>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero-img.png" alt="hero Banner" />

          <h1>
            Find <span className="text-gradient">Movies</span> You'll Enjoy The
            Hassle
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>
        <section className="all-movies mt-[40px]">
          <h2>All movies</h2>
          
          {isLoding ?(
            <Spinner />
          ):errorMessage ? ( 
            <p className="text-red-500">{errorMessage}</p>
          ): 
          <ul>
            {movieList.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />

       ))}
          </ul>
          }

          {errorMessage && <p className="text-red-500">{errorMessage}</p>}
        </section>
      </div>
    </main>
  );
};

export default App;
