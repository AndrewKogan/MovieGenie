import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { recommendationRequestSchema, type RecommendationResponse } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Search, Lightbulb } from "lucide-react";
import type { z } from "zod";

interface SearchFormProps {
  onRecommendationsReceived: (data: RecommendationResponse) => void;
  onSearchStart: () => void;
  onNewSearch: () => void;
}

type FormData = z.infer<typeof recommendationRequestSchema>;

export default function SearchForm({ onRecommendationsReceived, onSearchStart, onNewSearch }: SearchFormProps) {
  const { toast } = useToast();
  
  const form = useForm<FormData>({
    resolver: zodResolver(recommendationRequestSchema),
    defaultValues: {
      movie_title: "",
    },
  });

  const recommendationMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/recommendations", data);
      return response.json() as Promise<RecommendationResponse>;
    },
    onSuccess: (data) => {
      onRecommendationsReceived(data);
      toast({
        title: "Recommendations Found!",
        description: `Found ${data.recommendations.length} movies similar to "${data.input_movie}"`,
      });
    },
    onError: (error: any) => {
      let errorMessage = "Failed to get recommendations. Please try again.";
      let suggestions: string[] = [];
      
      if (error.message) {
        try {
          const errorData = JSON.parse(error.message.split(': ')[1]);
          errorMessage = errorData.message;
          suggestions = errorData.suggestions || [];
        } catch {
          errorMessage = error.message.includes(': ') 
            ? error.message.split(': ')[1] 
            : error.message;
        }
      }

      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });

      if (suggestions.length > 0) {
        toast({
          title: "Did you mean?",
          description: `Try: ${suggestions.join(", ")}`,
        });
      }
    },
  });

  const onSubmit = (data: FormData) => {
    onSearchStart();
    recommendationMutation.mutate(data);
  };

  const handleNewSearch = () => {
    form.reset();
    onNewSearch();
  };

  const suggestedMovies = [
    "The Matrix",
    "Forrest Gump", 
    "Interstellar",
    "The Godfather"
  ];

  return (
    <div className="relative max-w-2xl mx-auto">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="relative">
          <FormField
            control={form.control}
            name="movie_title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Enter your favorite movie (e.g., The Dark Knight, Inception, Pulp Fiction)"
                      className="search-input w-full px-6 py-4 text-lg bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-40"
                      data-testid="input-movie-title"
                      {...field}
                    />
                    <Button 
                      type="submit"
                      disabled={recommendationMutation.isPending}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                      data-testid="button-get-recommendations"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      {recommendationMutation.isPending ? "Searching..." : "Get Recommendations"}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      
      <div className="mt-4 text-sm text-muted-foreground text-center" data-testid="suggestions">
        <div className="flex items-center justify-center mb-2">
          <Lightbulb className="h-4 w-4 mr-2" />
          <span>Try:</span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestedMovies.map((movie) => (
            <button
              key={movie}
              type="button"
              onClick={() => {
                form.setValue("movie_title", movie);
                form.handleSubmit(onSubmit)();
              }}
              className="px-3 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors text-xs"
              data-testid={`suggestion-${movie.toLowerCase().replace(/\s+/g, '-')}`}
            >
              "{movie}"
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
