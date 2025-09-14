// Frontend client for nutrition API calls - all API calls now go through backend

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

// All nutrition API calls now go through backend for security
export async function searchFoods(query: string): Promise<NutritionData[]> {
  try {
    const response = await fetch('/api/nutrition/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`Nutrition search failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Food search failed:", error);
    throw new Error("Failed to search foods. Please try again.");
  }
}

export async function lookupBarcode(barcode: string): Promise<BarcodeProduct | null> {
  try {
    const response = await fetch('/api/nutrition/barcode', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ barcode }),
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null; // No product found
      }
      throw new Error(`Barcode lookup failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Barcode lookup failed:", error);
    return null;
  }
}

