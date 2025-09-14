import { useState } from "react";
import { format, subDays, addDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useNutrition } from "@/hooks/use-nutrition";
import { ChevronLeft, ChevronRight, Download, Plus, Edit, Trash2, Sun, Sunset, Moon, Coffee } from "lucide-react";

export default function Diary() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  
  const { useDailyNutrition, useUpdateFoodEntry, useDeleteFoodEntry, useExportDiary } = useNutrition();
  
  const { data: dailyNutrition, isLoading } = useDailyNutrition(selectedDate);
  const updateFoodEntry = useUpdateFoodEntry();
  const deleteFoodEntry = useDeleteFoodEntry();
  const exportDiary = useExportDiary();

  const navigateDate = (direction: 'prev' | 'next') => {
    const currentDate = new Date(selectedDate);
    const newDate = direction === 'prev' 
      ? subDays(currentDate, 1) 
      : addDays(currentDate, 1);
    setSelectedDate(format(newDate, 'yyyy-MM-dd'));
  };

  const handleExport = () => {
    const endDate = selectedDate;
    const startDate = format(subDays(new Date(selectedDate), 30), 'yyyy-MM-dd'); // Last 30 days
    
    exportDiary.mutate({ startDate, endDate });
  };

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return <Sun className="h-5 w-5 text-yellow-600" />;
      case 'lunch': return <Sunset className="h-5 w-5 text-orange-600" />;
      case 'dinner': return <Moon className="h-5 w-5 text-blue-600" />;
      case 'snack': return <Coffee className="h-5 w-5 text-brown-600" />;
      default: return <Sun className="h-5 w-5 text-gray-600" />;
    }
  };

  const getMealDisplayName = (mealType: string) => {
    return mealType.charAt(0).toUpperCase() + mealType.slice(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-diary">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-foreground" data-testid="text-diary-title">
            Food Diary
          </h1>
          <div className="flex items-center space-x-4">
            {/* Date Navigation */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigateDate('prev')}
                data-testid="button-prev-date"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
                data-testid="input-date-picker"
              />
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigateDate('next')}
                data-testid="button-next-date"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="outline"
              onClick={handleExport}
              disabled={exportDiary.isPending}
              data-testid="button-export-diary"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground mt-2">
          Track your daily nutrition intake for {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Daily Summary */}
      <Card className="mb-8" data-testid="card-daily-summary">
        <CardHeader>
          <CardTitle>Daily Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-calories">
                {dailyNutrition?.totalCalories || 0}
              </p>
              <p className="text-sm text-muted-foreground">Total Calories</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-protein">
                {dailyNutrition?.totalProtein || 0}g
              </p>
              <p className="text-sm text-muted-foreground">Protein</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-carbs">
                {dailyNutrition?.totalCarbs || 0}g
              </p>
              <p className="text-sm text-muted-foreground">Carbs</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-fat">
                {dailyNutrition?.totalFat || 0}g
              </p>
              <p className="text-sm text-muted-foreground">Fat</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Meals by Type */}
      <div className="space-y-6">
        {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
          const mealEntries = dailyNutrition?.meals?.[mealType as keyof typeof dailyNutrition.meals] || [];
          
          return (
            <Card key={mealType} data-testid={`card-meal-${mealType}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getMealIcon(mealType)}
                    <h3 className="text-lg font-semibold text-foreground">
                      {getMealDisplayName(mealType)}
                    </h3>
                    <Badge variant="secondary" data-testid={`badge-meal-count-${mealType}`}>
                      {mealEntries.length} {mealEntries.length === 1 ? 'item' : 'items'}
                    </Badge>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid={`button-add-${mealType}`}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Food
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                {mealEntries.length > 0 ? (
                  <div className="space-y-3">
                    {mealEntries.map((entry, index) => (
                      <div 
                        key={entry.id} 
                        className="flex items-center space-x-4 py-3 border-b border-border last:border-b-0"
                        data-testid={`food-entry-${entry.id}`}
                      >
                        <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-lg">🍽️</span>
                        </div>
                        
                        <div className="flex-1">
                          <p className="font-medium text-foreground" data-testid={`food-name-${entry.id}`}>
                            Food Item {/* This would be populated from the food database */}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {entry.servings} servings • {entry.loggedAt ? format(new Date(entry.loggedAt), 'h:mm a') : 'Unknown time'}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-semibold text-foreground" data-testid={`food-calories-${entry.id}`}>
                            -- cal {/* This would be calculated from food data */}
                          </p>
                          <div className="flex space-x-2 mt-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`button-edit-${entry.id}`}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteFoodEntry.mutate(entry.id)}
                              disabled={deleteFoodEntry.isPending}
                              data-testid={`button-delete-${entry.id}`}
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8" data-testid={`no-${mealType}-message`}>
                    <p className="text-muted-foreground">No {mealType} logged</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Add foods to track your {mealType} nutrition
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
