import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, RotateCcw, Download, Heart } from "lucide-react";

interface HistoryItem {
  id: string;
  productName: string;
  category: string;
  confidence: number;
  timestamp: Date;
  isFavorite?: boolean;
}

interface ClassificationHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export const ClassificationHistory = ({
  history,
  onSelect,
  onDelete,
  onToggleFavorite,
  onClearHistory,
}: ClassificationHistoryProps) => {
  if (history.length === 0) {
    return (
      <Card className="p-8 text-center border-dashed bg-muted/30">
        <div className="text-muted-foreground">
          <RotateCcw className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">No history yet</p>
          <p className="text-sm">Your classified products will appear here</p>
        </div>
      </Card>
    );
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "bg-success/10 text-success border-success/20";
    if (confidence >= 0.6) return "bg-accent/10 text-accent border-accent/20";
    return "bg-muted/10 text-muted-foreground border-muted/20";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Recent Classifications ({history.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearHistory}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Clear
        </Button>
      </div>

      <div className="space-y-2">
        {history.map((item) => (
          <Card
            key={item.id}
            className="p-4 cursor-pointer hover:border-primary/50 transition-all hover:shadow-md group"
            onClick={() => onSelect(item)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-semibold text-foreground">{item.productName}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className="h-6 w-6 p-0"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        item.isFavorite
                          ? "fill-destructive text-destructive"
                          : "text-muted-foreground hover:text-destructive"
                      }`}
                    />
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant="outline"
                    className={`font-medium ${getConfidenceColor(item.confidence)}`}
                  >
                    {item.category}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {(item.confidence * 100).toFixed(0)}%
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Export functionality would go here
                  }}
                  title="Export"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
