import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { searchFoods, type NutritionData } from "@/lib/nutrition-api";
import { Search, Plus, Loader2 } from "lucide-react";

interface FoodSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onFoodSelected: (food: NutritionData) => void;
}

export function FoodSearch({ isOpen, onClose, onFoodSelected }: FoodSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NutritionData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!query.trim()) return;

    try {
      setIsLoading(true);
      setResults([]);
      
      const searchResults = await searchFoods(query.trim());
      setResults(searchResults);
      
      if (searchResults.length === 0) {
        toast({
          title: "No Results",
          description: "No foods found matching your search. Try different keywords.",
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: "Search Failed",
        description: "Unable to search foods. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleFoodSelect = (food: NutritionData) => {
    onFoodSelected(food);
    onClose();
    toast({
      title: "Food Selected",
      description: `${food.name} added to your selection`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden flex flex-col" data-testid="modal-food-search">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Foods
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Search Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Search for foods (e.g., apple, chicken breast, pizza)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              data-testid="input-food-search"
            />
            <Button 
              onClick={handleSearch} 
              disabled={isLoading || !query.trim()}
              data-testid="button-search-foods"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto" data-testid="food-search-results">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Searching foods...</p>
                </div>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-3">
                {results.map((food, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-food-result-${index}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-foreground" data-testid={`text-food-name-${index}`}>
                                {food.name}
                              </h3>
                              {food.brand && (
                                <p className="text-sm text-muted-foreground" data-testid={`text-food-brand-${index}`}>
                                  {food.brand}
                                </p>
                              )}
                              <p className="text-sm text-muted-foreground" data-testid={`text-food-serving-${index}`}>
                                Per {food.servingSize}
                              </p>
                            </div>
                            
                            <Button
                              size="sm"
                              onClick={() => handleFoodSelect(food)}
                              data-testid={`button-select-food-${index}`}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add
                            </Button>
                          </div>
                          
                          <div className="flex gap-2 mt-3">
                            <Badge variant="secondary" data-testid={`badge-calories-${index}`}>
                              {food.calories} cal
                            </Badge>
                            <Badge variant="outline" data-testid={`badge-protein-${index}`}>
                              {food.protein}g protein
                            </Badge>
                            <Badge variant="outline" data-testid={`badge-carbs-${index}`}>
                              {food.carbs}g carbs
                            </Badge>
                            <Badge variant="outline" data-testid={`badge-fat-${index}`}>
                              {food.fat}g fat
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : query && !isLoading ? (
              <div className="text-center py-12" data-testid="no-results-message">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No foods found for "{query}"</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Try searching with different keywords or check spelling
                </p>
              </div>
            ) : (
              <div className="text-center py-12" data-testid="search-prompt">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Search for foods to get started</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Enter a food name, brand, or description above
                </p>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded-lg">
            <p className="font-medium mb-1">Search Tips:</p>
            <ul className="space-y-1">
              <li>• Be specific: "grilled chicken breast" vs "chicken"</li>
              <li>• Include brands for packaged foods: "Coca Cola"</li>
              <li>• Try synonyms if no results: "soda" vs "soft drink"</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
