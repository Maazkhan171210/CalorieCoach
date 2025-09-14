import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CameraScanner } from "@/components/camera-scanner";
import { BarcodeScanner } from "@/components/barcode-scanner";
import { FoodSearch } from "@/components/food-search";
import { useNutrition } from "@/hooks/use-nutrition";
import { analyzeFoodImage, type FoodAnalysis } from "@/lib/openai";
import { lookupBarcode, type BarcodeProduct, type NutritionData } from "@/lib/nutrition-api";
import { Camera, Scan, Search, History } from "lucide-react";

export default function Scanner() {
  const [showCameraScanner, setShowCameraScanner] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [showFoodSearch, setShowFoodSearch] = useState(false);
  const [recentScans, setRecentScans] = useState<any[]>([]);

  const { useLogFood } = useNutrition();
  const logFoodMutation = useLogFood();

  const handleFoodDetected = async (analysis: FoodAnalysis) => {
    // Add to recent scans
    setRecentScans(prev => [
      {
        id: Date.now(),
        type: 'meal',
        name: analysis.name,
        calories: analysis.calories,
        confidence: analysis.confidence,
        timestamp: new Date(),
        data: analysis
      },
      ...prev.slice(0, 9) // Keep only 10 recent scans
    ]);
  };

  const handleProductFound = async (product: BarcodeProduct) => {
    // Add to recent scans
    setRecentScans(prev => [
      {
        id: Date.now(),
        type: 'barcode',
        name: product.name,
        brand: product.brand,
        calories: product.calories,
        timestamp: new Date(),
        data: product
      },
      ...prev.slice(0, 9)
    ]);
  };

  const handleFoodSelected = async (food: NutritionData) => {
    // Add to recent scans
    setRecentScans(prev => [
      {
        id: Date.now(),
        type: 'search',
        name: food.name,
        brand: food.brand,
        calories: food.calories,
        timestamp: new Date(),
        data: food
      },
      ...prev.slice(0, 9)
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-scanner">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2" data-testid="text-scanner-title">
          Food Scanner
        </h1>
        <p className="text-muted-foreground">
          Scan meals, barcodes, or search for foods to track your nutrition
        </p>
      </div>

      {/* Scanning Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowCameraScanner(true)} data-testid="card-camera-scanner">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Camera className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Scan Meal</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Take a photo of your food and let AI identify the nutritional content
            </p>
            <Button className="w-full" data-testid="button-open-camera">
              Open Camera
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowBarcodeScanner(true)} data-testid="card-barcode-scanner">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Scan className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Scan Barcode</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Scan product barcodes for instant nutrition information
            </p>
            <Button variant="secondary" className="w-full" data-testid="button-open-barcode">
              Scan Barcode
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setShowFoodSearch(true)} data-testid="card-food-search">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Search Foods</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Manually search our extensive food database
            </p>
            <Button variant="outline" className="w-full" data-testid="button-open-search">
              Search Database
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Scans */}
      <Card data-testid="card-recent-scans">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent Scans
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentScans.length > 0 ? (
            <div className="space-y-4">
              {recentScans.map((scan) => (
                <div 
                  key={scan.id} 
                  className="flex items-center space-x-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  data-testid={`scan-result-${scan.id}`}
                >
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                    {scan.type === 'meal' && <Camera className="h-6 w-6 text-muted-foreground" />}
                    {scan.type === 'barcode' && <Scan className="h-6 w-6 text-muted-foreground" />}
                    {scan.type === 'search' && <Search className="h-6 w-6 text-muted-foreground" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-foreground" data-testid={`scan-name-${scan.id}`}>
                          {scan.name}
                        </h4>
                        {scan.brand && (
                          <p className="text-sm text-muted-foreground">{scan.brand}</p>
                        )}
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm font-medium text-foreground">
                            {scan.calories} cal
                          </span>
                          {scan.confidence && (
                            <span className="text-xs text-muted-foreground">
                              {Math.round(scan.confidence * 100)}% confidence
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {scan.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                      
                      <Button 
                        size="sm" 
                        data-testid={`button-add-scan-${scan.id}`}
                      >
                        Add to Diary
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12" data-testid="no-scans-message">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Recent Scans</h3>
              <p className="text-muted-foreground mb-4">
                Start scanning foods to see your history here
              </p>
              <Button onClick={() => setShowCameraScanner(true)} data-testid="button-start-scanning">
                Start Scanning
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <CameraScanner
        isOpen={showCameraScanner}
        onClose={() => setShowCameraScanner(false)}
        onFoodDetected={handleFoodDetected}
      />

      <BarcodeScanner
        isOpen={showBarcodeScanner}
        onClose={() => setShowBarcodeScanner(false)}
        onProductFound={handleProductFound}
      />

      <FoodSearch
        isOpen={showFoodSearch}
        onClose={() => setShowFoodSearch(false)}
        onFoodSelected={handleFoodSelected}
      />
    </div>
  );
}
