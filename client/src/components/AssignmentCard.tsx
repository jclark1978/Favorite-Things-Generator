import { motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AssignmentCardProps {
  giverName: string;
  recipients: string[];
  index: number;
}

export function AssignmentCard({ giverName, recipients, index }: AssignmentCardProps) {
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
            <div>
              <p className="text-xs font-bold text-secondary uppercase tracking-wider mb-1">Giver</p>
              <h3 className="text-2xl font-display font-bold text-foreground">{giverName}</h3>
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
