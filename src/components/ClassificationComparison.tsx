import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ComparisonItem {
  id: string;
  productName: string;
  category: string;
  confidence: number;
  reasoning: string;
}

interface ClassificationComparisonProps {
  items: ComparisonItem[];
  onRemove: (id: string) => void;
}

export const ClassificationComparison = ({ items, onRemove }: ClassificationComparisonProps) => {
  if (items.length === 0) {
    return (
      <Card className="p-8 text-center border-dashed bg-muted/30">
        <p className="text-muted-foreground">Select items to compare</p>
      </Card>
    );
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-success";
    if (confidence >= 0.6) return "text-accent";
    return "text-muted-foreground";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => (
        <Card
          key={item.id}
          className="p-6 border-primary/20 bg-gradient-to-br from-card to-card/50 relative hover:shadow-lg transition-shadow"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(item.id)}
            className="absolute top-2 right-2 h-6 w-6 p-0 hover:bg-destructive/10"
          >
            <X className="h-4 w-4 text-destructive" />
          </Button>

          <div className="pr-8">
            <h4 className="text-lg font-bold text-foreground mb-2">{item.productName}</h4>

            <div className="mb-4">
              <Badge variant="outline" className="mb-2 text-base px-3 py-1">
                {item.category}
              </Badge>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden border border-border/50">
                  {/* eslint-disable-next-line */}
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-700 animate-slide-in-left"
                    style={{ width: `${item.confidence * 100}%` }}
                  ></div>
                </div>
                <span className={`text-sm font-bold ${getConfidenceColor(item.confidence)}`}>
                  {(item.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-3">{item.reasoning}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};
