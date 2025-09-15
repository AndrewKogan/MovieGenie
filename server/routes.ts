import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { recommendationRequestSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Movie search endpoint
  app.get("/api/movies/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const movies = await storage.searchMovies(q);
      res.json({ movies, total: movies.length });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ message: "Failed to search movies" });
    }
  });

  // Get all movies endpoint
  app.get("/api/movies", async (req, res) => {
    try {
      const movies = await storage.getAllMovies();
      res.json({ movies, total: movies.length });
    } catch (error) {
      console.error("Get movies error:", error);
      res.status(500).json({ message: "Failed to fetch movies" });
    }
  });

  // Movie recommendations endpoint
  app.post("/api/recommendations", async (req, res) => {
    try {
      const validation = recommendationRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request data",
          errors: validation.error.errors
        });
      }

      const { movie_title } = validation.data;
      
      // Check if movie exists first
      const movie = await storage.getMovieByTitle(movie_title);
      if (!movie) {
        // Try to find similar movie names
        const searchResults = await storage.searchMovies(movie_title);
        if (searchResults.length === 0) {
          return res.status(404).json({ 
            message: `Movie "${movie_title}" not found in our database. Please try a different movie title.`
          });
        } else {
          return res.status(404).json({ 
            message: `Movie "${movie_title}" not found. Did you mean one of these?`,
            suggestions: searchResults.slice(0, 5).map(m => m.title)
          });
        }
      }

      const recommendations = await storage.getRecommendations(movie_title);
      res.json(recommendations);
    } catch (error) {
      console.error("Recommendation error:", error);
      if (error instanceof Error) {
        res.status(500).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to generate recommendations" });
      }
    }
  });

  // Get recommendation history
  app.get("/api/recommendations/:movieTitle", async (req, res) => {
    try {
      const { movieTitle } = req.params;
      const recommendations = await storage.getRecommendationsByInputMovie(movieTitle);
      res.json({ recommendations, total: recommendations.length });
    } catch (error) {
      console.error("Get recommendations error:", error);
      res.status(500).json({ message: "Failed to fetch recommendation history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
