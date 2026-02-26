import { Link, useLocation } from "wouter";
import { ArrowLeft, Sparkles, UserCircle } from "lucide-react";
import { useEntries } from "@/hooks/use-entries";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { data: entries } = useEntries();

  const handleRandomMonth = () => {
    if (!entries || entries.length === 0) return;
    const randomEntry = entries[Math.floor(Math.random() * entries.length)];
    setLocation(`/entry/${randomEntry.year}/${randomEntry.month}`);
  };

  const isHome = location === "/";

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
      <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {!isHome && (
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-full hover:bg-black/5">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <Link href="/" className="text-xl md:text-2xl font-display font-semibold tracking-tight text-foreground">
            Chronicle
          </Link>
        </div>

        <div className="flex items-center gap-4 md:gap-6 text-sm">
          {entries && entries.length > 0 && (
            <button 
              onClick={handleRandomMonth}
              className="hidden md:flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Random Memory</span>
            </button>
          )}
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <UserCircle className="w-6 h-6" />
          </button>
        </div>
      </div>
    </nav>
  );
}
