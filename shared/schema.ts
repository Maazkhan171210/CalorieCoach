import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  age: integer("age"),
  gender: text("gender"),
  heightFeet: integer("height_feet"),
  heightInches: integer("height_inches"),
  currentWeight: decimal("current_weight", { precision: 5, scale: 1 }),
  goalWeight: decimal("goal_weight", { precision: 5, scale: 1 }),
  activityLevel: text("activity_level"),
  calorieGoal: integer("calorie_goal"),
  proteinGoal: integer("protein_goal"),
  carbsGoal: integer("carbs_goal"),
  fatGoal: integer("fat_goal"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const foods = pgTable("foods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  brand: text("brand"),
  barcode: text("barcode"),
  caloriesPerServing: integer("calories_per_serving").notNull(),
  proteinPerServing: decimal("protein_per_serving", { precision: 5, scale: 1 }),
  carbsPerServing: decimal("carbs_per_serving", { precision: 5, scale: 1 }),
  fatPerServing: decimal("fat_per_serving", { precision: 5, scale: 1 }),
  servingSize: text("serving_size"),
  servingUnit: text("serving_unit"),
  imageUrl: text("image_url"),
  source: text("source"), // 'manual', 'api', 'scan'
  createdAt: timestamp("created_at").defaultNow(),
});

export const foodEntries = pgTable("food_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  foodId: varchar("food_id").notNull().references(() => foods.id),
  servings: decimal("servings", { precision: 5, scale: 2 }).notNull().default("1"),
  mealType: text("meal_type").notNull(), // 'breakfast', 'lunch', 'dinner', 'snack'
  loggedAt: timestamp("logged_at").defaultNow(),
  date: text("date").notNull(), // YYYY-MM-DD format
});

export const waterEntries = pgTable("water_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 4, scale: 1 }).notNull(), // in cups
  loggedAt: timestamp("logged_at").defaultNow(),
  date: text("date").notNull(),
});

export const weightEntries = pgTable("weight_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  weight: decimal("weight", { precision: 5, scale: 1 }).notNull(),
  loggedAt: timestamp("logged_at").defaultNow(),
  date: text("date").notNull(),
});

export const exerciseEntries = pgTable("exercise_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  duration: integer("duration"), // in minutes
  caloriesBurned: integer("calories_burned"),
  loggedAt: timestamp("logged_at").defaultNow(),
  date: text("date").notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertFoodSchema = createInsertSchema(foods).omit({
  id: true,
  createdAt: true,
});

export const insertFoodEntrySchema = createInsertSchema(foodEntries).omit({
  id: true,
  loggedAt: true,
});

export const insertWaterEntrySchema = createInsertSchema(waterEntries).omit({
  id: true,
  loggedAt: true,
});

export const insertWeightEntrySchema = createInsertSchema(weightEntries).omit({
  id: true,
  loggedAt: true,
});

export const insertExerciseEntrySchema = createInsertSchema(exerciseEntries).omit({
  id: true,
  loggedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Food = typeof foods.$inferSelect;
export type InsertFood = z.infer<typeof insertFoodSchema>;
export type FoodEntry = typeof foodEntries.$inferSelect;
export type InsertFoodEntry = z.infer<typeof insertFoodEntrySchema>;
export type WaterEntry = typeof waterEntries.$inferSelect;
export type InsertWaterEntry = z.infer<typeof insertWaterEntrySchema>;
export type WeightEntry = typeof weightEntries.$inferSelect;
export type InsertWeightEntry = z.infer<typeof insertWeightEntrySchema>;
export type ExerciseEntry = typeof exerciseEntries.$inferSelect;
export type InsertExerciseEntry = z.infer<typeof insertExerciseEntrySchema>;

// Additional types for API responses
export type DailyNutrition = {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalWater: number;
  exerciseCalories: number;
  meals: {
    breakfast: FoodEntry[];
    lunch: FoodEntry[];
    dinner: FoodEntry[];
    snack: FoodEntry[];
  };
};

export type NutritionGoals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
};

export type FoodScanResult = {
  name: string;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  suggestions: string[];
};
