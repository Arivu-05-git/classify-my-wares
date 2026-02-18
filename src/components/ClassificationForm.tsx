import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface ClassificationFormProps {
  onClassify: (name: string, description: string) => Promise<void>;
  isLoading: boolean;
}

export const ClassificationForm = ({ onClassify, isLoading }: ClassificationFormProps) => {
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (productName.trim() && productDescription.trim()) {
      await onClassify(productName, productDescription);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="productName">Product Name</Label>
        <Input
          id="productName"
          placeholder="e.g., Wireless Bluetooth Headphones"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          disabled={isLoading}
          className="transition-all"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="productDescription">Product Description</Label>
        <Textarea
          id="productDescription"
          placeholder="Describe the product features, materials, use case, etc."
          value={productDescription}
          onChange={(e) => setProductDescription(e.target.value)}
          disabled={isLoading}
          rows={5}
          className="transition-all resize-none"
        />
      </div>

      <Button
        type="submit"
        disabled={isLoading || !productName.trim() || !productDescription.trim()}
        className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Classifying...
          </>
        ) : (
          "Classify Product"
        )}
      </Button>
    </form>
  );
};
