import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useEntry, useCreateEntry, useUpdateEntry } from "@/hooks/use-entries";
import { useQuestions, useSaveAnswer } from "@/hooks/use-questions";
import { useCreateTrip, useDeleteTrip } from "@/hooks/use-trips";
import { getMonthName, CORE_VALUES, MOCK_USER_ID } from "@/lib/constants";
import { RefreshCw, Save, Trash2, Plus, ArrowRight } from "lucide-react";
import type { Question } from "@shared/schema";

export default function EditEntry() {
  const [, params] = useRoute("/entry/:year/:month/edit");
  const [, setLocation] = useLocation();
  const year = Number(params?.year);
  const month = Number(params?.month);

  const { data: existingEntry, isLoading: isLoadingEntry } = useEntry(year, month);
  const { data: questions, isLoading: isLoadingQuestions } = useQuestions();
  
  const createEntry = useCreateEntry();
  const updateEntry = useUpdateEntry();
  const saveAnswer = useSaveAnswer();
  const createTrip = useCreateTrip();
  const deleteTrip = useDeleteTrip();

  // Local State
  const [topPhotoUrl, setTopPhotoUrl] = useState<string>("");
  const [primaryValue, setPrimaryValue] = useState<string>("");
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // New Trip State
  const [showTripForm, setShowTripForm] = useState(false);
  const [newTrip, setNewTrip] = useState({ place: "", datesDesc: "", description: "" });

  // Initialize state from existing entry
  useEffect(() => {
    if (existingEntry) {
      setTopPhotoUrl(existingEntry.topPhotoUrl || "");
      setPrimaryValue(existingEntry.primaryValue || "");
      
      const initialAnswers: Record<number, string> = {};
      existingEntry.answers.forEach(a => {
        initialAnswers[a.questionId] = a.text;
      });
      setAnswers(initialAnswers);
    }
  }, [existingEntry]);

  // Setup initial dynamic questions
  useEffect(() => {
    if (questions && activeQuestions.length === 0) {
      if (existingEntry && existingEntry.answers.length > 0) {
        // If we have an existing entry with answers, use those questions
        const answeredQuestionIds = existingEntry.answers.map(a => a.questionId);
        const entryQuestions = questions.filter(q => answeredQuestionIds.includes(q.id));
        
        // Add core questions if missing
        const coreQuestions = questions.filter(q => q.isCore && !answeredQuestionIds.includes(q.id));
        setActiveQuestions([...coreQuestions, ...entryQuestions]);
      } else {
        // Fresh entry: All core + 2 random rotating
        const core = questions.filter(q => q.isCore);
        const rotating = questions.filter(q => !q.isCore);
        const randomRotating = [...rotating].sort(() => 0.5 - Math.random()).slice(0, 2);
        setActiveQuestions([...core, ...randomRotating]);
      }
    }
  }, [questions, existingEntry, activeQuestions.length]);

  const handleSwapQuestion = (questionIdToSwap: number) => {
    if (!questions) return;
    const rotating = questions.filter(q => !q.isCore && !activeQuestions.find(aq => aq.id === q.id));
    if (rotating.length === 0) return; // No more questions to swap to
    
    const newQuestion = rotating[Math.floor(Math.random() * rotating.length)];
    setActiveQuestions(prev => prev.map(q => q.id === questionIdToSwap ? newQuestion : q));
    
    // Clear answer for swapped out question
    setAnswers(prev => {
      const next = { ...prev };
      delete next[questionIdToSwap];
      return next;
    });
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    
    try {
      let entryId = existingEntry?.id;
      
      if (!entryId) {
        const result = await createEntry.mutateAsync({
          userId: MOCK_USER_ID,
          year,
          month,
          topPhotoUrl,
          primaryValue,
        });
        entryId = result.id;
      } else {
        await updateEntry.mutateAsync({
          id: entryId,
          topPhotoUrl,
          primaryValue,
        });
      }

      // Save all non-empty answers
      const answerPromises = activeQuestions.map(q => {
        const text = answers[q.id];
        if (text && text.trim()) {
          return saveAnswer.mutateAsync({
            entryId: entryId as number,
            questionId: q.id,
            text,
          });
        }
      });
      await Promise.all(answerPromises.filter(Boolean));

      setLocation(`/entry/${year}/${month}`);
    } catch (err) {
      console.error(err);
      alert("Failed to save entry");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTrip = async () => {
    if (!existingEntry?.id) {
      alert("Please save the entry first before adding trips.");
      return;
    }
    if (!newTrip.place) return;
    
    try {
      await createTrip.mutateAsync({
        entryId: existingEntry.id,
        ...newTrip,
        photoUrls: [] // Could enhance with trip photo uploads later
      });
      setNewTrip({ place: "", datesDesc: "", description: "" });
      setShowTripForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoadingEntry || isLoadingQuestions) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <PageTransition className="pb-32 pt-24">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-6">
        <header className="mb-12 text-center fade-in">
          <h1 className="text-4xl md:text-5xl font-display text-foreground mb-4">
            Document {getMonthName(month)} {year}
          </h1>
          <p className="text-muted-foreground text-lg">Take your time. This is for you.</p>
        </header>

        <div className="space-y-16">
          {/* Section 1: Visual Anchor */}
          <section className="fade-in" style={{ animationDelay: "0.1s" }}>
            <h2 className="text-2xl font-display mb-6">The Anchor Photo</h2>
            <ImageUpload 
              value={topPhotoUrl} 
              onChange={setTopPhotoUrl} 
              label="Upload the defining photo of this month"
            />
          </section>

          {/* Section 2: Theme */}
          <section className="fade-in" style={{ animationDelay: "0.2s" }}>
            <h2 className="text-2xl font-display mb-6">Defining Value</h2>
            <p className="text-muted-foreground mb-4 text-sm">If this month had a central theme or virtue, what was it?</p>
            <div className="flex flex-wrap gap-3">
              {CORE_VALUES.map(v => (
                <button
                  key={v}
                  onClick={() => setPrimaryValue(v === primaryValue ? "" : v)}
                  className={`px-4 py-2 rounded-full border text-sm transition-all duration-200 ${
                    v === primaryValue 
                      ? "bg-foreground text-background border-foreground museum-shadow" 
                      : "bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </section>

          {/* Section 3: Questions */}
          <section className="fade-in" style={{ animationDelay: "0.3s" }}>
            <h2 className="text-2xl font-display mb-6">Reflections</h2>
            <div className="space-y-10">
              {activeQuestions.map((q) => (
                <div key={q.id} className="relative group">
                  <div className="flex items-start justify-between mb-3 gap-4">
                    <label className="text-lg font-medium text-foreground">{q.text}</label>
                    {!q.isCore && (
                      <button 
                        onClick={() => handleSwapQuestion(q.id)}
                        className="text-muted-foreground hover:text-primary flex items-center gap-1 text-sm bg-secondary px-3 py-1 rounded-full transition-colors shrink-0"
                        title="Swap question"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span className="hidden sm:inline">Swap</span>
                      </button>
                    )}
                  </div>
                  <textarea
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Write as much or as little as you want..."
                    className="w-full bg-transparent border-b-2 border-border/50 focus:border-primary outline-none transition-colors resize-none py-2 text-foreground/90 text-lg leading-relaxed placeholder:text-muted-foreground/40"
                    rows={answers[q.id] ? Math.max(3, answers[q.id].split('\n').length + 1) : 3}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Trips */}
          {existingEntry?.id && (
            <section className="fade-in" style={{ animationDelay: "0.4s" }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-display">Trips & Travels</h2>
                <button 
                  onClick={() => setShowTripForm(true)}
                  className="text-primary hover:text-primary/80 flex items-center gap-1 font-medium"
                >
                  <Plus className="w-4 h-4" /> Add Trip
                </button>
              </div>

              {existingEntry.trips?.length > 0 && (
                <div className="space-y-4 mb-6">
                  {existingEntry.trips.map(trip => (
                    <div key={trip.id} className="bg-secondary/30 p-6 rounded-2xl flex justify-between items-start">
                      <div>
                        <h4 className="font-display text-xl">{trip.place}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{trip.datesDesc}</p>
                        <p className="text-foreground/80">{trip.description}</p>
                      </div>
                      <button 
                        onClick={() => deleteTrip.mutate(trip.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {showTripForm && (
                <div className="bg-card border border-border p-6 rounded-2xl museum-shadow">
                  <div className="space-y-4">
                    <input 
                      placeholder="Where did you go? (e.g. Kyoto, Japan)" 
                      value={newTrip.place}
                      onChange={e => setNewTrip({...newTrip, place: e.target.value})}
                      className="w-full bg-transparent border-b border-border py-2 text-lg focus:outline-none focus:border-primary"
                    />
                    <input 
                      placeholder="When? (e.g. Mid-October weekend)" 
                      value={newTrip.datesDesc}
                      onChange={e => setNewTrip({...newTrip, datesDesc: e.target.value})}
                      className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary"
                    />
                    <textarea 
                      placeholder="A short memory from this trip..." 
                      value={newTrip.description}
                      onChange={e => setNewTrip({...newTrip, description: e.target.value})}
                      className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary resize-none"
                      rows={2}
                    />
                    <div className="flex justify-end gap-3 pt-2">
                      <button onClick={() => setShowTripForm(false)} className="px-4 py-2 text-muted-foreground hover:text-foreground">Cancel</button>
                      <button onClick={handleAddTrip} className="px-6 py-2 bg-foreground text-background rounded-full hover:bg-primary transition-colors">Save Trip</button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Action Footer */}
          <div className="fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-background via-background to-transparent pointer-events-none flex justify-center pb-8 z-40">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="pointer-events-auto flex items-center gap-2 px-10 py-4 bg-foreground text-background rounded-full font-medium shadow-2xl hover:-translate-y-1 hover:shadow-xl hover:bg-primary transition-all duration-300 disabled:opacity-50 disabled:transform-none"
            >
              {isSaving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {isSaving ? "Saving..." : "Seal the Capsule"}
            </button>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
