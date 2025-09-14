import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface DailyData {
  date: string;
  calories: number;
  calorieGoal: number;
  weight?: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface WeeklyChartProps {
  data: DailyData[];
  calorieGoal: number;
}

export function WeeklyChart({ data, calorieGoal }: WeeklyChartProps) {
  const [activeChart, setActiveChart] = useState<'calories' | 'weight' | 'macros'>('calories');

  const chartData = useMemo(() => {
    return data.map((day) => ({
      date: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: day.date,
      calories: day.calories,
      calorieGoal: day.calorieGoal || calorieGoal,
      weight: day.weight,
      protein: day.protein,
      carbs: day.carbs,
      fat: day.fat,
      remaining: Math.max(0, (day.calorieGoal || calorieGoal) - day.calories)
    }));
  }, [data, calorieGoal]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value}
              {entry.dataKey === 'weight' ? ' lbs' : 
               entry.dataKey === 'calories' || entry.dataKey === 'calorieGoal' || entry.dataKey === 'remaining' ? ' cal' : 'g'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (activeChart) {
      case 'calories':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="calories" 
                fill="hsl(var(--primary))" 
                name="Calories Consumed"
                radius={[4, 4, 0, 0]}
              />
              <Line 
                type="monotone" 
                dataKey="calorieGoal" 
                stroke="hsl(var(--destructive))" 
                strokeDasharray="5 5"
                name="Calorie Goal"
                dot={false}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'weight':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.filter(d => d.weight)} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="weight" 
                stroke="hsl(var(--chart-2))" 
                strokeWidth={3}
                name="Weight"
                dot={{ fill: "hsl(var(--chart-2))", strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'macros':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="protein" 
                stroke="hsl(var(--chart-1))" 
                strokeWidth={2}
                name="Protein"
                dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2, r: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="carbs" 
                stroke="hsl(var(--chart-2))" 
                strokeWidth={2}
                name="Carbs"
                dot={{ fill: "hsl(var(--chart-2))", strokeWidth: 2, r: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="fat" 
                stroke="hsl(var(--chart-3))" 
                strokeWidth={2}
                name="Fat"
                dot={{ fill: "hsl(var(--chart-3))", strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <Card data-testid="card-weekly-chart">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Weekly Progress</CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={activeChart === 'calories' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveChart('calories')}
              data-testid="button-chart-calories"
            >
              Calories
            </Button>
            <Button
              variant={activeChart === 'weight' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveChart('weight')}
              data-testid="button-chart-weight"
            >
              Weight
            </Button>
            <Button
              variant={activeChart === 'macros' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveChart('macros')}
              data-testid="button-chart-macros"
            >
              Macros
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div data-testid={`chart-${activeChart}`}>
          {chartData.length > 0 ? (
            renderChart()
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <div className="text-center">
                <div className="text-4xl text-muted-foreground mb-2">📊</div>
                <p className="text-muted-foreground">No data available</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Start logging your meals to see progress charts
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
