import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, TrendingUp } from "lucide-react";

interface ClassificationData {
  primaryCategory: string;
  confidence: number;
  alternativeCategories: Array<{
    category: string;
    confidence: number;
  }>;
  reasoning: string;
}

interface ClassificationResultProps {
  result: ClassificationData;
}

export const ClassificationResult = ({ result }: ClassificationResultProps) => {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-success";
    if (confidence >= 0.6) return "text-accent";
    return "text-muted-foreground";
  };

  const getBarColor = (confidence: number) => {
    if (confidence >= 0.8) return "bg-gradient-to-r from-success to-success/80";
    if (confidence >= 0.6) return "bg-gradient-to-r from-accent to-accent/80";
    return "bg-gradient-to-r from-muted to-muted/80";
  };

  // Combine primary and alternatives for full probability graph
  const allCategories = [
    { category: result.primaryCategory, confidence: result.confidence, isPrimary: true },
    ...(result.alternativeCategories || []).map(alt => ({ ...alt, isPrimary: false }))
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Main Classification Card */}
      <Card className="p-6 border-primary/20 bg-gradient-to-br from-card to-card/50 shadow-elevated hover:shadow-lg transition-shadow duration-300">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-primary/10 animate-glow">
            <CheckCircle2 className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-foreground">
                {result.primaryCategory}
              </h3>
              <Badge variant="outline" className="text-lg px-3 py-1 bg-primary/5">
                <span className={getConfidenceColor(result.confidence)}>
                  {(result.confidence * 100).toFixed(0)}%
                </span>
              </Badge>
            </div>
            <Progress value={result.confidence * 100} className="h-2" />
            <p className="text-muted-foreground mt-2">{result.reasoning}</p>
          </div>
        </div>
      </Card>

      {/* Probability Match Graph */}
      <Card className="p-6 border-primary/10 bg-gradient-to-br from-card to-card/50 shadow-elevated">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="h-5 w-5 text-accent" />
          <h4 className="text-lg font-semibold text-foreground">Classification Probability</h4>
        </div>
        
        <div className="space-y-4">
          {allCategories.map((item, index) => (
            <div key={index} className={`space-y-2 animate-fade-up ${
              index === 0 ? 'anim-delay-40' : index === 1 ? 'anim-delay-120' : index === 2 ? 'anim-delay-160' : 'anim-delay-220'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`font-semibold text-sm ${item.isPrimary ? 'text-primary' : 'text-foreground'}`}>
                    {item.category}
                  </span>
                  {item.isPrimary && (
                    <Badge className="bg-primary/20 text-primary text-xs">Primary</Badge>
                  )}
                </div>
                <span className={`font-bold text-sm ${getConfidenceColor(item.confidence)}`}>
                  {(item.confidence * 100).toFixed(1)}%
                </span>
              </div>
              
              {/* Animated bar */}
              <div className="relative h-8 bg-muted/30 rounded-full overflow-hidden border border-border/50">
                {/* eslint-disable-next-line */}
                <div
                  className={`h-full ${getBarColor(item.confidence)} rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3 shadow-lg animate-slide-in-left`}
                  style={{
                    width: `${item.confidence * 100}%`
                  }}
                >
                  {item.confidence > 0.15 && (
                    <span className="text-xs font-semibold text-white drop-shadow">
                      {(item.confidence * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Summary */}
        <div className="mt-6 pt-6 border-t border-border/50 grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Top Match</p>
            <p className="text-lg font-bold text-primary">{(result.confidence * 100).toFixed(0)}%</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Total Categories</p>
            <p className="text-lg font-bold text-accent">{allCategories.length}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Confidence Level</p>
            <p className="text-lg font-bold text-success">
              {result.confidence >= 0.8 ? 'High' : result.confidence >= 0.6 ? 'Medium' : 'Low'}
            </p>
          </div>
        </div>
      </Card>

      {/* Alternative Classifications (kept for reference) */}
      {result.alternativeCategories && result.alternativeCategories.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Alternative Classifications
          </h4>
          <div className="space-y-3">
            {result.alternativeCategories.map((alt, index) => (
              <Card
                key={index}
                className="p-4 border-border/50 hover:border-border transition-all bg-card/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">{alt.category}</span>
                  <span className={`text-sm font-semibold ${getConfidenceColor(alt.confidence)}`}>
                    {(alt.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <Progress value={alt.confidence * 100} className="h-1.5" />
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
