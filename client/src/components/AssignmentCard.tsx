import { motion } from "framer-motion";
import { Gift, Sparkles, Edit2, Check, X, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useUpdatePlayer } from "@/hooks/use-games";

interface AssignmentCardProps {
  giverName: string;
  giverId: number;
  familyName?: string;
  restrictFamily: boolean;
  recipients: { name: string; familyName?: string | null }[];
  index: number;
  gameCode?: string;
  onEditComplete?: () => void;
}

export function AssignmentCard({ giverName, giverId, familyName, restrictFamily, recipients, index, gameCode, onEditComplete }: AssignmentCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(giverName);
  const [isSaving, setIsSaving] = useState(false);
  const [displayName, setDisplayName] = useState(giverName);
  const [restrictValue, setRestrictValue] = useState(restrictFamily);
  const queryClient = useQueryClient();
  const updatePlayer = useUpdatePlayer();

  useEffect(() => {
    setDisplayName(giverName);
    setEditValue(giverName);
  }, [giverName]);

  useEffect(() => {
    setRestrictValue(restrictFamily);
  }, [restrictFamily]);

  const handleEdit = async () => {
    if (!gameCode || !editValue.trim() || editValue === displayName) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await updatePlayer.mutateAsync({ code: gameCode, id: giverId, name: editValue });
      setDisplayName(editValue);
      setIsEditing(false);
      await queryClient.invalidateQueries({ queryKey: [api.games.get.path, gameCode] });
      onEditComplete?.();
    } catch (error) {
      console.error("Failed to update player:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestrictToggle = async (nextValue: boolean) => {
    if (!gameCode) return;
    setRestrictValue(nextValue);
    try {
      await updatePlayer.mutateAsync({
        code: gameCode,
        id: giverId,
        restrictFamily: nextValue,
      });
      await queryClient.invalidateQueries({ queryKey: [api.games.get.path, gameCode] });
    } catch (error) {
      console.error("Failed to update restriction:", error);
      setRestrictValue(!nextValue);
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
              {familyName ? (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs bg-muted/60">
                    {familyName}
                  </Badge>
                </div>
              ) : null}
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
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{recipient.name}</span>
                    {recipient.familyName ? (
                      <Badge variant="secondary" className="text-[11px]">
                        {recipient.familyName}
                      </Badge>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between gap-4">
            <p className="text-xs text-center text-muted-foreground italic">
              "A favorite thing that brings joy."
            </p>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <div className="flex items-center gap-2">
                <Switch
                  checked={restrictValue}
                  onCheckedChange={handleRestrictToggle}
                  disabled={updatePlayer.isPending}
                  data-testid="toggle-family-restrict"
                />
                <span className="text-xs text-muted-foreground">
                  Limit to 1 per family
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
