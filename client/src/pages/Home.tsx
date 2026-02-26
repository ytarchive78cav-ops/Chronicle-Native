import { Link, useLocation } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { useEntries } from "@/hooks/use-entries";
import { getMonthName } from "@/lib/constants";
import { Plus, BookOpen, Calendar as CalendarIcon, ArrowRight } from "lucide-react";

export default function Home() {
  const { data: entries, isLoading } = useEntries();
  const [, setLocation] = useLocation();
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // 1-12
  
  const hasCurrentMonthEntry = entries?.some(e => e.year === currentYear && e.month === currentMonth);
  
  // Group entries by year for timeline view
  const entriesByYear = entries?.reduce((acc, entry) => {
    if (!acc[entry.year]) acc[entry.year] = [];
    acc[entry.year].push(entry);
    return acc;
  }, {} as Record<number, typeof entries>) || {};
  
  const years = Object.keys(entriesByYear).map(Number).sort((a, b) => b - a);

  return (
    <PageTransition className="pb-24 pt-24">
      <Navbar />
      
      <main className="max-w-5xl mx-auto px-6">
        {/* Nudge Section */}
        {!hasCurrentMonthEntry && (
          <div className="mb-16 fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="bg-secondary/50 rounded-3xl p-8 md:p-12 text-center museum-shadow relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              <h2 className="text-2xl md:text-3xl font-display text-foreground mb-4">
                How was {getMonthName(currentMonth)}?
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto mb-8 text-balance">
                The month is coming to a close. Take a quiet moment to document your memories, feelings, and the things that mattered most.
              </p>
              <Link 
                href={`/entry/${currentYear}/${currentMonth}/edit`}
                className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-background rounded-full font-medium hover:bg-primary hover:text-primary-foreground hover:-translate-y-0.5 transition-all duration-300 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Start {getMonthName(currentMonth)} Entry
              </Link>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          </div>
        ) : entries?.length === 0 ? (
          <div className="text-center py-32 fade-in" style={{ animationDelay: '0.2s' }}>
            <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/30 mb-6" />
            <h2 className="text-3xl font-display text-foreground mb-3">Your Timeline is Empty</h2>
            <p className="text-muted-foreground text-lg mb-8">Begin your museum of memories today.</p>
            <Link 
              href={`/entry/${currentYear}/${currentMonth}/edit`}
              className="inline-flex px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Create First Entry
            </Link>
          </div>
        ) : (
          <div className="space-y-24">
            {years.map((year, idx) => (
              <section key={year} className="fade-in" style={{ animationDelay: `${0.2 + idx * 0.1}s` }}>
                <div className="flex items-end justify-between mb-8 pb-4 border-b border-border/50">
                  <h2 className="text-4xl font-display text-foreground">{year}</h2>
                  <Link 
                    href={`/year/${year}`}
                    className="flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
                  >
                    <span>Year in Review</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {entriesByYear[year].sort((a, b) => b.month - a.month).map((entry) => (
                    <Link key={entry.id} href={`/entry/${entry.year}/${entry.month}`}>
                      <div className="group cursor-pointer">
                        <div className="aspect-[4/5] rounded-2xl overflow-hidden museum-shadow mb-4 bg-secondary">
                          {entry.topPhotoUrl ? (
                            <img 
                              src={entry.topPhotoUrl} 
                              alt={`${getMonthName(entry.month)} ${entry.year}`}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/50">
                              <CalendarIcon className="w-12 h-12" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                        </div>
                        <h3 className="text-2xl font-display text-foreground group-hover:text-primary transition-colors">
                          {getMonthName(entry.month)}
                        </h3>
                        {entry.primaryValue && (
                          <p className="text-muted-foreground mt-1 tracking-wide uppercase text-xs font-semibold">
                            Theme: {entry.primaryValue}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </PageTransition>
  );
}
