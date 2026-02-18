import { Card } from "@/components/ui/card";
import { BarChart3, TrendingUp, Zap, Target } from "lucide-react";

interface ClassificationStats {
  totalClassifications: number;
  averageConfidence: number;
  topCategory: string;
  topCategoryCount: number;
}

interface ClassificationStatsProps {
  stats: ClassificationStats;
}

export const ClassificationStats = ({ stats }: ClassificationStatsProps) => {
  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-success";
    if (confidence >= 0.6) return "text-accent";
    return "text-muted-foreground";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Total Classifications */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Total Classified</p>
            <p className="text-3xl font-bold text-foreground">{stats.totalClassifications}</p>
          </div>
          <div className="p-3 rounded-full bg-primary/20">
            <BarChart3 className="h-6 w-6 text-primary" />
          </div>
        </div>
      </Card>

      {/* Average Confidence */}
      <Card className="p-6 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Avg Confidence</p>
            <p className={`text-3xl font-bold ${getConfidenceBadgeColor(stats.averageConfidence)}`}>
              {(stats.averageConfidence * 100).toFixed(0)}%
            </p>
          </div>
          <div className="p-3 rounded-full bg-accent/20">
            <Zap className="h-6 w-6 text-accent" />
          </div>
        </div>
      </Card>

      {/* Top Category */}
      <Card className="p-6 bg-gradient-to-br from-success/10 to-success/5 border-success/20 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Top Category</p>
            <p className="text-lg font-bold text-foreground truncate">{stats.topCategory || "N/A"}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.topCategoryCount} items</p>
          </div>
          <div className="p-3 rounded-full bg-success/20">
            <Target className="h-6 w-6 text-success" />
          </div>
        </div>
      </Card>

      {/* Success Rate */}
      <Card className="p-6 bg-gradient-to-br from-foreground/5 to-foreground/5 border-border/50 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Success Rate</p>
            <p className="text-3xl font-bold text-foreground">
              {stats.averageConfidence >= 0.7 ? "✓ High" : stats.averageConfidence >= 0.5 ? "◐ Med" : "○ Low"}
            </p>
          </div>
          <div className="p-3 rounded-full bg-muted/20">
            <TrendingUp className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
      </Card>
    </div>
  );
};
