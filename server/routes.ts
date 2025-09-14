import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { insertUserSchema, insertFoodSchema, insertFoodEntrySchema, insertWaterEntrySchema, insertWeightEntrySchema, insertExerciseEntrySchema } from "@shared/schema";
import OpenAI from "openai";

const JWT_SECRET = process.env.SESSION_SECRET || "dev-secret-key-change-in-production";

if (!process.env.SESSION_SECRET) {
  console.warn("⚠️  WARNING: Using default SESSION_SECRET. Set SESSION_SECRET environment variable for production!");
}

if (!process.env.OPENAI_API_KEY) {
  console.warn("⚠️  WARNING: OPENAI_API_KEY not set - AI features will be disabled");
}

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware for authentication
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      res.status(400).json({ message: "Registration failed", error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      res.status(400).json({ message: "Login failed", error: error.message });
    }
  });

  // User profile routes
  app.get("/api/profile", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to get profile", error: error.message });
    }
  });

  app.put("/api/profile", authenticateToken, async (req, res) => {
    try {
      const updates = req.body;
      delete updates.id;
      delete updates.password;
      delete updates.createdAt;
      
      const user = await storage.updateUser(req.user.userId, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(400).json({ message: "Failed to update profile", error: error.message });
    }
  });

  // Food scanning route
  app.post("/api/scan", authenticateToken, async (req, res) => {
    try {
      const { image, type } = req.body; // type: 'meal' or 'barcode'
      
      if (type === 'barcode' && req.body.barcode) {
        // Look up barcode in database first
        const food = await storage.getFoodByBarcode(req.body.barcode);
        if (food) {
          return res.json({
            name: food.name,
            calories: food.caloriesPerServing,
            protein: parseFloat(food.proteinPerServing || "0"),
            carbs: parseFloat(food.carbsPerServing || "0"),
            fat: parseFloat(food.fatPerServing || "0"),
            servingSize: food.servingSize,
            confidence: 1.0,
            foodId: food.id
          });
        }
        // If not found, could integrate with barcode API here
        return res.status(404).json({ message: "Product not found in database" });
      }

      if (type === 'meal' && image) {
        // This would integrate with OpenAI Vision API for meal recognition
        // For now, return a mock response structure
        res.json({
          name: "Detected Food Item",
          confidence: 0.85,
          calories: 250,
          protein: 15,
          carbs: 30,
          fat: 8,
          servingSize: "1 serving",
          suggestions: ["Grilled Chicken Salad", "Mixed Green Salad", "Caesar Salad"]
        });
      } else {
        res.status(400).json({ message: "Invalid scan request" });
      }
    } catch (error) {
      res.status(500).json({ message: "Scan failed", error: error.message });
    }
  });

  // Food search route
  app.get("/api/search-food", authenticateToken, async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter required" });
      }

      const foods = await storage.searchFoods(q);
      res.json(foods);
    } catch (error) {
      res.status(500).json({ message: "Search failed", error: error.message });
    }
  });

  // Food CRUD routes
  app.post("/api/foods", authenticateToken, async (req, res) => {
    try {
      const foodData = insertFoodSchema.parse(req.body);
      const food = await storage.createFood(foodData);
      res.json(food);
    } catch (error) {
      res.status(400).json({ message: "Failed to create food", error: error.message });
    }
  });

  app.get("/api/foods/:id", authenticateToken, async (req, res) => {
    try {
      const food = await storage.getFood(req.params.id);
      if (!food) {
        return res.status(404).json({ message: "Food not found" });
      }
      res.json(food);
    } catch (error) {
      res.status(500).json({ message: "Failed to get food", error: error.message });
    }
  });

  // Food logging routes
  app.post("/api/log", authenticateToken, async (req, res) => {
    try {
      const entryData = insertFoodEntrySchema.parse({
        ...req.body,
        userId: req.user.userId
      });
      
      const entry = await storage.createFoodEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to log food", error: error.message });
    }
  });

  app.get("/api/diary", authenticateToken, async (req, res) => {
    try {
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ message: "Date parameter required" });
      }

      const dailyNutrition = await storage.getDailyNutrition(req.user.userId, date);
      res.json(dailyNutrition);
    } catch (error) {
      res.status(500).json({ message: "Failed to get diary", error: error.message });
    }
  });

  app.put("/api/food-entries/:id", authenticateToken, async (req, res) => {
    try {
      const updates = req.body;
      const entry = await storage.updateFoodEntry(req.params.id, updates);
      if (!entry) {
        return res.status(404).json({ message: "Food entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to update food entry", error: error.message });
    }
  });

  app.delete("/api/food-entries/:id", authenticateToken, async (req, res) => {
    try {
      const deleted = await storage.deleteFoodEntry(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Food entry not found" });
      }
      res.json({ message: "Food entry deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete food entry", error: error.message });
    }
  });

  // Water logging routes
  app.post("/api/water", authenticateToken, async (req, res) => {
    try {
      const entryData = insertWaterEntrySchema.parse({
        ...req.body,
        userId: req.user.userId
      });
      
      const entry = await storage.createWaterEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to log water", error: error.message });
    }
  });

  // Weight tracking routes
  app.post("/api/weight", authenticateToken, async (req, res) => {
    try {
      const entryData = insertWeightEntrySchema.parse({
        ...req.body,
        userId: req.user.userId
      });
      
      const entry = await storage.createWeightEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to log weight", error: error.message });
    }
  });

  app.get("/api/weight", authenticateToken, async (req, res) => {
    try {
      const { days } = req.query;
      const entries = await storage.getWeightEntriesByUser(req.user.userId, days ? parseInt(days as string) : 30);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get weight entries", error: error.message });
    }
  });

  // Exercise tracking routes
  app.post("/api/exercise", authenticateToken, async (req, res) => {
    try {
      const entryData = insertExerciseEntrySchema.parse({
        ...req.body,
        userId: req.user.userId
      });
      
      const entry = await storage.createExerciseEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to log exercise", error: error.message });
    }
  });

  // Analytics routes
  app.get("/api/totals", authenticateToken, async (req, res) => {
    try {
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ message: "Date parameter required" });
      }

      const dailyNutrition = await storage.getDailyNutrition(req.user.userId, date);
      res.json(dailyNutrition);
    } catch (error) {
      res.status(500).json({ message: "Failed to get totals", error: error.message });
    }
  });

  app.get("/api/weekly-progress", authenticateToken, async (req, res) => {
    try {
      const { startDate } = req.query;
      if (!startDate || typeof startDate !== 'string') {
        return res.status(400).json({ message: "Start date parameter required" });
      }

      const weeklyData = await storage.getWeeklyNutrition(req.user.userId, startDate);
      res.json(weeklyData);
    } catch (error) {
      res.status(500).json({ message: "Failed to get weekly progress", error: error.message });
    }
  });

  // Export route
  app.get("/api/export/csv", authenticateToken, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start and end date parameters required" });
      }

      // Generate CSV data for the date range
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      const csvRows = ['Date,Meal Type,Food,Servings,Calories,Protein,Carbs,Fat'];

      const current = new Date(start);
      while (current <= end) {
        const dateString = current.toISOString().split('T')[0];
        const dailyNutrition = await storage.getDailyNutrition(req.user.userId, dateString);
        
        for (const [mealType, entries] of Object.entries(dailyNutrition.meals)) {
          for (const entry of entries) {
            const food = await storage.getFood(entry.foodId);
            if (food) {
              const servings = parseFloat(entry.servings);
              csvRows.push([
                dateString,
                mealType,
                food.name,
                entry.servings,
                (food.caloriesPerServing * servings).toFixed(0),
                (parseFloat(food.proteinPerServing || "0") * servings).toFixed(1),
                (parseFloat(food.carbsPerServing || "0") * servings).toFixed(1),
                (parseFloat(food.fatPerServing || "0") * servings).toFixed(1)
              ].join(','));
            }
          }
        }
        current.setDate(current.getDate() + 1);
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="nutrition-diary.csv"');
      res.send(csvRows.join('\n'));
    } catch (error) {
      res.status(500).json({ message: "Export failed", error: error.message });
    }
  });

  // AI routes
  app.post("/api/ai/analyze-food", async (req, res) => {
    try {
      const { base64Image } = req.body;
      
      if (!base64Image) {
        return res.status(400).json({ message: "Base64 image required" });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ message: "OpenAI API key not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Use a more accessible model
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
      
      const analysis = {
        name: result.name || "Unknown Food",
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        calories: Math.max(0, result.calories || 0),
        protein: Math.max(0, result.protein || 0),
        carbs: Math.max(0, result.carbs || 0),
        fat: Math.max(0, result.fat || 0),
        servingSize: result.servingSize || "1 serving",
        suggestions: Array.isArray(result.suggestions) ? result.suggestions : []
      };

      res.json(analysis);
    } catch (error: any) {
      console.error("Food analysis failed:", error);
      res.status(500).json({ message: "Failed to analyze food image", error: error.message });
    }
  });

  // Nutrition API routes (secure backend calls)
  app.post("/api/nutrition/search", async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ message: "Search query required" });
      }

      // For now, return mock data since we removed API keys from frontend
      // In production, you would use server-side USDA/Nutritionix API calls here
      const mockResults = [
        {
          name: `${query} (Mock Result)`,
          brand: "Demo Brand",
          calories: 150,
          protein: 8.5,
          carbs: 20.2,
          fat: 5.1,
          servingSize: "1 serving",
          servingUnit: "serving"
        }
      ];

      res.json(mockResults);
    } catch (error: any) {
      console.error("Nutrition search failed:", error);
      res.status(500).json({ message: "Nutrition search failed", error: error.message });
    }
  });

  app.post("/api/nutrition/barcode", async (req, res) => {
    try {
      const { barcode } = req.body;
      
      if (!barcode) {
        return res.status(400).json({ message: "Barcode required" });
      }

      // For now, return mock data since we removed API keys from frontend
      // In production, you would use server-side USDA/Nutritionix API calls here
      const mockResult = {
        name: `Product ${barcode}`,
        brand: "Demo Brand",
        calories: 200,
        protein: 10.0,
        carbs: 25.0,
        fat: 8.0,
        servingSize: "1 item",
        barcode
      };

      res.json(mockResult);
    } catch (error: any) {
      console.error("Barcode lookup failed:", error);
      res.status(500).json({ message: "Barcode lookup failed", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
