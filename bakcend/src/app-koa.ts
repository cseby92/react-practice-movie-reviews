import Koa from 'koa';
import Router from '@koa/router';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import movieRepository, { Movie, MovieNotFoundError, Review } from './repository/MovieRepository';

const PORT = 3001;

const app = new Koa();
const router = new Router({
    prefix: '/api',
});

// --- CORS ---
app.use(cors({
    origin: 'http://localhost:5173',
}));

// --- Body parser ---
app.use(bodyParser());

// --- Hibakezelő middleware ---
app.use(async (ctx, next) => {
    try {
        await next();
    } catch (err) {
        if (err instanceof MovieNotFoundError) {
            ctx.status = 404;
            ctx.body = { error: err.message };
        } else {
            console.error(err);
            ctx.status = 500;
            ctx.body = { error: 'Internal Server Error' };
        }
    }
});

// --- GET /api/movies ---
router.get('/movies', async (ctx) => {
    const minRatingParam = ctx.query.minRating;
    let minRating: number | undefined;

    if (typeof minRatingParam === 'string') {
        minRating = Number(minRatingParam);
        if (isNaN(minRating)) {
            ctx.status = 400;
            ctx.body = { error: 'Rating should be a number' };
            return;
        }
    }

    const movies = minRating === undefined
        ? await movieRepository.getMovies()
        : await movieRepository.getMovies(minRating);

    ctx.status = 200;
    ctx.body = movies;
});

// --- POST /api/movies ---
export type PostMovieBody = Pick<Movie, 'title' | 'releaseYear'>;

router.post('/movies', async (ctx) => {
    const movieToSave = ctx.request.body as PostMovieBody;
    const savedMovie = await movieRepository.saveMovie(movieToSave);
    ctx.status = 200;
    ctx.body = savedMovie;
});

// --- GET /api/movies/:id/reviews ---
router.get('/movies/:id/reviews', async (ctx) => {
    const movieId = parseInt(ctx.params.id);
    if (isNaN(movieId)) {
        ctx.status = 400;
        ctx.body = { error: 'Movie id should be a number' };
        return;
    }

    const reviews = await movieRepository.getReviewsFor(movieId);
    ctx.status = 200;
    ctx.body = reviews;
});

// --- POST /api/movies/:id/reviews ---
export type PostReviewBody = Pick<Review, 'rating' | 'comment'>;

router.post('/movies/:id/reviews', async (ctx) => {
    const movieId = parseInt(ctx.params.id);
    if (isNaN(movieId)) {
        ctx.status = 400;
        ctx.body = { error: 'Movie id should be a number' };
        return;
    }

    const { rating, comment } = ctx.request.body as PostReviewBody;

    if (rating === undefined || comment === undefined) {
        ctx.status = 400;
        ctx.body = { error: 'Rating and comment are required' };
        return;
    }

    const createdReview = await movieRepository.createReviewFor(movieId, { rating, comment });
    ctx.status = 200;
    ctx.body = createdReview;
});

// --- Router használata ---
app.use(router.routes());
app.use(router.allowedMethods());

// --- Server indítás ---
app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});
