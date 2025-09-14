// USDA FoodData Central API integration
const USDA_API_KEY = import.meta.env.VITE_USDA_API_KEY || process.env.USDA_API_KEY || "DEMO_KEY";
const USDA_BASE_URL = "https://api.nal.usda.gov/fdc/v1";

// Nutritionix API as backup
const NUTRITIONIX_APP_ID = import.meta.env.VITE_NUTRITIONIX_APP_ID || process.env.NUTRITIONIX_APP_ID;
const NUTRITIONIX_API_KEY = import.meta.env.VITE_NUTRITIONIX_API_KEY || process.env.NUTRITIONIX_API_KEY;
const NUTRITIONIX_BASE_URL = "https://trackapi.nutritionix.com/v2";

export interface NutritionData {
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  servingUnit: string;
  barcode?: string;
}

export interface BarcodeProduct {
  name: string;
  brand: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  barcode: string;
}

export async function searchFoodsUSDA(query: string): Promise<NutritionData[]> {
  try {
    const response = await fetch(
      `${USDA_BASE_URL}/foods/search?query=${encodeURIComponent(query)}&pageSize=20&api_key=${USDA_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`USDA API error: ${response.status}`);
    }

    const data = await response.json();
    
    return data.foods?.map((food: any) => {
      const nutrients = food.foodNutrients || [];
      
      // Extract key nutrients
      const calories = nutrients.find((n: any) => n.nutrientId === 1008)?.value || 0;
      const protein = nutrients.find((n: any) => n.nutrientId === 1003)?.value || 0;
      const carbs = nutrients.find((n: any) => n.nutrientId === 1005)?.value || 0;
      const fat = nutrients.find((n: any) => n.nutrientId === 1004)?.value || 0;

      return {
        name: food.description || "Unknown Food",
        brand: food.brandOwner,
        calories: Math.round(calories),
        protein: Math.round(protein * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
        servingSize: food.servingSize ? `${food.servingSize}${food.servingSizeUnit || 'g'}` : "100g",
        servingUnit: food.servingSizeUnit || "g"
      };
    }) || [];
  } catch (error) {
    console.error("USDA API search failed:", error);
    throw new Error("Failed to search foods. Please try again.");
  }
}

export async function searchFoodsNutritionix(query: string): Promise<NutritionData[]> {
  if (!NUTRITIONIX_APP_ID || !NUTRITIONIX_API_KEY) {
    throw new Error("Nutritionix API credentials not configured");
  }

  try {
    const response = await fetch(`${NUTRITIONIX_BASE_URL}/search/instant`, {
      method: "GET",
      headers: {
        "x-app-id": NUTRITIONIX_APP_ID,
        "x-app-key": NUTRITIONIX_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query })
    });

    if (!response.ok) {
      throw new Error(`Nutritionix API error: ${response.status}`);
    }

    const data = await response.json();
    
    const results: NutritionData[] = [];
    
    // Process common foods
    if (data.common) {
      for (const food of data.common.slice(0, 10)) {
        results.push({
          name: food.food_name,
          calories: Math.round(food.nf_calories || 0),
          protein: Math.round((food.nf_protein || 0) * 10) / 10,
          carbs: Math.round((food.nf_total_carbohydrate || 0) * 10) / 10,
          fat: Math.round((food.nf_total_fat || 0) * 10) / 10,
          servingSize: food.serving_qty ? `${food.serving_qty} ${food.serving_unit}` : "1 serving",
          servingUnit: food.serving_unit || "serving"
        });
      }
    }

    // Process branded foods
    if (data.branded) {
      for (const food of data.branded.slice(0, 10)) {
        results.push({
          name: food.food_name,
          brand: food.brand_name,
          calories: Math.round(food.nf_calories || 0),
          protein: Math.round((food.nf_protein || 0) * 10) / 10,
          carbs: Math.round((food.nf_total_carbohydrate || 0) * 10) / 10,
          fat: Math.round((food.nf_total_fat || 0) * 10) / 10,
          servingSize: food.serving_qty ? `${food.serving_qty} ${food.serving_unit}` : "1 serving",
          servingUnit: food.serving_unit || "serving"
        });
      }
    }

    return results;
  } catch (error) {
    console.error("Nutritionix API search failed:", error);
    throw new Error("Failed to search foods. Please try again.");
  }
}

export async function lookupBarcode(barcode: string): Promise<BarcodeProduct | null> {
  // Try USDA first
  try {
    const response = await fetch(
      `${USDA_BASE_URL}/foods/search?query=${barcode}&pageSize=1&api_key=${USDA_API_KEY}`
    );

    if (response.ok) {
      const data = await response.json();
      const food = data.foods?.[0];
      
      if (food && food.gtinUpc === barcode) {
        const nutrients = food.foodNutrients || [];
        const calories = nutrients.find((n: any) => n.nutrientId === 1008)?.value || 0;
        const protein = nutrients.find((n: any) => n.nutrientId === 1003)?.value || 0;
        const carbs = nutrients.find((n: any) => n.nutrientId === 1005)?.value || 0;
        const fat = nutrients.find((n: any) => n.nutrientId === 1004)?.value || 0;

        return {
          name: food.description,
          brand: food.brandOwner || "Unknown Brand",
          calories: Math.round(calories),
          protein: Math.round(protein * 10) / 10,
          carbs: Math.round(carbs * 10) / 10,
          fat: Math.round(fat * 10) / 10,
          servingSize: food.servingSize ? `${food.servingSize}${food.servingSizeUnit || 'g'}` : "100g",
          barcode
        };
      }
    }
  } catch (error) {
    console.error("USDA barcode lookup failed:", error);
  }

  // Try Nutritionix as backup
  if (NUTRITIONIX_APP_ID && NUTRITIONIX_API_KEY) {
    try {
      const response = await fetch(`${NUTRITIONIX_BASE_URL}/search/item`, {
        method: "GET",
        headers: {
          "x-app-id": NUTRITIONIX_APP_ID,
          "x-app-key": NUTRITIONIX_API_KEY,
        },
        body: JSON.stringify({ upc: barcode })
      });

      if (response.ok) {
        const data = await response.json();
        const food = data.foods?.[0];
        
        if (food) {
          return {
            name: food.food_name,
            brand: food.brand_name || "Unknown Brand",
            calories: Math.round(food.nf_calories || 0),
            protein: Math.round((food.nf_protein || 0) * 10) / 10,
            carbs: Math.round((food.nf_total_carbohydrate || 0) * 10) / 10,
            fat: Math.round((food.nf_total_fat || 0) * 10) / 10,
            servingSize: food.serving_qty ? `${food.serving_qty} ${food.serving_unit}` : "1 serving",
            barcode
          };
        }
      }
    } catch (error) {
      console.error("Nutritionix barcode lookup failed:", error);
    }
  }

  return null;
}

// Main search function that tries USDA first, then Nutritionix
export async function searchFoods(query: string): Promise<NutritionData[]> {
  try {
    // Try USDA first (free)
    const usdaResults = await searchFoodsUSDA(query);
    if (usdaResults.length > 0) {
      return usdaResults;
    }
  } catch (error) {
    console.warn("USDA search failed, trying Nutritionix:", error);
  }

  try {
    // Fallback to Nutritionix
    return await searchFoodsNutritionix(query);
  } catch (error) {
    console.error("Both nutrition APIs failed:", error);
    throw new Error("Food search services are currently unavailable. Please try again later.");
  }
}
