import { useRoute, Link } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { useEntry } from "@/hooks/use-entries";
import { useUser } from "@/hooks/use-user";
import { getMonthName, MOCK_USER_ID } from "@/lib/constants";
import { Calendar, MapPin, Edit3, ArrowLeft, Briefcase } from "lucide-react";

export default function ViewEntry() {
  const [, params] = useRoute("/entry/:year/:month");
  const year = Number(params?.year);
  const month = Number(params?.month);

  const { data: entry, isLoading } = useEntry(year, month);
  const { data: user } = useUser(MOCK_USER_ID);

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
      <nav className="fixed top-0 inset-x-0 z-50 p-6 flex justify-between items-center pointer-events-none">
        <Link href="/" className="pointer-events-auto text-foreground/80 hover:text-foreground transition-colors bg-background/20 backdrop-blur-md p-2 rounded-full shadow-sm">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <Link href={`/entry/${year}/${month}/edit`} className="pointer-events-auto flex items-center gap-2 text-foreground/80 hover:text-foreground transition-colors bg-background/20 backdrop-blur-md px-4 py-2 rounded-full text-sm font-medium shadow-sm">
          <Edit3 className="w-4 h-4" /> Edit
        </Link>
      </nav>

      <main>
        {entry.topPhotoUrl ? (
          <div className="w-full h-[75vh] md:h-[90vh] relative mb-20 fade-in">
            <img src={entry.topPhotoUrl} alt={`${getMonthName(month)} hero`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
            
            {/* Improved Month/Year Header with Frost Panel */}
            <div className="absolute bottom-16 inset-x-0 px-8 md:px-16 max-w-4xl mx-auto flex flex-col items-start">
              <div className="backdrop-blur-xl bg-white/20 dark:bg-black/30 border border-white/20 p-8 md:p-12 rounded-[2.5rem] shadow-2xl mb-6">
                <h1 className="text-6xl md:text-9xl font-display text-white leading-none tracking-tight">
                  {getMonthName(month)}
                  <span className="block text-3xl md:text-5xl text-white/70 mt-4">{year}</span>
                </h1>
                {user?.birthday && (
                  <span className="inline-block mt-4 text-sm font-bold uppercase tracking-[0.2em] text-white/50">
                    Age {year - new Date(user.birthday).getFullYear()}
                  </span>
                )}
              </div>
              
              {entry.primaryValue && (
                <div className="px-6 py-2 bg-foreground text-background rounded-full text-xs font-bold tracking-[0.3em] uppercase museum-shadow">
                  {entry.primaryValue}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="pt-40 pb-20 px-8 max-w-4xl mx-auto fade-in">
             <h1 className="text-7xl md:text-9xl font-display text-foreground leading-none tracking-tight mb-8">
                {getMonthName(month)}
                <span className="block text-4xl md:text-6xl text-muted-foreground mt-4">{year}</span>
              </h1>
              {entry.primaryValue && (
                <div className="inline-block px-6 py-2 bg-foreground text-background rounded-full text-xs font-bold tracking-[0.3em] uppercase">
                  {entry.primaryValue}
                </div>
              )}
          </div>
        )}

        <div className="max-w-3xl mx-auto px-6 space-y-24">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 py-12 border-y border-border/20 fade-in">
            {entry.livingLocation && (
              <div className="flex gap-4">
                <MapPin className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold text-muted-foreground mb-1">Living In</h4>
                  <p className="text-xl font-display">{entry.livingLocation}</p>
                </div>
              </div>
            )}
            {entry.schoolWork && (
              <div className="flex gap-4">
                <Briefcase className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold text-muted-foreground mb-1">Occupied By</h4>
                  <p className="text-xl font-display">{entry.schoolWork}</p>
                </div>
              </div>
            )}
          </section>

          {entry.answers.length > 0 && (
            <section className="fade-in space-y-20">
              {entry.answers.map((ans) => (
                <div key={ans.id} className="group">
                  <h3 className="text-2xl md:text-3xl font-display text-muted-foreground/60 mb-6 leading-tight italic">
                    {ans.question.text}
                  </h3>
                  <p className="text-xl md:text-2xl text-foreground leading-relaxed whitespace-pre-wrap font-light">
                    {ans.text}
                  </p>
                </div>
              ))}
            </section>
          )}

          {entry.trips.length > 0 && (
            <section className="fade-in border-t border-border/20 pt-20">
              <div className="flex items-center gap-4 text-muted-foreground mb-12">
                <MapPin className="w-8 h-8" />
                <h2 className="text-3xl font-display uppercase tracking-[0.2em]">Travels</h2>
              </div>
              <div className="space-y-24">
                {entry.trips.map(trip => (
                  <div key={trip.id} className="space-y-8">
                    <div>
                      <h4 className="text-4xl font-display text-foreground mb-2">{trip.place}</h4>
                      {trip.datesDesc && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium uppercase tracking-widest">
                          <Calendar className="w-4 h-4" /> {trip.datesDesc}
                        </div>
                      )}
                    </div>
                    
                    {trip.photoUrls && trip.photoUrls.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {trip.photoUrls.map((url, i) => (
                          <div key={i} className={`rounded-2xl overflow-hidden museum-shadow ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
                            <img src={url} className="w-full h-full object-cover aspect-square hover:scale-105 transition-transform duration-700" />
                          </div>
                        ))}
                      </div>
                    )}

                    {trip.description && (
                      <p className="text-xl text-foreground/80 leading-relaxed font-light max-w-2xl">{trip.description}</p>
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
