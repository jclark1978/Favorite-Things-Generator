import { motion } from "framer-motion";
import { Gift, Sparkles, Edit2, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

interface AssignmentCardProps {
  giverName: string;
  giverId: number;
  recipients: string[];
  index: number;
  gameCode?: string;
  onEditComplete?: () => void;
}

export function AssignmentCard({ giverName, giverId, recipients, index, gameCode, onEditComplete }: AssignmentCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(giverName);
  const [isSaving, setIsSaving] = useState(false);
  const [displayName, setDisplayName] = useState(giverName);
  const queryClient = useQueryClient();

  useEffect(() => {
    setDisplayName(giverName);
    setEditValue(giverName);
  }, [giverName]);

  const handleEdit = async () => {
    if (!gameCode || !editValue.trim() || editValue === displayName) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch(`/api/games/${gameCode}/players/${giverId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editValue }),
      });

      if (res.ok) {
        setDisplayName(editValue);
        setIsEditing(false);
        // Invalidate and refetch the game data
        await queryClient.invalidateQueries({ queryKey: [api.games.get.path, gameCode] });
        onEditComplete?.();
      }
    } catch (error) {
      console.error("Failed to update player:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditValue(displayName);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="h-full"
    >
      <div className="relative group h-full">
        {/* Decorative background blur */}
        <div className="absolute -inset-0.5 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-2xl blur opacity-30 group-hover:opacity-70 transition duration-500" />
        
        <div className="relative h-full bg-card border border-border/50 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-1">Giver</p>
              {isEditing ? (
                <div className="flex gap-2 items-center">
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-lg font-display font-bold"
                    data-testid="input-edit-giver"
                    autoFocus
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleEdit}
                    disabled={isSaving}
                    data-testid="button-save-giver"
                  >
                    <Check className="w-4 h-4 text-green-600" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleCancel}
                    disabled={isSaving}
                    data-testid="button-cancel-edit"
                  >
                    <X className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-display font-bold text-foreground">{displayName}</h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 rounded hover:bg-muted/50 opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid="button-edit-giver"
                  >
                    <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
              )}
            </div>
            <div className="bg-primary/10 p-2 rounded-full">
              <Gift className="w-5 h-5 text-primary" />
            </div>
          </div>

          <div className="mt-2 space-y-4 flex-grow">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="w-4 h-4" />
              <span>buys one item for each:</span>
            </div>
            
            <ul className="space-y-2">
              {recipients.map((recipient, i) => (
                <li key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 group-hover:bg-muted/50 transition-colors">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-xs font-mono font-bold text-primary border border-primary/20 shadow-sm">
                    {i + 1}
                  </span>
                  <span className="font-medium">{recipient}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-border/50">
            <p className="text-xs text-center text-muted-foreground italic">
              "A favorite thing that brings joy."
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
