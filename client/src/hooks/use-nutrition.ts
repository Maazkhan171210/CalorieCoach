import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { DailyNutrition, FoodEntry, WaterEntry, WeightEntry, ExerciseEntry } from "@shared/schema";

export function useNutrition() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get daily nutrition data
  const useDailyNutrition = (date: string) => {
    return useQuery({
      queryKey: ['/api/diary', { date }],
      queryFn: async () => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch(`/api/diary?date=${date}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch daily nutrition');
        }
        
        return response.json() as Promise<DailyNutrition>;
      },
      enabled: !!date,
    });
  };

  // Get weekly progress data
  const useWeeklyProgress = (startDate: string) => {
    return useQuery({
      queryKey: ['/api/weekly-progress', { startDate }],
      queryFn: async () => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch(`/api/weekly-progress?startDate=${startDate}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch weekly progress');
        }
        
        return response.json() as Promise<DailyNutrition[]>;
      },
      enabled: !!startDate,
    });
  };

  // Log food entry
  const useLogFood = () => {
    return useMutation({
      mutationFn: async (data: {
        foodId: string;
        servings: number;
        mealType: string;
        date: string;
      }) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch('/api/log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          throw new Error('Failed to log food');
        }
        
        return response.json();
      },
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: ['/api/diary'] });
        queryClient.invalidateQueries({ queryKey: ['/api/weekly-progress'] });
        toast({
          title: "Food Logged",
          description: "Your meal has been added to your diary.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Log Food",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Update food entry
  const useUpdateFoodEntry = () => {
    return useMutation({
      mutationFn: async ({ id, ...data }: { id: string } & Partial<FoodEntry>) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch(`/api/food-entries/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          throw new Error('Failed to update food entry');
        }
        
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/diary'] });
        queryClient.invalidateQueries({ queryKey: ['/api/weekly-progress'] });
        toast({
          title: "Entry Updated",
          description: "Your food entry has been updated.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Update Entry",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Delete food entry
  const useDeleteFoodEntry = () => {
    return useMutation({
      mutationFn: async (id: string) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch(`/api/food-entries/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to delete food entry');
        }
        
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/diary'] });
        queryClient.invalidateQueries({ queryKey: ['/api/weekly-progress'] });
        toast({
          title: "Entry Deleted",
          description: "Your food entry has been removed.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Delete Entry",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Log water intake
  const useLogWater = () => {
    return useMutation({
      mutationFn: async (data: { amount: number; date: string }) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch('/api/water', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          throw new Error('Failed to log water');
        }
        
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/diary'] });
        toast({
          title: "Water Logged",
          description: "Water intake has been recorded.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Log Water",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Log weight
  const useLogWeight = () => {
    return useMutation({
      mutationFn: async (data: { weight: number; date: string }) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch('/api/weight', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          throw new Error('Failed to log weight');
        }
        
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/weight'] });
        toast({
          title: "Weight Logged",
          description: "Your weight has been recorded.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Log Weight",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Log exercise
  const useLogExercise = () => {
    return useMutation({
      mutationFn: async (data: {
        name: string;
        duration?: number;
        caloriesBurned?: number;
        date: string;
      }) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch('/api/exercise', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
        
        if (!response.ok) {
          throw new Error('Failed to log exercise');
        }
        
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/diary'] });
        toast({
          title: "Exercise Logged",
          description: "Your workout has been recorded.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Failed to Log Exercise",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  // Export diary data
  const useExportDiary = () => {
    return useMutation({
      mutationFn: async ({ startDate, endDate }: { startDate: string; endDate: string }) => {
        const token = localStorage.getItem('auth-token');
        const response = await fetch(`/api/export/csv?startDate=${startDate}&endDate=${endDate}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to export diary');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nutrition-diary-${startDate}-to-${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      },
      onSuccess: () => {
        toast({
          title: "Export Complete",
          description: "Your nutrition diary has been downloaded.",
        });
      },
      onError: (error: Error) => {
        toast({
          title: "Export Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  return {
    useDailyNutrition,
    useWeeklyProgress,
    useLogFood,
    useUpdateFoodEntry,
    useDeleteFoodEntry,
    useLogWater,
    useLogWeight,
    useLogExercise,
    useExportDiary,
  };
}
