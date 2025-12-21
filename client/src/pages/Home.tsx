import { motion } from "framer-motion";
import { CreateGameForm } from "@/components/CreateGameForm";
import { Gift } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-[#FAFAF8] relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <main className="container max-w-4xl mx-auto px-4 py-12 md:py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-16 space-y-6"
        >
          <div className="inline-flex items-center justify-center p-3 bg-white shadow-sm border border-border rounded-2xl mb-4 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
            <Gift className="w-8 h-8 text-primary mr-3" />
            <span className="font-mono text-sm font-semibold tracking-wider text-muted-foreground uppercase">Holiday Exchange</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground leading-[1.1]">
            The <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/80">5 Favorite Things</span><br />
            Generator
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Organize your holiday gift exchange effortlessly. Everyone buys 5 copies of their one favorite item, 
            and receives 5 different favorite things in return.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <CreateGameForm />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
        >
          {[
            { title: "Enter Names", desc: "Add everyone participating in the exchange." },
            { title: "Generate", desc: "Our algorithm creates the perfect assignment circle." },
            { title: "Exchange", desc: "Everyone gives 5, everyone gets 5." },
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/50 border border-border/50">
              <h3 className="font-display font-bold text-xl mb-2 text-primary">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
      
      <footer className="py-8 text-center text-sm text-muted-foreground/60">
        <p>&copy; {new Date().getFullYear()} 5 Favorite Things Generator. Built with joy.</p>
      </footer>
    </div>
  );
}
