import { useState } from "react";
import { format, subDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MacroProgress } from "@/components/macro-progress";
import { WeeklyChart } from "@/components/weekly-chart";
import { CameraScanner } from "@/components/camera-scanner";
import { BarcodeScanner } from "@/components/barcode-scanner";
import { FoodSearch } from "@/components/food-search";
import { useAuth } from "@/hooks/use-auth";
import { useNutrition } from "@/hooks/use-nutrition";
import { analyzeFoodImage, type FoodAnalysis } from "@/lib/openai";
import { lookupBarcode, type BarcodeProduct, type NutritionData } from "@/lib/nutrition-api";
import { Camera, Scan, Search, Plus, Flame, Weight, Droplets, Activity } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { useDailyNutrition, useWeeklyProgress, useLogFood, useLogWater } = useNutrition();
  
  const [showCameraScanner, setShowCameraScanner] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [showFoodSearch, setShowFoodSearch] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');
  const weekStart = format(subDays(new Date(), 6), 'yyyy-MM-dd');

  const { data: dailyNutrition, isLoading: isDailyLoading } = useDailyNutrition(today);
  const { data: weeklyData, isLoading: isWeeklyLoading } = useWeeklyProgress(weekStart);

  const logFoodMutation = useLogFood();
  const logWaterMutation = useLogWater();

  // Calculate remaining calories and macros
  const calorieGoal = user?.calorieGoal || 2000;
  const proteinGoal = user?.proteinGoal || 120;
  const carbsGoal = user?.carbsGoal || 200;
  const fatGoal = user?.fatGoal || 67;

  const consumedCalories = dailyNutrition?.totalCalories || 0;
  const consumedProtein = dailyNutrition?.totalProtein || 0;
  const consumedCarbs = dailyNutrition?.totalCarbs || 0;
  const consumedFat = dailyNutrition?.totalFat || 0;
  const waterIntake = dailyNutrition?.totalWater || 0;
  const exerciseCalories = dailyNutrition?.exerciseCalories || 0;

  const remainingCalories = Math.max(0, calorieGoal - consumedCalories);

  const handleFoodDetected = async (analysis: FoodAnalysis) => {
    // Here you would typically save the detected food to the database
    // and then allow the user to log it
    console.log('Food detected:', analysis);
  };

  const handleProductFound = async (product: BarcodeProduct) => {
    // Here you would typically save the product to the database
    // and then allow the user to log it
    console.log('Product found:', product);
  };

  const handleFoodSelected = async (food: NutritionData) => {
    // Here you would typically allow the user to specify serving size
    // and meal type before logging
    console.log('Food selected:', food);
  };

  const handleQuickWater = () => {
    logWaterMutation.mutate({
      amount: 1, // 1 cup
      date: today
    });
  };

  if (isDailyLoading || isWeeklyLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-dashboard">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2" data-testid="text-welcome">
          Good morning, {user?.firstName || 'User'}! 👋
        </h1>
        <p className="text-muted-foreground">Let's track your nutrition goals for today</p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card data-testid="card-calories-consumed">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Calories Consumed</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-calories-consumed">
                  {consumedCalories.toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Flame className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((consumedCalories / calorieGoal) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1" data-testid="text-calories-remaining">
                {remainingCalories} calories remaining
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-weight-goal">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Weight</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-current-weight">
                  {user?.currentWeight ? `${user.currentWeight} lbs` : "Not set"}
                </p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Weight className="h-6 w-6 text-secondary" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs text-muted-foreground">
                Goal: {user?.goalWeight ? `${user.goalWeight} lbs` : "Not set"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-water-intake">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Water Intake</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-water-intake">
                  {waterIntake} cups
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Droplets className="h-6 w-6 text-blue-500" />
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((waterIntake / 8) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.max(0, 8 - waterIntake)} cups to goal
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-exercise">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Exercise</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-exercise-calories">
                  {exerciseCalories} cal
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-accent" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs text-muted-foreground">Calories burned today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Macros & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Macro Progress */}
        <div className="lg:col-span-1">
          <MacroProgress
            calories={{
              current: consumedCalories,
              goal: calorieGoal,
              unit: ' cal'
            }}
            protein={{
              current: consumedProtein,
              goal: proteinGoal,
              unit: 'g'
            }}
            carbs={{
              current: consumedCarbs,
              goal: carbsGoal,
              unit: 'g'
            }}
            fat={{
              current: consumedFat,
              goal: fatGoal,
              unit: 'g'
            }}
          />
        </div>

        {/* Weekly Chart */}
        <div className="lg:col-span-2">
          <WeeklyChart
            data={weeklyData?.map(day => ({
              date: day.date,
              calories: day.totalCalories,
              calorieGoal: calorieGoal,
              protein: day.totalProtein,
              carbs: day.totalCarbs,
              fat: day.totalFat
            })) || []}
            calorieGoal={calorieGoal}
          />
        </div>
      </div>

      {/* Recent Meals & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Meals */}
        <Card data-testid="card-recent-meals">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Meals</CardTitle>
              <Button variant="ghost" size="sm" data-testid="button-view-all-meals">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dailyNutrition?.meals ? (
                Object.entries(dailyNutrition.meals)
                  .flatMap(([mealType, entries]) => 
                    entries.map(entry => ({ ...entry, mealType }))
                  )
                  .slice(0, 3)
                  .map((entry, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-muted/50 food-item" data-testid={`meal-entry-${index}`}>
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                        <span className="text-xs font-medium">🍽️</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">Food Item</p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {entry.mealType} • {entry.loggedAt ? format(new Date(entry.loggedAt), 'h:mm a') : 'Unknown time'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">-- cal</p>
                        <button className="text-xs text-primary hover:underline">Edit</button>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="text-center py-8" data-testid="no-meals-message">
                  <p className="text-muted-foreground">No meals logged today</p>
                  <p className="text-sm text-muted-foreground mt-1">Start by scanning or adding food</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="p-4 h-auto bg-primary/10 hover:bg-primary/20 border-primary/20 text-center group transition-colors"
                onClick={() => setShowCameraScanner(true)}
                data-testid="button-scan-meal"
              >
                <div className="w-full">
                  <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Camera className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <p className="font-medium text-foreground">Scan Meal</p>
                  <p className="text-xs text-muted-foreground mt-1">Take a photo</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="p-4 h-auto bg-secondary/10 hover:bg-secondary/20 border-secondary/20 text-center group transition-colors"
                onClick={() => setShowBarcodeScanner(true)}
                data-testid="button-scan-barcode"
              >
                <div className="w-full">
                  <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Scan className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <p className="font-medium text-foreground">Scan Barcode</p>
                  <p className="text-xs text-muted-foreground mt-1">Product lookup</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="p-4 h-auto bg-accent/10 hover:bg-accent/20 border-accent/20 text-center group transition-colors"
                onClick={() => setShowFoodSearch(true)}
                data-testid="button-search-food"
              >
                <div className="w-full">
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Search className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <p className="font-medium text-foreground">Search Food</p>
                  <p className="text-xs text-muted-foreground mt-1">Manual entry</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="p-4 h-auto bg-muted hover:bg-muted/80 text-center group transition-colors"
                onClick={handleQuickWater}
                disabled={logWaterMutation.isPending}
                data-testid="button-add-water"
              >
                <div className="w-full">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                  <p className="font-medium text-foreground">Add Water</p>
                  <p className="text-xs text-muted-foreground mt-1">Quick log</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <CameraScanner
        isOpen={showCameraScanner}
        onClose={() => setShowCameraScanner(false)}
        onFoodDetected={handleFoodDetected}
      />

      <BarcodeScanner
        isOpen={showBarcodeScanner}
        onClose={() => setShowBarcodeScanner(false)}
        onProductFound={handleProductFound}
      />

      <FoodSearch
        isOpen={showFoodSearch}
        onClose={() => setShowFoodSearch(false)}
        onFoodSelected={handleFoodSelected}
      />
    </div>
  );
}
