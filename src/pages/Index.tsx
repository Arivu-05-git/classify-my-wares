import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ClassificationForm } from "@/components/ClassificationForm";
import { ClassificationResult } from "@/components/ClassificationResult";
import { ClassificationHistory } from "@/components/ClassificationHistory";
import { ClassificationStats } from "@/components/ClassificationStats";
import { ClassificationComparison } from "@/components/ClassificationComparison";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, BarChart3, Clock, Zap, GitCompare } from "lucide-react";
import heroImage from "@/assets/hero-classification.jpg";

interface ClassificationData {
  primaryCategory: string;
  confidence: number;
  alternativeCategories: Array<{
    category: string;
    confidence: number;
  }>;
  reasoning: string;
}

const Index = () => {
  const [result, setResult] = useState<ClassificationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showGraphModal, setShowGraphModal] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [comparisonItems, setComparisonItems] = useState<any[]>([]);
  const { toast } = useToast();

  const handleClassify = async (productName: string, productDescription: string) => {
    setIsLoading(true);
    setResult(null);

    try {
      // Use the Supabase client to invoke the Edge Function. This centralizes auth
      // and works with the publishable key configured in the client.
      const { data, error } = await supabase.functions.invoke("classify-product", {
        // supabase-js accepts a plain object for body, but we stringify to be explicit
        body: JSON.stringify({ productName, productDescription }),
      });

      if (error) {
        // The Supabase functions layer returns helpful error messages; surface them.
        throw new Error(error.message || "Classification failed");
      }
  setResult(data as any);
      setShowGraphModal(true);
      
      toast({
        title: "Classification Complete",
        description: `Product classified as ${data.primaryCategory}`,
      });
    } catch (error) {
      console.error("Classification error:", error);
      toast({
        variant: "destructive",
        title: "Classification Failed",
        description: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToHistory = (productName: string) => {
    if (result) {
      const historyItem = {
        id: Date.now().toString(),
        productName,
        category: result.primaryCategory,
        confidence: result.confidence,
        timestamp: new Date(),
        isFavorite: false,
      };
      setHistory([historyItem, ...history]);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory(history.filter((item) => item.id !== id));
  };

  const handleToggleFavorite = (id: string) => {
    setHistory(
      history.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleSelectFromHistory = (item: any) => {
    // Load the selected item
    toast({
      title: "Loaded from history",
      description: `Loaded: ${item.productName}`,
    });
  };

  const handleAddToComparison = () => {
    if (result && history.length > 0) {
      const item = history[0];
      setComparisonItems([
        ...comparisonItems,
        {
          id: item.id,
          productName: item.productName,
          category: item.category,
          confidence: item.confidence,
          reasoning: result.reasoning,
        },
      ]);
      toast({
        title: "Added to comparison",
        description: "Item added to comparison view",
      });
    }
  };

  const handleRemoveFromComparison = (id: string) => {
    setComparisonItems(comparisonItems.filter((item) => item.id !== id));
  };

  const calculateStats = () => {
    if (history.length === 0) {
      return {
        totalClassifications: 0,
        averageConfidence: 0,
        topCategory: "",
        topCategoryCount: 0,
      };
    }

    const totalClassifications = history.length;
    const averageConfidence =
      history.reduce((sum, item) => sum + item.confidence, 0) /
      history.length;
    const categoryCount: { [key: string]: number } = {};

    history.forEach((item) => {
      categoryCount[item.category] =
        (categoryCount[item.category] || 0) + 1;
    });

    const topCategory = Object.entries(categoryCount).sort(
      (a, b) => b[1] - a[1]
    )[0] || ["", 0];

    return {
      totalClassifications,
      averageConfidence,
      topCategory: topCategory[0],
      topCategoryCount: topCategory[1] as number,
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* eslint-disable-next-line */}
        <div 
          className="absolute inset-0 opacity-30 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/90 to-background" />
        
        <div className="relative container mx-auto px-4 pt-20 pb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Product Classification
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
            Advanced AI-powered product categorization with confidence scoring
          </p>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Enter your product details and let our AI classify it into the most relevant category
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 pb-20">
        {/* Stats Section */}
        {history.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-8 text-foreground">Your Statistics</h2>
            <ClassificationStats stats={calculateStats()} />
          </div>
        )}

        {/* Tabbed Interface */}
        <Tabs defaultValue="classify" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-4 mb-8">
            <TabsTrigger value="classify" className="flex gap-2">
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Classify</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex gap-2">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="compare" className="flex gap-2">
              <GitCompare className="h-4 w-4" />
              <span className="hidden sm:inline">Compare</span>
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Insights</span>
            </TabsTrigger>
          </TabsList>

          {/* Classification Tab */}
          <TabsContent value="classify">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Form Section */}
              <Card className="p-8 shadow-card bg-card/50 backdrop-blur border-border/50">
                <h2 className="text-2xl font-bold mb-6 text-foreground">Product Details</h2>
                <ClassificationForm onClassify={async (name, desc) => {
                  await handleClassify(name, desc);
                  handleAddToHistory(name);
                }} isLoading={isLoading} />
              </Card>

              {/* Results Section */}
              <div>
                <h2 className="text-2xl font-bold mb-6 text-foreground">Classification Results</h2>
                {result ? (
                  <div className="space-y-4">
                    <ClassificationResult result={result} />
                    <Button 
                      onClick={handleAddToComparison} 
                      className="w-full"
                      variant="outline"
                    >
                      Add to Comparison
                    </Button>
                  </div>
                ) : (
                  <Card className="p-8 text-center border-dashed bg-muted/30">
                    <div className="text-muted-foreground">
                      <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium mb-2">No classification yet</p>
                      <p className="text-sm">
                        Fill in the product details and click classify to see results
                      </p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card className="p-8">
              <ClassificationHistory
                history={history}
                onSelect={handleSelectFromHistory}
                onDelete={handleDeleteHistoryItem}
                onToggleFavorite={handleToggleFavorite}
                onClearHistory={handleClearHistory}
              />
            </Card>
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="compare">
            <Card className="p-8">
              <h3 className="text-xl font-bold mb-6 text-foreground">Compare Classifications</h3>
              <ClassificationComparison
                items={comparisonItems}
                onRemove={handleRemoveFromComparison}
              />
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights">
            <Card className="p-8">
              <h3 className="text-xl font-bold mb-6 text-foreground">Classification Insights</h3>
              {history.length > 0 ? (
                <div className="space-y-6">
                  <ClassificationStats stats={calculateStats()} />
                  <div className="pt-6 border-t border-border/50">
                    <h4 className="font-semibold mb-4 text-foreground">Favorites</h4>
                    <div className="space-y-2">
                      {history.filter((item) => item.isFavorite).length > 0 ? (
                        history
                          .filter((item) => item.isFavorite)
                          .map((item) => (
                            <div
                              key={item.id}
                              className="p-3 bg-muted/50 rounded-lg border border-border/50"
                            >
                              <p className="font-medium text-foreground">{item.productName}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.category} · {(item.confidence * 100).toFixed(0)}%
                              </p>
                            </div>
                          ))
                      ) : (
                        <p className="text-muted-foreground text-sm">
                          No favorite classifications yet
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <Card className="p-8 text-center border-dashed bg-muted/30">
                  <p className="text-muted-foreground">
                    Start classifying products to see insights
                  </p>
                </Card>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </section>

      {/* Graph Modal */}
      <Dialog open={showGraphModal} onOpenChange={setShowGraphModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <BarChart3 className="h-6 w-6 text-accent" />
              Probability Analysis
            </DialogTitle>
            <DialogDescription>
              Detailed confidence breakdown for {result?.primaryCategory}
            </DialogDescription>
          </DialogHeader>

          {result && (
            <div className="space-y-6 py-4">
              {/* Main Classification */}
              <Card className="p-6 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-foreground">
                    {result.primaryCategory}
                  </h3>
                  <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {(result.confidence * 100).toFixed(1)}%
                  </div>
                </div>
                <p className="text-muted-foreground mb-4">{result.reasoning}</p>
                <div className="h-3 bg-muted/30 rounded-full overflow-hidden border border-border/50">
                  {/* eslint-disable-next-line */}
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-700 animate-slide-in-left"
                    style={{ width: `${result.confidence * 100}%` }}
                  ></div>
                </div>
              </Card>

              {/* All Categories Graph */}
              <Card className="p-6 border-accent/20">
                <h4 className="text-lg font-semibold mb-6 text-foreground">All Classifications</h4>
                <div className="space-y-4">
                  {/* Primary */}
                  <div className="space-y-2 animate-fade-up anim-delay-40">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-primary">{result.primaryCategory}</span>
                        <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">Primary</span>
                      </div>
                      <span className="font-bold text-primary">{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="relative h-8 bg-muted/30 rounded-full overflow-hidden border border-border/50">
                      {/* eslint-disable-next-line */}
                      <div
                        className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3 shadow-lg animate-slide-in-left"
                        style={{ width: `${result.confidence * 100}%` }}
                      >
                        {result.confidence > 0.15 && (
                          <span className="text-xs font-semibold text-white drop-shadow">
                            {(result.confidence * 100).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Alternatives */}
                  {result.alternativeCategories?.map((alt, idx) => (
                    <div key={idx} className={`space-y-2 animate-fade-up ${
                      idx === 0 ? 'anim-delay-120' : idx === 1 ? 'anim-delay-160' : 'anim-delay-220'
                    }`}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">{alt.category}</span>
                        <span className="font-bold text-accent">{(alt.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="relative h-8 bg-muted/30 rounded-full overflow-hidden border border-border/50">
                        {/* eslint-disable-next-line */}
                        <div
                          className="h-full bg-gradient-to-r from-accent to-accent/70 rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3 shadow-lg animate-slide-in-left"
                          style={{ width: `${alt.confidence * 100}%` }}
                        >
                          {alt.confidence > 0.15 && (
                            <span className="text-xs font-semibold text-white drop-shadow">
                              {(alt.confidence * 100).toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <Card className="p-4 text-center bg-gradient-to-br from-success/10 to-success/5 border-success/20">
                  <p className="text-xs text-muted-foreground mb-2">Top Match</p>
                  <p className="text-2xl font-bold text-success">{(result.confidence * 100).toFixed(0)}%</p>
                </Card>
                <Card className="p-4 text-center bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
                  <p className="text-xs text-muted-foreground mb-2">Total Options</p>
                  <p className="text-2xl font-bold text-accent">{(result.alternativeCategories?.length || 0) + 1}</p>
                </Card>
                <Card className="p-4 text-center bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                  <p className="text-xs text-muted-foreground mb-2">Confidence</p>
                  <p className="text-2xl font-bold text-primary">
                    {result.confidence >= 0.8 ? 'High' : result.confidence >= 0.6 ? 'Med' : 'Low'}
                  </p>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
