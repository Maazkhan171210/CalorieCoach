import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true 
});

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
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
      messages: [
        {
          role: "system",
          content: `You are a nutrition expert AI. Analyze food images and provide detailed nutritional information. 
          Respond with JSON in this exact format: {
            "name": "Food name",
            "confidence": 0.85,
            "calories": 250,
            "protein": 15.5,
            "carbs": 30.2,
            "fat": 8.1,
            "servingSize": "1 cup",
            "suggestions": ["Alternative food 1", "Alternative food 2"]
          }. 
          Confidence should be between 0 and 1. Provide realistic nutritional values per serving.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this food image and provide nutritional information in the specified JSON format."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      name: result.name || "Unknown Food",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      calories: Math.max(0, result.calories || 0),
      protein: Math.max(0, result.protein || 0),
      carbs: Math.max(0, result.carbs || 0),
      fat: Math.max(0, result.fat || 0),
      servingSize: result.servingSize || "1 serving",
      suggestions: Array.isArray(result.suggestions) ? result.suggestions : []
    };
  } catch (error) {
    console.error("Food analysis failed:", error);
    throw new Error("Failed to analyze food image. Please try again.");
  }
}
