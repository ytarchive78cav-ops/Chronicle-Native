import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { useEntries } from "@/hooks/use-entries";
import { useYearlyReview, useSaveYearlyReview } from "@/hooks/use-reviews";
import { getMonthName, MOCK_USER_ID } from "@/lib/constants";
import { Sparkles, Save, ArrowLeft } from "lucide-react";

export default function YearlyReview() {
  const [, params] = useRoute("/year/:year");
  const year = Number(params?.year);

  const { data: entries, isLoading: loadingEntries } = useEntries(year);
  const { data: review, isLoading: loadingReview } = useYearlyReview(year);
  const saveReview = useSaveYearlyReview();

  const [formData, setFormData] = useState({
    title: "",
    favoriteMonth: "",
    favoriteMonthReason: "",
    intention: "",
    lessonsLearned: ""
  });

  useEffect(() => {
    if (review) {
      setFormData({
        title: review.title || "",
        favoriteMonth: review.favoriteMonth ? review.favoriteMonth.toString() : "",
        favoriteMonthReason: review.favoriteMonthReason || "",
        intention: review.intention || "",
        lessonsLearned: review.lessonsLearned || ""
      });
    }
  }, [review]);

  // Aggregate stats
  const valueCounts = entries?.reduce((acc, curr) => {
    if (curr.primaryValue) {
      acc[curr.primaryValue] = (acc[curr.primaryValue] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);
  
  const sortedValues = valueCounts ? Object.entries(valueCounts).sort((a, b) => b[1] - a[1]) : [];
  
  const isYearComplete = entries?.length === 12;

  const handleSave = async () => {
    await saveReview.mutateAsync({
      userId: MOCK_USER_ID,
      year,
      title: formData.title,
      favoriteMonth: formData.favoriteMonth ? Number(formData.favoriteMonth) : undefined,
      favoriteMonthReason: formData.favoriteMonthReason,
      intention: formData.intention,
      lessonsLearned: formData.lessonsLearned
    });
  };

  if (loadingEntries || loadingReview) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>;

  if (!isYearComplete && entries && entries.length > 0) {
    return (
      <PageTransition className="pb-32 pt-24">
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 text-center py-20">
          <h1 className="text-4xl font-display mb-4">Yearly Review Locked</h1>
          <p className="text-muted-foreground mb-8 text-lg">
            Complete all 12 months of {year} to unlock your full year reflection hub.
            Currently {entries.length}/12 months finished.
          </p>
          <Link href="/" className="px-8 py-3 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors inline-block">
            Return to Timeline
          </Link>
        </main>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="pb-32 pt-24">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-6">
        <header className="mb-16 text-center fade-in">
          <p className="text-primary tracking-widest uppercase font-semibold text-sm mb-4 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" /> Year in Review
          </p>
          <h1 className="text-5xl md:text-7xl font-display text-foreground mb-6">
            {year}
          </h1>
          {formData.title && (
            <p className="text-2xl text-muted-foreground font-display italic">"{formData.title}"</p>
          )}
        </header>

        {/* Stats Section */}
        {entries && entries.length > 0 && (
          <section className="mb-20 fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="bg-secondary/40 rounded-3xl p-8 md:p-12 text-center museum-shadow">
              <h3 className="text-sm uppercase tracking-widest text-muted-foreground mb-8">Themes of your year</h3>
              <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                {sortedValues.length > 0 ? sortedValues.map(([value, count], i) => (
                  <div key={value} className="text-center">
                    <div className={`text-2xl md:text-4xl font-display ${i === 0 ? 'text-primary' : 'text-foreground'}`}>
                      {value}
                    </div>
                    <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">
                      {count} {count === 1 ? 'Month' : 'Months'}
                    </div>
                  </div>
                )) : (
                  <p className="text-muted-foreground">No themes recorded yet.</p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Reflection Form */}
        <section className="space-y-12 fade-in" style={{ animationDelay: "0.2s" }}>
          
          <div className="space-y-4">
            <label className="block text-2xl font-display text-foreground">Name this chapter</label>
            <p className="text-muted-foreground text-sm mb-2">If this year was a book, what would the title be?</p>
            <input 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-transparent border-b-2 border-border/50 focus:border-primary py-3 text-2xl outline-none transition-colors font-display text-foreground/90"
              placeholder="e.g. The Year of Quiet Growth"
            />
          </div>

          <div className="space-y-4">
            <label className="block text-2xl font-display text-foreground">Favorite Month</label>
            <div className="flex gap-4 mb-4">
              <select 
                value={formData.favoriteMonth}
                onChange={e => setFormData({...formData, favoriteMonth: e.target.value})}
                className="bg-secondary text-foreground py-2 px-4 rounded-lg outline-none focus:ring-2 focus:ring-primary border-none museum-shadow cursor-pointer"
              >
                <option value="">Select a month...</option>
                {entries?.map(e => (
                  <option key={e.month} value={e.month}>{getMonthName(e.month)}</option>
                ))}
              </select>
            </div>
            {formData.favoriteMonth && (
              <textarea 
                value={formData.favoriteMonthReason}
                onChange={e => setFormData({...formData, favoriteMonthReason: e.target.value})}
                placeholder="Why did this month stand out?"
                className="w-full bg-transparent border-b-2 border-border/50 focus:border-primary py-2 text-lg outline-none transition-colors resize-none text-foreground/80 leading-relaxed font-light"
                rows={3}
              />
            )}
          </div>

          <div className="space-y-4">
            <label className="block text-2xl font-display text-foreground">Lessons Learned</label>
            <textarea 
              value={formData.lessonsLearned}
              onChange={e => setFormData({...formData, lessonsLearned: e.target.value})}
              placeholder="What did this year teach you?"
              className="w-full bg-transparent border-b-2 border-border/50 focus:border-primary py-2 text-lg outline-none transition-colors resize-none text-foreground/80 leading-relaxed font-light"
              rows={4}
            />
          </div>

          <div className="space-y-4">
            <label className="block text-2xl font-display text-foreground">Intention for next year</label>
            <textarea 
              value={formData.intention}
              onChange={e => setFormData({...formData, intention: e.target.value})}
              placeholder="How do you want to move forward?"
              className="w-full bg-transparent border-b-2 border-border/50 focus:border-primary py-2 text-lg outline-none transition-colors resize-none text-foreground/80 leading-relaxed font-light"
              rows={3}
            />
          </div>

          <div className="pt-10 flex justify-end">
            <button 
              onClick={handleSave}
              disabled={saveReview.isPending}
              className="flex items-center gap-2 px-10 py-4 bg-foreground text-background rounded-full font-medium hover:-translate-y-1 hover:shadow-xl hover:bg-primary transition-all duration-300 disabled:opacity-50"
            >
              {saveReview.isPending ? <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"/> : <Save className="w-5 h-5" />}
              Save Review
            </button>
          </div>
        </section>

      </main>
    </PageTransition>
  );
}
