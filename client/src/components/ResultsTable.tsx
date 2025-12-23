import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Download, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ResultsTableProps {
  assignments: { giverId: number; giverName: string; giverFamilyName?: string | null; restrictFamily?: boolean; recipients: { name: string; familyName?: string | null }[] }[];
}

export function ResultsTable({ assignments }: ResultsTableProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = assignments.map(a => 
      `${a.giverName}${a.giverFamilyName ? ` (${a.giverFamilyName})` : ""}${a.restrictFamily ? " [1 per family]" : ""} buys for: ${a.recipients.map(r => `${r.name}${r.familyName ? ` (${r.familyName})` : ""}`).join(", ")}`
    ).join("\n");
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    toast({
      title: "Copied to clipboard",
      description: "You can now paste the assignments anywhere.",
    });
  };

  const handleExportCSV = () => {
    const headers = ["Giver", "Recipient 1", "Recipient 2", "Recipient 3", "Recipient 4", "Recipient 5"];
    const rows = assignments.map(a => [a.giverName, ...a.recipients].join(","));
    const csvContent = [headers.join(","), ...rows].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "favorite_things_assignments.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="overflow-hidden border shadow-sm">
      <div className="p-4 border-b bg-muted/30 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="font-display font-semibold text-lg">Master List</h3>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 sm:flex-none"
            onClick={handleCopy}
          >
            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? "Copied" : "Copy All"}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 sm:flex-none"
            onClick={handleExportCSV}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/10 hover:bg-muted/10">
              <TableHead className="font-bold text-primary w-[220px]">Giver</TableHead>
              <TableHead className="text-center">Recipient 1</TableHead>
              <TableHead className="text-center">Recipient 2</TableHead>
              <TableHead className="text-center">Recipient 3</TableHead>
              <TableHead className="text-center">Recipient 4</TableHead>
              <TableHead className="text-center">Recipient 5</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignments.map((row, idx) => (
              <TableRow key={idx} className="hover:bg-muted/10">
                <TableCell className="font-medium font-display text-base text-primary">
                  <div className="flex flex-col gap-1">
                    <span>{row.giverName}</span>
                    <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                      {row.giverFamilyName ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-muted/60 border border-border/50">
                          {row.giverFamilyName}
                        </span>
                      ) : null}
                      {row.restrictFamily ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30">
                          1 per family
                        </span>
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                {row.recipients.map((recipient, i) => (
                  <TableCell key={i} className="text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-1">
                      <span>{recipient.name}</span>
                      {recipient.familyName ? (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted/40 border border-border/50">
                          {recipient.familyName}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
