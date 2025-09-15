import { type User, type InsertUser, type Movie, type InsertMovie, type Recommendation, type InsertRecommendation, type MovieRecommendation, type RecommendationResponse } from "@shared/schema";
import { randomUUID } from "crypto";
import { netflixMovies } from "./data/netflix-dataset";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private movies: Map<string, Movie>;
  private recommendations: Map<string, Recommendation>;

  constructor() {
    this.users = new Map();
    this.movies = new Map();
    this.recommendations = new Map();
    
    // Initialize with Netflix dataset
    this.initializeMovies();
  }

  private initializeMovies() {
    netflixMovies.forEach((movieData) => {
      const id = randomUUID();
      const movie: Movie = { ...movieData, id };
      this.movies.set(id, movie);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllMovies(): Promise<Movie[]> {
    return Array.from(this.movies.values());
  }

  async getMovieById(id: string): Promise<Movie | undefined> {
    return this.movies.get(id);
  }

  async getMovieByTitle(title: string): Promise<Movie | undefined> {
    return Array.from(this.movies.values()).find(
      (movie) => movie.title.toLowerCase() === title.toLowerCase()
    );
  }

  async searchMovies(query: string): Promise<Movie[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.movies.values()).filter(
      (movie) => 
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.description?.toLowerCase().includes(searchTerm) ||
        movie.director?.toLowerCase().includes(searchTerm) ||
        movie.cast?.some(actor => actor.toLowerCase().includes(searchTerm))
    );
  }

  async createMovie(insertMovie: InsertMovie): Promise<Movie> {
    const id = randomUUID();
    const movie: Movie = { 
      id,
      title: insertMovie.title,
      director: insertMovie.director || null,
      cast: insertMovie.cast || null,
      country: insertMovie.country || null,
      date_added: insertMovie.date_added || null,
      release_year: insertMovie.release_year || null,
      rating: insertMovie.rating || null,
      duration: insertMovie.duration || null,
      listed_in: insertMovie.listed_in || null,
      description: insertMovie.description || null,
      type: insertMovie.type || null,
      imdb_score: insertMovie.imdb_score || null
    };
    this.movies.set(id, movie);
    return movie;
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = { 
      id,
      input_movie: insertRecommendation.input_movie,
      recommended_movies: insertRecommendation.recommended_movies as string[],
      similarity_scores: insertRecommendation.similarity_scores as number[],
      created_at: new Date().toISOString()
    };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }

  async getRecommendationsByInputMovie(inputMovie: string): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(
      (rec) => rec.input_movie.toLowerCase() === inputMovie.toLowerCase()
    );
  }

  // Content-based recommendation algorithm
  async getRecommendations(inputMovie: string): Promise<RecommendationResponse> {
    const movies = await this.getAllMovies();
    const targetMovie = await this.getMovieByTitle(inputMovie);
    
    if (!targetMovie) {
      throw new Error(`Movie "${inputMovie}" not found in our database`);
    }

    const recommendations: MovieRecommendation[] = [];
    
    movies.forEach((movie) => {
      if (movie.id === targetMovie.id) return; // Skip the input movie itself
      
      const similarity = this.calculateSimilarity(targetMovie, movie);
      if (similarity > 0.1) { // Only include movies with meaningful similarity
        recommendations.push({
          movie,
          similarity_score: similarity
        });
      }
    });

    // Sort by similarity score and take top 5
    recommendations.sort((a, b) => b.similarity_score - a.similarity_score);
    const topRecommendations = recommendations.slice(0, 5);

    // Store the recommendation
    await this.createRecommendation({
      input_movie: inputMovie,
      recommended_movies: topRecommendations.map(r => r.movie.id) as string[],
      similarity_scores: topRecommendations.map(r => r.similarity_score) as number[]
    });

    return {
      input_movie: inputMovie,
      recommendations: topRecommendations,
      total_found: recommendations.length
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

export const storage = new MemStorage();
