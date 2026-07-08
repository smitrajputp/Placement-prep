import { Link } from "react-router-dom";
import { Mic, Sparkles } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30  bg-white shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60 bg-white/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-soft transition-transform group-hover:scale-105">
            <Mic className="h-4 w-4" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-md font-semibold tracking-tight">MockInterview</span>
            <span className="text-[12px] text-muted-foreground">Practice. Listen. Improve.</span>
          </div>
        </Link>
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-border/70 bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          Adaptive · Voice-powered
        </div>
      </div>
    </header>);

}