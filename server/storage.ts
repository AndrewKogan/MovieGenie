import { type User, type InsertUser, type Movie, type InsertMovie, type Recommendation, type InsertRecommendation, type MovieRecommendation, type RecommendationResponse, movies, recommendations } from "@shared/schema";
import { randomUUID } from "crypto";
import { netflixMovies } from "./data/netflix-dataset";
import { db } from "./db";
import { eq, ilike, or } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Movie operations
  getAllMovies(): Promise<Movie[]>;
  getMovieById(id: string): Promise<Movie | undefined>;
  getMovieByTitle(title: string): Promise<Movie | undefined>;
  searchMovies(query: string): Promise<Movie[]>;
  createMovie(movie: InsertMovie): Promise<Movie>;
  
  // Recommendation operations
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  getRecommendationsByInputMovie(inputMovie: string): Promise<Recommendation[]>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize movies in database if needed
    this.initializeMovies();
  }

  private async initializeMovies() {
    try {
      // Check if movies already exist
      const existingMovies = await db.select().from(movies).limit(1);
      if (existingMovies.length === 0) {
        // Insert Netflix dataset into database
        const movieData = netflixMovies.map((movieData) => ({
          id: randomUUID(),
          ...movieData
        }));
        await db.insert(movies).values(movieData);
      }
    } catch (error) {
      console.error('Error initializing movies:', error);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    // Note: User functionality not implemented yet in this phase
    return undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Note: User functionality not implemented yet in this phase
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Note: User functionality not implemented yet in this phase
    throw new Error("User creation not implemented yet");
  }

  async getAllMovies(): Promise<Movie[]> {
    try {
      return await db.select().from(movies);
    } catch (error) {
      console.error('Error getting all movies:', error);
      return [];
    }
  }

  async getMovieById(id: string): Promise<Movie | undefined> {
    try {
      const [movie] = await db.select().from(movies).where(eq(movies.id, id));
      return movie || undefined;
    } catch (error) {
      console.error('Error getting movie by id:', error);
      return undefined;
    }
  }

  async getMovieByTitle(title: string): Promise<Movie | undefined> {
    try {
      const [movie] = await db.select().from(movies).where(eq(movies.title, title));
      return movie || undefined;
    } catch (error) {
      console.error('Error getting movie by title:', error);
      return undefined;
    }
  }

  async searchMovies(query: string): Promise<Movie[]> {
    try {
      const searchTerm = `%${query.toLowerCase()}%`;
      return await db.select().from(movies).where(
        or(
          ilike(movies.title, searchTerm),
          ilike(movies.description, searchTerm),
          ilike(movies.director, searchTerm)
        )
      );
    } catch (error) {
      console.error('Error searching movies:', error);
      return [];
    }
  }

  async createMovie(insertMovie: InsertMovie): Promise<Movie> {
    try {
      const id = randomUUID();
      const [movie] = await db.insert(movies).values({
        id,
        ...insertMovie
      }).returning();
      return movie;
    } catch (error) {
      console.error('Error creating movie:', error);
      throw error;
    }
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    try {
      const [recommendation] = await db.insert(recommendations).values({
        input_movie: insertRecommendation.input_movie,
        recommended_movies: insertRecommendation.recommended_movies as string[],
        similarity_scores: insertRecommendation.similarity_scores as number[]
      }).returning();
      return recommendation;
    } catch (error) {
      console.error('Error creating recommendation:', error);
      throw error;
    }
  }

  async getRecommendationsByInputMovie(inputMovie: string): Promise<Recommendation[]> {
    try {
      return await db.select().from(recommendations).where(eq(recommendations.input_movie, inputMovie));
    } catch (error) {
      console.error('Error getting recommendations by input movie:', error);
      return [];
    }
  }

  // Content-based recommendation algorithm
  async getRecommendations(inputMovie: string): Promise<RecommendationResponse> {
    const allMovies = await this.getAllMovies();
    const targetMovie = await this.getMovieByTitle(inputMovie);
    
    if (!targetMovie) {
      throw new Error(`Movie "${inputMovie}" not found in our database`);
    }

    const recommendationList: MovieRecommendation[] = [];
    
    allMovies.forEach((movie) => {
      if (movie.id === targetMovie.id) return; // Skip the input movie itself
      
      const similarity = this.calculateSimilarity(targetMovie, movie);
      if (similarity > 0.1) { // Only include movies with meaningful similarity
        recommendationList.push({
          movie,
          similarity_score: similarity
        });
      }
    });

    // Sort by similarity score and take top 5
    recommendationList.sort((a, b) => b.similarity_score - a.similarity_score);
    const topRecommendations = recommendationList.slice(0, 5);

    // Store the recommendation
    await this.createRecommendation({
      input_movie: inputMovie,
      recommended_movies: topRecommendations.map(r => r.movie.id) as string[],
      similarity_scores: topRecommendations.map(r => r.similarity_score) as number[]
    });

    return {
      input_movie: inputMovie,
      recommendations: topRecommendations,
      total_found: recommendationList.length
    };
  }

  private calculateSimilarity(movie1: Movie, movie2: Movie): number {
    let score = 0;
    let factors = 0;

    // Director similarity (high weight)
    if (movie1.director && movie2.director) {
      factors++;
      if (movie1.director === movie2.director) {
        score += 0.4;
      }
    }

    // Genre similarity (medium weight)
    if (movie1.listed_in && movie2.listed_in) {
      factors++;
      const genres1 = movie1.listed_in.split(',').map(g => g.trim().toLowerCase());
      const genres2 = movie2.listed_in.split(',').map(g => g.trim().toLowerCase());
      const commonGenres = genres1.filter(g => genres2.includes(g));
      const genreScore = (commonGenres.length / Math.max(genres1.length, genres2.length)) * 0.3;
      score += genreScore;
    }

    // Cast similarity (medium weight)
    if (movie1.cast && movie2.cast) {
      factors++;
      const cast1 = movie1.cast.map(c => c.toLowerCase());
      const cast2 = movie2.cast.map(c => c.toLowerCase());
      const commonCast = cast1.filter(c => cast2.includes(c));
      const castScore = (commonCast.length / Math.max(cast1.length, cast2.length)) * 0.2;
      score += castScore;
    }

    // Rating similarity (low weight)
    if (movie1.rating && movie2.rating) {
      factors++;
      if (movie1.rating === movie2.rating) {
        score += 0.05;
      }
    }

    // IMDB score similarity (low weight)
    if (movie1.imdb_score && movie2.imdb_score) {
      factors++;
      const scoreDiff = Math.abs(movie1.imdb_score - movie2.imdb_score);
      const scoreScore = Math.max(0, (1 - scoreDiff / 10)) * 0.05;
      score += scoreScore;
    }

    return factors > 0 ? score : 0;
  }
}

export const storage = new DatabaseStorage();