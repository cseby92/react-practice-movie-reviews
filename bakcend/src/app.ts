import express, {RequestHandler} from "express";
import cors, {type CorsOptions} from 'cors';
import type { Request, Response } from "express-serve-static-core";
import movieRepository, {Movie, MovieNotFoundError, Review} from "./repository/MovieRepository";

const PORT = 3001;

const app = express();

const corsOptions: CorsOptions = {
    origin: 'http://localhost:5173',
};
app.use(cors(corsOptions) as unknown as RequestHandler);
app.use(express.json());



//GET -> /api/movies/:id/reviews
app.get('/api/movies', async (req: Request<object, object, object, {minRating?: string}>, res: Response)=> {
    const minRating = req.query.minRating ? Number(req.query.minRating) : undefined;
    if (minRating != undefined && isNaN(minRating)) {
        return res.status(400).send({error: 'Rating should be a number'});
    }

    const movies = minRating === undefined ? await movieRepository.getMovies() : await movieRepository.getMovies(minRating);
    res.status(200).send(movies);
});
export type PostMovieBody = Pick<Movie, 'title'| 'releaseYear'>;

//POST -> /api/movies
app.post('/api/movies', async (req: Request<object, object, PostMovieBody, object>, res: Response) => {
    const movieToSave = req.body;
    console.log(req.body);
    const savedMovie = await movieRepository.saveMovie(movieToSave);
    console.log(savedMovie);
    res.status(200).send(savedMovie);
});

//GET -> /api/movies/:id/reviews
app.get('/api/movies/:id/reviews',async (req: Request<{id: string}, object, object>, res: Response) => {
    const movieId = parseInt(req.params.id);
    if (isNaN(movieId)) {
        return res.status(400).send({error: 'Movie id should be a number'});
    }
    const reviews = await movieRepository.getReviewsFor(movieId);
    res.status(200).send(reviews);
});

export type PostReviewBody = Pick<Review, 'rating' | 'comment'>;

//POST -> /api/movies/:id/reviews
app.post('/api/movies/:id/reviews', async (req: Request<{id: string}, object, PostReviewBody>, res: Response) => {
    const movieId = parseInt(req.params.id);
    if (isNaN(movieId)) {
        return res.status(400).send({error: 'Movie id should be a number'});
    }
    const { rating, comment } = req.body;
    if (rating === undefined || comment === undefined) {
        return res.status(400).send({ error: 'Rating and comment are required' });
    }
    const createdReview = await movieRepository.createReviewFor(movieId, req.body);
    res.status(200).send(createdReview);
});

app.use((err: any, req: Request, res: Response, next: Function) => {
    if (err instanceof MovieNotFoundError) {
        return res.status(404).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});

