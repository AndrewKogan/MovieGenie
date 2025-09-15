import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import type { Movie } from "@shared/schema";

interface MovieCardProps {
  movie: Movie;
  similarityScore?: number;
}

export default function MovieCard({ movie, similarityScore }: MovieCardProps) {
  const genres = movie.listed_in ? movie.listed_in.split(',').map(g => g.trim()).slice(0, 3) : [];
  const imageUrl = `https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=600`;

  return (
    <div className="movie-card bg-card rounded-lg overflow-hidden cursor-pointer group" data-testid={`movie-card-${movie.id}`}>
      <div className="relative aspect-[2/3] overflow-hidden">
        <img 
          src={imageUrl}
          alt={`${movie.title} movie poster`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`movie-poster-${movie.id}`}
        />
        <div className="gradient-overlay absolute inset-0"></div>
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-white text-sm font-medium" data-testid={`movie-rating-${movie.id}`}>
              {movie.imdb_score ? movie.imdb_score.toFixed(1) : "N/A"}
            </span>
          </div>
        </div>
        {similarityScore && (
          <div className="absolute top-3 left-3 bg-primary/80 backdrop-blur-sm px-2 py-1 rounded-md">
            <span className="text-white text-xs font-medium" data-testid={`similarity-score-${movie.id}`}>
              {Math.round(similarityScore * 100)}% match
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h4 className="font-bold text-lg text-card-foreground mb-2 line-clamp-1" data-testid={`movie-title-${movie.id}`}>
          {movie.title}
        </h4>
        <div className="flex flex-wrap gap-1 mb-3">
          {genres.map((genre, index) => (
            <Badge 
              key={index}
              variant="secondary" 
              className="bg-muted text-muted-foreground px-2 py-1 rounded-full text-xs"
              data-testid={`movie-genre-${movie.id}-${index}`}
            >
              {genre}
            </Badge>
          ))}
        </div>
        <p className="text-muted-foreground text-sm line-clamp-3" data-testid={`movie-description-${movie.id}`}>
          {movie.description || "No description available."}
        </p>
        {movie.director && (
          <p className="text-muted-foreground text-xs mt-2" data-testid={`movie-director-${movie.id}`}>
            Director: {movie.director}
          </p>
        )}
        {movie.release_year && (
          <p className="text-muted-foreground text-xs" data-testid={`movie-year-${movie.id}`}>
            Year: {movie.release_year}
          </p>
        )}
      </div>
    </div>
  );
}
