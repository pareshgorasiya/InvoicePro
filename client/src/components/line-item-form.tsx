import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LineItem } from "@shared/schema";
import { List, Plus, Trash2 } from "lucide-react";

interface LineItemFormProps {
  lineItems: LineItem[];
  setLineItems: (items: LineItem[]) => void;
}

export default function LineItemForm({ lineItems, setLineItems }: LineItemFormProps) {
  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addLineItem = () => {
    const newItem: LineItem = {
      id: generateId(),
      description: "",
      quantity: 1,
      rate: 0,
      total: 0,
    };
    setLineItems([...lineItems, newItem]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter(item => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: keyof LineItem, value: string | number) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.total = updated.quantity * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <List className="h-5 w-5 mr-2 text-primary" />
            Line Items
          </CardTitle>
          <Button onClick={addLineItem} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {lineItems.map((item, index) => (
            <div key={item.id} className="grid grid-cols-12 gap-3 items-end p-3 bg-accent rounded-md">
              <div className="col-span-12 md:col-span-4">
                <Label className="text-sm font-medium text-foreground">Description</Label>
                <Input
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div className="col-span-4 md:col-span-2">
                <Label className="text-sm font-medium text-foreground">Qty</Label>
                <Input
                  type="number"
                  placeholder="1"
                  value={item.quantity}
                  min="0"
                  step="1"
                  onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className="mt-1"
                />
              </div>
              <div className="col-span-4 md:col-span-2">
                <Label className="text-sm font-medium text-foreground">Rate</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={item.rate}
                  min="0"
                  step="0.01"
                  onChange={(e) => updateLineItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                  className="mt-1"
                />
              </div>
              <div className="col-span-3 md:col-span-2">
                <Label className="text-sm font-medium text-foreground">Total</Label>
                <Input
                  value={`$${item.total.toFixed(2)}`}
                  readOnly
                  className="mt-1 bg-muted text-muted-foreground"
                />
              </div>
              <div className="col-span-1 md:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeLineItem(item.id)}
                  disabled={lineItems.length === 1}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
