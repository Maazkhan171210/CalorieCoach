import { ProgressRing } from "@/components/ui/progress-ring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MacroData {
  current: number;
  goal: number;
  unit: string;
}

interface MacroProgressProps {
  calories: MacroData;
  protein: MacroData;
  carbs: MacroData;
  fat: MacroData;
}

export function MacroProgress({ calories, protein, carbs, fat }: MacroProgressProps) {
  const calorieProgress = Math.min((calories.current / calories.goal) * 100, 100);
  const proteinProgress = Math.min((protein.current / protein.goal) * 100, 100);
  const carbsProgress = Math.min((carbs.current / carbs.goal) * 100, 100);
  const fatProgress = Math.min((fat.current / fat.goal) * 100, 100);

  const macros = [
    {
      name: "Protein",
      current: protein.current,
      goal: protein.goal,
      unit: protein.unit,
      progress: proteinProgress,
      color: "hsl(var(--chart-1))",
      testId: "protein"
    },
    {
      name: "Carbs",
      current: carbs.current,
      goal: carbs.goal,
      unit: carbs.unit,
      progress: carbsProgress,
      color: "hsl(var(--chart-2))",
      testId: "carbs"
    },
    {
      name: "Fat",
      current: fat.current,
      goal: fat.goal,
      unit: fat.unit,
      progress: fatProgress,
      color: "hsl(var(--chart-3))",
      testId: "fat"
    }
  ];

  return (
    <Card data-testid="card-macro-progress">
      <CardHeader>
        <CardTitle>Today's Macros</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Calorie Ring */}
        <div className="flex justify-center">
          <ProgressRing
            progress={calorieProgress}
            size={160}
            strokeWidth={12}
            color="hsl(var(--primary))"
            data-testid="ring-calories"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground" data-testid="text-calorie-percentage">
                {Math.round(calorieProgress)}%
              </div>
              <div className="text-sm text-muted-foreground">Calories</div>
              <div className="text-xs text-muted-foreground mt-1" data-testid="text-calorie-remaining">
                {Math.max(0, calories.goal - calories.current)} remaining
              </div>
            </div>
          </ProgressRing>
        </div>

        {/* Macro Breakdown */}
        <div className="space-y-4">
          {macros.map((macro) => (
            <div key={macro.name} className="space-y-2" data-testid={`macro-${macro.testId}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: macro.color }}
                    data-testid={`color-${macro.testId}`}
                  />
                  <span className="text-sm font-medium text-foreground">
                    {macro.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-foreground" data-testid={`text-${macro.testId}-current`}>
                    {macro.current}{macro.unit}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">
                    / {macro.goal}{macro.unit}
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-muted rounded-full h-2" data-testid={`progress-bar-${macro.testId}`}>
                <div
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${macro.progress}%`,
                    backgroundColor: macro.color
                  }}
                />
              </div>
              
              <div className="text-xs text-muted-foreground" data-testid={`text-${macro.testId}-percentage`}>
                {Math.round(macro.progress)}% of goal
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
