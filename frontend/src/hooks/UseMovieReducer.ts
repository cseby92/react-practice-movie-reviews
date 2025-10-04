import { useEffect, useReducer } from "react";

export type Movie = {
    id: number;
    title: string;
    createdAt: Date;
    reviewCount: number;
    avgRating: number;
    releaseYear: number;
};

export type Review = {
    id: number;
    movieId: number;
    comment: string;
    createdAt: Date;
    rating: number;
};

type State = {
    movies: Movie[];
    isLoading: boolean;
    error: string | undefined;
    ratingFilter: number | undefined;
    showReviewsFor: number | undefined;
    reviews: Review[];
    newMovieName: string | undefined;
    newMovieYear: number | undefined;
    rating: number | undefined;
    comment: string;
};

type Action =
    | { type: "FETCH_MOVIES_START" }
    | { type: "FETCH_MOVIES_SUCCESS"; payload: Movie[] }
    | { type: "FETCH_MOVIES_ERROR"; payload: string }
    | { type: "FETCH_REVIEWS_SUCCESS"; payload: Review[] }
    | { type: "ADD_MOVIE_SUCCESS"; payload: Movie }
    | { type: "ADD_RATING"; payload: Review }
    | { type: "SET_RATING_FILTER"; payload: number | undefined }
    | { type: "SET_NEW_MOVIE_NAME"; payload: string | undefined }
    | { type: "SET_NEW_MOVIE_YEAR"; payload: number | undefined }
    | { type: "SET_SHOW_REVIEWS_FOR"; payload: number | undefined }
    | { type: "SET_RATING"; payload: number | undefined }
    | { type: "SET_COMMENT"; payload: string }
    | { type: "ORDER_BY_TITLE" };

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "FETCH_MOVIES_START":
            return { ...state, isLoading: true, error: undefined };
        case "FETCH_MOVIES_SUCCESS":
            return { ...state, isLoading: false, movies: action.payload };
        case "FETCH_MOVIES_ERROR":
            return { ...state, isLoading: false, error: action.payload };

        case "FETCH_REVIEWS_SUCCESS":
            return { ...state, reviews: action.payload };

        case "ADD_MOVIE_SUCCESS":
            return { ...state, movies: [...state.movies, action.payload] };

        case "ADD_RATING": {
            const updatedMovies = state.movies.map((movie) =>
                movie.id === action.payload.movieId
                    ? {
                        ...movie,
                        reviewCount: movie.reviewCount + 1,
                        avgRating:
                            (movie.avgRating * movie.reviewCount + action.payload.rating) /
                            (movie.reviewCount + 1),
                    }
                    : movie
            );
            return {
                ...state,
                movies: updatedMovies,
                reviews: [...state.reviews, action.payload],
                rating: undefined,
                comment: "",
            };
        }

        case "ORDER_BY_TITLE":
            return {
                ...state,
                movies: [...state.movies].sort((a, b) =>
                    a.title.localeCompare(b.title)
                ),
            };

        case "SET_RATING_FILTER":
            return { ...state, ratingFilter: action.payload };

        case "SET_NEW_MOVIE_NAME":
            return { ...state, newMovieName: action.payload };

        case "SET_NEW_MOVIE_YEAR":
            return { ...state, newMovieYear: action.payload };

        case "SET_SHOW_REVIEWS_FOR":
            return {
                ...state,
                showReviewsFor:
                    state.showReviewsFor === action.payload ? undefined : action.payload,
            };

        case "SET_RATING":
            return { ...state, rating: action.payload };

        case "SET_COMMENT":
            return { ...state, comment: action.payload };

        default:
            return state;
    }
}

export function useMoviesReducer() {
    const [state, dispatch] = useReducer(reducer, {
        movies: [],
        isLoading: false,
        error: undefined,
        ratingFilter: undefined,
        showReviewsFor: undefined,
        reviews: [],
        newMovieName: undefined,
        newMovieYear: undefined,
        rating: undefined,
        comment: "",
    });


    async function fetchMovies(rating?: number) {
        try {
            dispatch({ type: "FETCH_MOVIES_START" });
            const url = rating
                ? `http://localhost:3001/api/movies?minRating=${rating}`
                : `http://localhost:3001/api/movies`;
            const res = await fetch(url);
            const data: Movie[] = await res.json();
            dispatch({ type: "FETCH_MOVIES_SUCCESS", payload: data });
        } catch (err) {
            if (err instanceof Error) {
                dispatch({ type: "FETCH_MOVIES_ERROR", payload: err.message });
            }
        }
    }

    async function fetchReviewsFor(movieId: number) {
        const res = await fetch(`http://localhost:3001/api/movies/${movieId}/reviews`);
        const reviews: Review[] = await res.json();
        dispatch({ type: "FETCH_REVIEWS_SUCCESS", payload: reviews });
    }

    async function addMovie(title: string, releaseYear: number) {
        const res = await fetch(`http://localhost:3001/api/movies`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, releaseYear }),
        });
        const newMovie: Movie = await res.json();
        dispatch({ type: "ADD_MOVIE_SUCCESS", payload: newMovie });
    }

    async function addRating(movieId: number, comment: string, rating: number) {
        const res = await fetch(`http://localhost:3001/api/movies/${movieId}/reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ comment, rating }),
        });
        const newReview: Review = await res.json();
        dispatch({ type: "ADD_RATING", payload: newReview });
    }


    useEffect(() => {
        fetchMovies(state.ratingFilter);
    }, [state.ratingFilter]);

    useEffect(() => {
        if (state.showReviewsFor) {
            fetchReviewsFor(state.showReviewsFor);
        }
    }, [state.showReviewsFor]);

    return { state, dispatch, fetchMovies, addMovie, addRating };
}
