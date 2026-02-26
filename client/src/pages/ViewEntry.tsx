import { useRoute, Link } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { useEntry } from "@/hooks/use-entries";
import { getMonthName } from "@/lib/constants";
import { Calendar, MapPin, Edit3, ArrowLeft } from "lucide-react";

export default function ViewEntry() {
  const [, params] = useRoute("/entry/:year/:month");
  const year = Number(params?.year);
  const month = Number(params?.month);

  const { data: entry, isLoading } = useEntry(year, month);

  if (isLoading) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>;

  if (!entry) return (
    <PageTransition className="pt-32 pb-24 flex flex-col items-center text-center">
      <Navbar />
      <h1 className="text-4xl font-display mb-4">No entry found</h1>
      <p className="text-muted-foreground mb-8">You haven't documented {getMonthName(month)} {year} yet.</p>
      <Link href={`/entry/${year}/${month}/edit`} className="px-8 py-3 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors">
        Create Entry
      </Link>
    </PageTransition>
  );

  return (
    <PageTransition className="pb-32 bg-background min-h-screen">
      {/* Custom minimal view-mode nav */}
      <nav className="fixed top-0 inset-x-0 z-50 mix-blend-difference text-white/80 p-6 flex justify-between items-center pointer-events-none">
        <Link href="/" className="pointer-events-auto hover:text-white transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <Link href={`/entry/${year}/${month}/edit`} className="pointer-events-auto flex items-center gap-2 hover:text-white transition-colors bg-black/20 backdrop-blur-md px-4 py-2 rounded-full text-sm">
          <Edit3 className="w-4 h-4" /> Edit
        </Link>
      </nav>

      <main>
        {/* Hero Image Section */}
        {entry.topPhotoUrl ? (
          <div className="w-full h-[70vh] md:h-[85vh] relative mb-16 fade-in">
            <img 
              src={entry.topPhotoUrl} 
              alt={`${getMonthName(month)} hero`} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
            <div className="absolute bottom-0 inset-x-0 p-8 md:p-16 max-w-4xl mx-auto">
              <h1 className="text-6xl md:text-8xl font-display text-foreground leading-tight tracking-tight mb-4 drop-shadow-sm">
                {getMonthName(month)}
                <span className="block text-4xl md:text-6xl text-foreground/80 mt-2">{year}</span>
              </h1>
              {entry.primaryValue && (
                <div className="inline-block mt-4 px-4 py-1.5 bg-foreground text-background rounded-full text-sm font-medium tracking-widest uppercase">
                  {entry.primaryValue}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="pt-40 pb-20 px-8 max-w-4xl mx-auto fade-in">
             <h1 className="text-6xl md:text-8xl font-display text-foreground leading-tight tracking-tight mb-4">
                {getMonthName(month)}
                <span className="block text-4xl md:text-6xl text-muted-foreground mt-2">{year}</span>
              </h1>
              {entry.primaryValue && (
                <div className="inline-block mt-6 px-4 py-1.5 bg-foreground text-background rounded-full text-sm font-medium tracking-widest uppercase">
                  {entry.primaryValue}
                </div>
              )}
          </div>
        )}

        <div className="max-w-3xl mx-auto px-6 space-y-24">
          {/* Reflections */}
          {entry.answers.length > 0 && (
            <section className="fade-in space-y-16" style={{ animationDelay: "0.2s" }}>
              {entry.answers.map((ans) => (
                <div key={ans.id} className="group">
                  <h3 className="text-xl md:text-2xl font-display text-muted-foreground mb-4 leading-snug">
                    {ans.question.text}
                  </h3>
                  <p className="text-lg md:text-xl text-foreground leading-relaxed whitespace-pre-wrap font-light">
                    {ans.text}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Trips */}
          {entry.trips.length > 0 && (
            <section className="fade-in border-t border-border/50 pt-16" style={{ animationDelay: "0.4s" }}>
              <div className="flex items-center gap-3 text-muted-foreground mb-8">
                <MapPin className="w-6 h-6" />
                <h2 className="text-2xl font-display uppercase tracking-widest">Travels</h2>
              </div>
              <div className="space-y-12">
                {entry.trips.map(trip => (
                  <div key={trip.id} className="pl-6 border-l-2 border-primary/20 hover:border-primary transition-colors duration-500">
                    <h4 className="text-2xl font-display text-foreground mb-1">{trip.place}</h4>
                    {trip.datesDesc && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Calendar className="w-4 h-4" /> {trip.datesDesc}
                      </div>
                    )}
                    {trip.description && (
                      <p className="text-lg text-foreground/80 leading-relaxed font-light">{trip.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
