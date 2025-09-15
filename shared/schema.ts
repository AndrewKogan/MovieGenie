import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const movies = pgTable("movies", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  director: text("director"),
  cast: text("cast").array(),
  country: text("country"),
  date_added: text("date_added"),
  release_year: real("release_year"),
  rating: text("rating"),
  duration: text("duration"),
  listed_in: text("listed_in"), // genres
  description: text("description"),
  type: text("type"), // Movie or TV Show
  imdb_score: real("imdb_score"),
});

export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  input_movie: text("input_movie").notNull(),
  recommended_movies: json("recommended_movies").$type<string[]>().notNull(),
  similarity_scores: json("similarity_scores").$type<number[]>().notNull(),
  created_at: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertMovieSchema = createInsertSchema(movies).omit({
  id: true,
});

export const insertRecommendationSchema = createInsertSchema(recommendations).omit({
  id: true,
  created_at: true,
});

export const recommendationRequestSchema = z.object({
  movie_title: z.string().min(1, "Movie title is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMovie = z.infer<typeof insertMovieSchema>;
export type Movie = typeof movies.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendations.$inferSelect;
export type RecommendationRequest = z.infer<typeof recommendationRequestSchema>;

export interface MovieRecommendation {
  movie: Movie;
  similarity_score: number;
}

export interface RecommendationResponse {
  input_movie: string;
  recommendations: MovieRecommendation[];
  total_found: number;
}
