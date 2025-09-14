import { 
  type User, 
  type InsertUser, 
  type Food, 
  type InsertFood,
  type FoodEntry,
  type InsertFoodEntry,
  type WaterEntry,
  type InsertWaterEntry,
  type WeightEntry,
  type InsertWeightEntry,
  type ExerciseEntry,
  type InsertExerciseEntry,
  type DailyNutrition
} from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const FOODS_FILE = path.join(DATA_DIR, "foods.json");
const FOOD_ENTRIES_FILE = path.join(DATA_DIR, "food-entries.json");
const WATER_ENTRIES_FILE = path.join(DATA_DIR, "water-entries.json");
const WEIGHT_ENTRIES_FILE = path.join(DATA_DIR, "weight-entries.json");
const EXERCISE_ENTRIES_FILE = path.join(DATA_DIR, "exercise-entries.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Food methods
  getFood(id: string): Promise<Food | undefined>;
  getFoodByBarcode(barcode: string): Promise<Food | undefined>;
  searchFoods(query: string): Promise<Food[]>;
  createFood(food: InsertFood): Promise<Food>;

  // Food entry methods
  getFoodEntriesByUserAndDate(userId: string, date: string): Promise<FoodEntry[]>;
  createFoodEntry(entry: InsertFoodEntry): Promise<FoodEntry>;
  updateFoodEntry(id: string, updates: Partial<FoodEntry>): Promise<FoodEntry | undefined>;
  deleteFoodEntry(id: string): Promise<boolean>;

  // Water entry methods
  getWaterEntriesByUserAndDate(userId: string, date: string): Promise<WaterEntry[]>;
  createWaterEntry(entry: InsertWaterEntry): Promise<WaterEntry>;

  // Weight entry methods
  getWeightEntriesByUser(userId: string, days?: number): Promise<WeightEntry[]>;
  createWeightEntry(entry: InsertWeightEntry): Promise<WeightEntry>;

  // Exercise entry methods
  getExerciseEntriesByUserAndDate(userId: string, date: string): Promise<ExerciseEntry[]>;
  createExerciseEntry(entry: InsertExerciseEntry): Promise<ExerciseEntry>;

  // Analytics methods
  getDailyNutrition(userId: string, date: string): Promise<DailyNutrition>;
  getWeeklyNutrition(userId: string, startDate: string): Promise<DailyNutrition[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private foods: Map<string, Food> = new Map();
  private foodEntries: Map<string, FoodEntry> = new Map();
  private waterEntries: Map<string, WaterEntry> = new Map();
  private weightEntries: Map<string, WeightEntry> = new Map();
  private exerciseEntries: Map<string, ExerciseEntry> = new Map();

  constructor() {
    this.loadData();
  }

  private loadData() {
    try {
      if (fs.existsSync(USERS_FILE)) {
        const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
        users.forEach((user: User) => this.users.set(user.id, user));
      }
      if (fs.existsSync(FOODS_FILE)) {
        const foods = JSON.parse(fs.readFileSync(FOODS_FILE, 'utf-8'));
        foods.forEach((food: Food) => this.foods.set(food.id, food));
      }
      if (fs.existsSync(FOOD_ENTRIES_FILE)) {
        const entries = JSON.parse(fs.readFileSync(FOOD_ENTRIES_FILE, 'utf-8'));
        entries.forEach((entry: FoodEntry) => this.foodEntries.set(entry.id, entry));
      }
      if (fs.existsSync(WATER_ENTRIES_FILE)) {
        const entries = JSON.parse(fs.readFileSync(WATER_ENTRIES_FILE, 'utf-8'));
        entries.forEach((entry: WaterEntry) => this.waterEntries.set(entry.id, entry));
      }
      if (fs.existsSync(WEIGHT_ENTRIES_FILE)) {
        const entries = JSON.parse(fs.readFileSync(WEIGHT_ENTRIES_FILE, 'utf-8'));
        entries.forEach((entry: WeightEntry) => this.weightEntries.set(entry.id, entry));
      }
      if (fs.existsSync(EXERCISE_ENTRIES_FILE)) {
        const entries = JSON.parse(fs.readFileSync(EXERCISE_ENTRIES_FILE, 'utf-8'));
        entries.forEach((entry: ExerciseEntry) => this.exerciseEntries.set(entry.id, entry));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  private saveData() {
    try {
      fs.writeFileSync(USERS_FILE, JSON.stringify(Array.from(this.users.values()), null, 2));
      fs.writeFileSync(FOODS_FILE, JSON.stringify(Array.from(this.foods.values()), null, 2));
      fs.writeFileSync(FOOD_ENTRIES_FILE, JSON.stringify(Array.from(this.foodEntries.values()), null, 2));
      fs.writeFileSync(WATER_ENTRIES_FILE, JSON.stringify(Array.from(this.waterEntries.values()), null, 2));
      fs.writeFileSync(WEIGHT_ENTRIES_FILE, JSON.stringify(Array.from(this.weightEntries.values()), null, 2));
      fs.writeFileSync(EXERCISE_ENTRIES_FILE, JSON.stringify(Array.from(this.exerciseEntries.values()), null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      age: insertUser.age ?? null,
      gender: insertUser.gender ?? null,
      heightFeet: insertUser.heightFeet ?? null,
      heightInches: insertUser.heightInches ?? null,
      currentWeight: insertUser.currentWeight ?? null,
      goalWeight: insertUser.goalWeight ?? null,
      activityLevel: insertUser.activityLevel ?? null,
      calorieGoal: insertUser.calorieGoal ?? null,
      proteinGoal: insertUser.proteinGoal ?? null,
      carbsGoal: insertUser.carbsGoal ?? null,
      fatGoal: insertUser.fatGoal ?? null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    this.saveData();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    this.saveData();
    return updatedUser;
  }

  // Food methods
  async getFood(id: string): Promise<Food | undefined> {
    return this.foods.get(id);
  }

  async getFoodByBarcode(barcode: string): Promise<Food | undefined> {
    return Array.from(this.foods.values()).find(food => food.barcode === barcode);
  }

  async searchFoods(query: string): Promise<Food[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.foods.values()).filter(food => 
      food.name.toLowerCase().includes(lowercaseQuery) ||
      (food.brand && food.brand.toLowerCase().includes(lowercaseQuery))
    );
  }

  async createFood(insertFood: InsertFood): Promise<Food> {
    const id = randomUUID();
    const food: Food = { 
      ...insertFood, 
      id,
      createdAt: new Date()
    };
    this.foods.set(id, food);
    this.saveData();
    return food;
  }

  // Food entry methods
  async getFoodEntriesByUserAndDate(userId: string, date: string): Promise<FoodEntry[]> {
    return Array.from(this.foodEntries.values()).filter(
      entry => entry.userId === userId && entry.date === date
    );
  }

  async createFoodEntry(insertEntry: InsertFoodEntry): Promise<FoodEntry> {
    const id = randomUUID();
    const entry: FoodEntry = { 
      ...insertEntry, 
      id,
      loggedAt: new Date()
    };
    this.foodEntries.set(id, entry);
    this.saveData();
    return entry;
  }

  async updateFoodEntry(id: string, updates: Partial<FoodEntry>): Promise<FoodEntry | undefined> {
    const entry = this.foodEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updates };
    this.foodEntries.set(id, updatedEntry);
    this.saveData();
    return updatedEntry;
  }

  async deleteFoodEntry(id: string): Promise<boolean> {
    const deleted = this.foodEntries.delete(id);
    if (deleted) this.saveData();
    return deleted;
  }

  // Water entry methods
  async getWaterEntriesByUserAndDate(userId: string, date: string): Promise<WaterEntry[]> {
    return Array.from(this.waterEntries.values()).filter(
      entry => entry.userId === userId && entry.date === date
    );
  }

  async createWaterEntry(insertEntry: InsertWaterEntry): Promise<WaterEntry> {
    const id = randomUUID();
    const entry: WaterEntry = { 
      ...insertEntry, 
      id,
      loggedAt: new Date()
    };
    this.waterEntries.set(id, entry);
    this.saveData();
    return entry;
  }

  // Weight entry methods
  async getWeightEntriesByUser(userId: string, days = 30): Promise<WeightEntry[]> {
    const entries = Array.from(this.weightEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, days);
    return entries;
  }

  async createWeightEntry(insertEntry: InsertWeightEntry): Promise<WeightEntry> {
    const id = randomUUID();
    const entry: WeightEntry = { 
      ...insertEntry, 
      id,
      loggedAt: new Date()
    };
    this.weightEntries.set(id, entry);
    this.saveData();
    return entry;
  }

  // Exercise entry methods
  async getExerciseEntriesByUserAndDate(userId: string, date: string): Promise<ExerciseEntry[]> {
    return Array.from(this.exerciseEntries.values()).filter(
      entry => entry.userId === userId && entry.date === date
    );
  }

  async createExerciseEntry(insertEntry: InsertExerciseEntry): Promise<ExerciseEntry> {
    const id = randomUUID();
    const entry: ExerciseEntry = { 
      ...insertEntry, 
      id,
      loggedAt: new Date()
    };
    this.exerciseEntries.set(id, entry);
    this.saveData();
    return entry;
  }

  // Analytics methods
  async getDailyNutrition(userId: string, date: string): Promise<DailyNutrition> {
    const foodEntries = await this.getFoodEntriesByUserAndDate(userId, date);
    const waterEntries = await this.getWaterEntriesByUserAndDate(userId, date);
    const exerciseEntries = await this.getExerciseEntriesByUserAndDate(userId, date);

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const meals = {
      breakfast: [] as FoodEntry[],
      lunch: [] as FoodEntry[],
      dinner: [] as FoodEntry[],
      snack: [] as FoodEntry[]
    };

    for (const entry of foodEntries) {
      const food = await this.getFood(entry.foodId);
      if (food) {
        const servings = parseFloat(entry.servings);
        totalCalories += food.caloriesPerServing * servings;
        totalProtein += parseFloat(food.proteinPerServing || "0") * servings;
        totalCarbs += parseFloat(food.carbsPerServing || "0") * servings;
        totalFat += parseFloat(food.fatPerServing || "0") * servings;

        meals[entry.mealType as keyof typeof meals].push(entry);
      }
    }

    const totalWater = waterEntries.reduce((sum, entry) => sum + parseFloat(entry.amount), 0);
    const exerciseCalories = exerciseEntries.reduce((sum, entry) => sum + (entry.caloriesBurned || 0), 0);

    return {
      date,
      totalCalories: Math.round(totalCalories),
      totalProtein: Math.round(totalProtein),
      totalCarbs: Math.round(totalCarbs),
      totalFat: Math.round(totalFat),
      totalWater: Math.round(totalWater * 10) / 10,
      exerciseCalories,
      meals
    };
  }

  async getWeeklyNutrition(userId: string, startDate: string): Promise<DailyNutrition[]> {
    const results: DailyNutrition[] = [];
    const start = new Date(startDate);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      const dailyNutrition = await this.getDailyNutrition(userId, dateString);
      results.push(dailyNutrition);
    }
    
    return results;
  }
}

export const storage = new MemStorage();
