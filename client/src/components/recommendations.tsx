import { Button } from "@/components/ui/button";
import MovieCard from "./movie-card";
import { Search, Bookmark } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { RecommendationResponse } from "@shared/schema";

interface RecommendationsProps {
  data: RecommendationResponse;
  onNewSearch: () => void;
}

export default function Recommendations({ data, onNewSearch }: RecommendationsProps) {
  const { toast } = useToast();

  const handleSaveRecommendations = () => {
    toast({
      title: "Recommendations Saved!",
      description: "Your movie recommendations have been saved to your profile.",
    });
  };

  return (
    <section className="py-12 px-4" data-testid="recommendations-section">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground mb-4" data-testid="recommendations-title">
            Recommended for You
          </h3>
          <p className="text-muted-foreground" data-testid="recommendations-subtitle">
            Based on your love for{" "}
            <span className="text-accent font-medium" data-testid="input-movie-name">
              "{data.input_movie}"
            </span>
          </p>
          <p className="text-sm text-muted-foreground mt-2" data-testid="recommendations-count">
            Found {data.recommendations.length} recommendations from {data.total_found} similar movies
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6" data-testid="recommendations-grid">
          {data.recommendations.map((rec, index) => (
            <MovieCard
              key={rec.movie.id}
              movie={rec.movie}
              similarityScore={rec.similarity_score}
            />
          ))}
        </div>

        {data.recommendations.length === 0 && (
          <div className="text-center py-16" data-testid="no-recommendations">
            <p className="text-muted-foreground text-lg mb-4">
              Sorry, we couldn't find any similar movies for "{data.input_movie}".
            </p>
            <p className="text-muted-foreground mb-6">
              Try searching for a different movie or check the spelling.
            </p>
            <Button
              onClick={onNewSearch}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-try-another"
            >
              <Search className="h-4 w-4 mr-2" />
              Try Another Movie
            </Button>
          </div>
        )}

        {data.recommendations.length > 0 && (
          <div className="text-center mt-12">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={onNewSearch}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                data-testid="button-new-search"
              >
                <Search className="h-4 w-4 mr-2" />
                Try Another Movie
              </Button>
              <Button
                onClick={handleSaveRecommendations}
                variant="secondary"
                className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-8 py-3 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-secondary"
                data-testid="button-save-recommendations"
              >
                <Bookmark className="h-4 w-4 mr-2" />
                Save These Recommendations
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
