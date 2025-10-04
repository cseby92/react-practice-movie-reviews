import {PostMovieBody, PostReviewBody} from "../app";

export type Movie = {
    id: number;
    title: string;
    createdAt: Date;
    reviewCount: number;
    avgRating: number; // 1-5
    releaseYear: number;
};

export type Review = {
    id: number;
    movieId: number;
    comment: string;
    createdAt: Date;
    rating: number;
};

const reviews: Review[] = [
    { id: 1, movieId: 1, rating: 5, comment: "Amazing movie!", createdAt: new Date() },
    { id: 2, movieId: 1, rating: 4, comment: "Great sci-fi.", createdAt: new Date() },
    { id: 3, movieId: 1, rating: 5, comment: "Loved the action.", createdAt: new Date() },

    { id: 4, movieId: 2, rating: 4, comment: "Mind-bending!", createdAt: new Date() },
    { id: 5, movieId: 2, rating: 5, comment: "Incredible visuals.", createdAt: new Date() },

    { id: 6, movieId: 3, rating: 5, comment: "Masterpiece.", createdAt: new Date() },
    { id: 7, movieId: 3, rating: 4, comment: "Great story.", createdAt: new Date() },

    { id: 8, movieId: 4, rating: 5, comment: "Classic!", createdAt: new Date() },
    { id: 9, movieId: 4, rating: 5, comment: "Unmatched.", createdAt: new Date() },

    { id: 10, movieId: 5, rating: 4, comment: "Cool style.", createdAt: new Date() },
    { id: 11, movieId: 5, rating: 5, comment: "Love it!", createdAt: new Date() },
    { id: 12, movieId: 5, rating: 3, comment: "Good but violent.", createdAt: new Date() },
];

const movies: Movie[] = [
    { id: 1, title: "The Matrix", createdAt: new Date("1999-03-31"), reviewCount: 3, avgRating: 4.67, releaseYear: 2012 },
    { id: 2, title: "Inception", createdAt: new Date("2010-07-16"), reviewCount: 2, avgRating: 4.5 , releaseYear: 2022 },
    { id: 3, title: "Interstellar", createdAt: new Date("2014-11-07"), reviewCount: 2, avgRating: 4.5, releaseYear: 2013 },
    { id: 4, title: "The Godfather", createdAt: new Date("1972-03-24"), reviewCount: 2, avgRating: 5.0, releaseYear: 2212 },
    { id: 5, title: "Pulp Fiction", createdAt: new Date("1994-10-14"), reviewCount: 3, avgRating: 4.0, releaseYear: 1942 },
];

export class MovieNotFoundError extends Error {}

class MovieRepository {
    private movies: Movie[] = [];
    private reviews: Map<number, Review[]> = new Map<number, Review[]>();
    private MAX_MOVIE_ID = 5;
    private MAX_REVIEW_ID = 12;

    constructor() {
        this.movies = movies;
        reviews.forEach(review => {
            const reviewInMap = this.reviews.get(review.movieId);
            if (!reviewInMap) {
                this.reviews.set(review.movieId, [review]);
            }
        })
    }

    async getMovies(minRating?: number): Promise<Movie[]> {
        return Promise.resolve(minRating ? this.movies.filter(movie => movie.avgRating > minRating) : this.movies);
    }

    async saveMovie(movieToSave: PostMovieBody): Promise<Movie> {
        const newMovie: Movie = {...movieToSave, id: ++this.MAX_MOVIE_ID, createdAt: new Date(), reviewCount: 0, avgRating: 0};
        this.movies.push(newMovie);
        this.reviews.set(newMovie.id, []);
        return Promise.resolve(newMovie);
    }

    async getReviewsFor(movieId: number) {
        const reviews = this.reviews.get(movieId);
        if (reviews === undefined) {
            throw new MovieNotFoundError('Movie not found for review');
        }
        return reviews;
    }

    async createReviewFor(movieId: number, reviewBody: PostReviewBody) {
        const movie = this.movies.find(m => m.id === movieId);
        if (!movie) throw new MovieNotFoundError('Movie not found');
        const newReview: Review = {
            id: ++this.MAX_REVIEW_ID,
            movieId,
            comment: reviewBody.comment,
            rating: reviewBody.rating,
            createdAt: new Date()
        };

        const movieReviews = this.reviews.get(movieId);
        if (movieReviews?.length === 0) {
            this.reviews.set(movieId, [newReview]);
        } else {
            movieReviews!.push(newReview);
        }

        const oldCount = movie.reviewCount;
        movie.reviewCount = oldCount + 1;
        movie.avgRating = ((movie.avgRating * oldCount) + reviewBody.rating) / movie.reviewCount;

        return newReview;
    }
}

export default new MovieRepository();