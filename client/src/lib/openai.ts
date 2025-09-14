// Frontend client for making API calls to the backend OpenAI service
export interface FoodAnalysis {
  name: string;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  suggestions: string[];
}

export async function analyzeFoodImage(base64Image: string): Promise<FoodAnalysis> {
  try {
    const response = await fetch('/api/ai/analyze-food', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ base64Image }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Food analysis failed:", error);
    throw new Error("Failed to analyze food image. Please try again.");
  }
}
