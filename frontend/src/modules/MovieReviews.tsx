import { Loading } from "./Loading.tsx";
import {useMoviesReducer} from "../hooks/UseMovieReducer.ts";

export default function MovieReviews() {
    const { state, dispatch, addMovie, addRating } = useMoviesReducer();

    const handleSubmitMovie = async () => {
        if (state.newMovieName && state.newMovieYear) {
            await addMovie(state.newMovieName, state.newMovieYear);
        }
    };

    const handleSubmitReview = async () => {
        if (state.showReviewsFor && state.comment && state.rating) {
            await addRating(state.showReviewsFor, state.comment, state.rating);
        }
    };

    if (state.error) {
        return <div>{state.error}</div>;
    }

    return (
        <>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "auto" }}>
                <span>Search above rating</span>
                <input
                    type="number"
                    value={state.ratingFilter ?? ""}
                    onChange={(e) =>
                        dispatch({
                            type: "SET_RATING_FILTER",
                            payload: e.target.value ? Number(e.target.value) : undefined,
                        })
                    }
                />
                <button onClick={() => dispatch({ type: "SET_RATING_FILTER", payload: undefined })}>
                    Clear
                </button>
            </div>

            {state.isLoading ? (
                <Loading />
            ) : (
                <>
                    {/* Új film hozzáadása */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "auto" }}>
                        <label>
                            Title:
                            <input
                                type="text"
                                onChange={(e) =>
                                    dispatch({ type: "SET_NEW_MOVIE_NAME", payload: e.target.value })
                                }
                            />
                        </label>
                        <label>
                            Year:
                            <select
                                value={state.newMovieYear ?? ""}
                                onChange={(e) =>
                                    dispatch({
                                        type: "SET_NEW_MOVIE_YEAR",
                                        payload: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                }
                            >
                                <option value="">Select year</option>
                                {Array.from({ length: new Date().getFullYear() - 1900 + 1 }).map((_, i) => (
                                    <option key={1900 + i} value={1900 + i}>
                                        {1900 + i}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button
                            onClick={handleSubmitMovie}
                            disabled={!state.newMovieName || !state.newMovieYear}
                        >
                            Submit
                        </button>
                    </div>

                    {/* Film lista */}
                    <ul style={{ listStyle: "none", padding: 0, maxWidth: "800px", margin: "auto" }}>
                        <li
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "12px",
                                fontWeight: "bold",
                                borderBottom: "2px solid #000",
                            }}
                        >
                            <span onClick={() => dispatch({ type: "ORDER_BY_TITLE" })}>Title</span>
                            <span>Rating</span>
                            <span>Year</span>
                            <span>Created At</span>
                        </li>

                        {state.movies.map((movie) => (
                            <li
                                key={movie.id}
                                onClick={() => dispatch({ type: "SET_SHOW_REVIEWS_FOR", payload: movie.id })}
                                style={{
                                    border: "1px solid #ccc",
                                    borderRadius: "8px",
                                    padding: "12px",
                                    marginBottom: "8px",
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between" }}>
                                    <span>{movie.title}</span>
                                    <span>{movie.avgRating?.toFixed(2) ?? "No rating"}</span>
                                    <span>{movie.releaseYear}</span>
                                    <span>{new Date(movie.createdAt).toLocaleString()}</span>
                                </div>

                                {state.showReviewsFor === movie.id && (
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <ul style={{ marginTop: "8px", paddingLeft: "16px" }}>
                                            {state.reviews.map((r) => (
                                                <li key={r.id}>
                                                    <strong>{r.rating}</strong> — {r.comment}
                                                </li>
                                            ))}
                                        </ul>

                                        <div style={{ marginTop: "12px" }}>
                                            <label>
                                                Rating:
                                                <select
                                                    value={state.rating ?? ""}
                                                    onChange={(e) =>
                                                        dispatch({
                                                            type: "SET_RATING",
                                                            payload: e.target.value ? Number(e.target.value) : undefined,
                                                        })
                                                    }
                                                >
                                                    <option value="">Select rating</option>
                                                    {[1, 2, 3, 4, 5].map((r) => (
                                                        <option key={r} value={r}>
                                                            {r}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>

                                            <textarea
                                                value={state.comment}
                                                onChange={(e) =>
                                                    dispatch({ type: "SET_COMMENT", payload: e.target.value })
                                                }
                                                rows={4}
                                                style={{ width: "100%", marginTop: "8px" }}
                                            />

                                            <button onClick={handleSubmitReview}>Submit Review</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </>
    );
}
