import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchForm from "../components/search-form";
import Recommendations from "../components/recommendations";
import { Loader2, Film, Users, Brain, Star } from "lucide-react";
import type { RecommendationResponse } from "@shared/schema";

export default function Home() {
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleRecommendationsReceived = (data: RecommendationResponse) => {
    setRecommendations(data);
    setIsSearching(false);
  };

  const handleNewSearch = () => {
    setRecommendations(null);
    setIsSearching(false);
  };

  const handleSearchStart = () => {
    setIsSearching(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-primary" data-testid="app-title">
                NETFLIXREC
              </h1>
              <span className="text-muted-foreground">Movie Recommender</span>
            </div>
            <div className="flex items-center space-x-4">
              <Users className="h-6 w-6 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" data-testid="user-icon" />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground" data-testid="hero-title">
            Discover Your Next
            <span className="text-primary ml-2">Favorite Movie</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="hero-description">
            Enter a movie you love and let our AI-powered recommendation engine find 5 perfect matches tailored to your taste.
          </p>
          
          <SearchForm 
            onRecommendationsReceived={handleRecommendationsReceived}
            onSearchStart={handleSearchStart}
            onNewSearch={handleNewSearch}
          />
        </div>
      </section>

      {/* Loading State */}
      {isSearching && (
        <div className="text-center py-16" data-testid="loading-state">
          <Loader2 className="inline-block animate-spin h-12 w-12 text-primary" />
          <p className="mt-4 text-muted-foreground">Finding perfect recommendations for you...</p>
        </div>
      )}

      {/* Recommendations Section */}
      {recommendations && !isSearching && (
        <Recommendations 
          data={recommendations}
          onNewSearch={handleNewSearch}
        />
      )}

      {/* Features Section */}
      {!recommendations && !isSearching && (
        <section className="py-16 px-4 bg-card/30">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-foreground mb-4" data-testid="features-title">
                How It Works
              </h3>
              <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="features-description">
                Our AI-powered recommendation engine analyzes movie attributes, genres, themes, and user preferences to find the perfect matches.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center" data-testid="feature-search">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Film className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-xl font-semibold mb-3 text-foreground">Enter Your Favorite</h4>
                <p className="text-muted-foreground">
                  Type in a movie you love, and our system will analyze its characteristics, genre, and themes.
                </p>
              </div>
              
              <div className="text-center" data-testid="feature-analysis">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-xl font-semibold mb-3 text-foreground">AI Analysis</h4>
                <p className="text-muted-foreground">
                  Our machine learning algorithm processes thousands of movie features to understand your taste.
                </p>
              </div>
              
              <div className="text-center" data-testid="feature-matches">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-xl font-semibold mb-3 text-foreground">Perfect Matches</h4>
                <p className="text-muted-foreground">
                  Get 5 carefully curated recommendations that align with your preferences and viewing history.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <h2 className="text-2xl font-bold text-primary" data-testid="footer-title">NETFLIXREC</h2>
            <span className="text-muted-foreground">Movie Recommender</span>
          </div>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto" data-testid="footer-description">
            Discover your next favorite movie with AI-powered recommendations based on content analysis and collaborative filtering.
          </p>
          <div className="flex justify-center space-x-6 text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-privacy">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-about">About</a>
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-contact">Contact</a>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-sm text-muted-foreground" data-testid="footer-copyright">
            © 2024 NetflixRec. All rights reserved. Data provided by Netflix dataset.
          </div>
        </div>
      </footer>
    </div>
  );
}
