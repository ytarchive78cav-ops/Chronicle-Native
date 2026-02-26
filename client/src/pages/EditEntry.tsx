import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useEntry, useCreateEntry, useUpdateEntry, useEntries } from "@/hooks/use-entries";
import { useQuestions, useSaveAnswer } from "@/hooks/use-questions";
import { useCreateTrip, useUpdateTrip, useDeleteTrip } from "@/hooks/use-trips";
import { useUser } from "@/hooks/use-user";
import { getMonthName, MOCK_USER_ID } from "@/lib/constants";
import { RefreshCw, Save, Trash2, Plus, Edit2, X, Image as ImageIcon } from "lucide-react";
import type { Question, Trip } from "@shared/schema";

export default function EditEntry() {
  const [, params] = useRoute("/entry/:year/:month/edit");
  const [, setLocation] = useLocation();
  const year = Number(params?.year);
  const month = Number(params?.month);

  const { data: existingEntry, isLoading: isLoadingEntry } = useEntry(year, month);
  const { data: allEntries } = useEntries();
  const { data: questions, isLoading: isLoadingQuestions } = useQuestions();
  const { data: user } = useUser(MOCK_USER_ID);
  
  const createEntry = useCreateEntry();
  const updateEntry = useUpdateEntry();
  const saveAnswer = useSaveAnswer();
  const createTrip = useCreateTrip();
  const updateTrip = useUpdateTrip();
  const deleteTrip = useDeleteTrip();

  // Local State
  const [topPhotoUrl, setTopPhotoUrl] = useState<string>("");
  const [primaryValue, setPrimaryValue] = useState<string>("");
  const [livingLocation, setLivingLocation] = useState<string>("");
  const [schoolWork, setSchoolWork] = useState<string>("");
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Trip Form State
  const [editingTripId, setEditingTripId] = useState<number | null>(null);
  const [showTripForm, setShowTripForm] = useState(false);
  const [tripFormData, setTripFormData] = useState({ place: "", datesDesc: "", description: "", photoUrls: [] as string[] });

  // Initialize state from existing entry or previous month
  useEffect(() => {
    if (existingEntry) {
      setTopPhotoUrl(existingEntry.topPhotoUrl || "");
      setPrimaryValue(existingEntry.primaryValue || "");
      setLivingLocation(existingEntry.livingLocation || "");
      setSchoolWork(existingEntry.schoolWork || "");
      
      const initialAnswers: Record<number, string> = {};
      existingEntry.answers.forEach(a => {
        initialAnswers[a.questionId] = a.text;
      });
      setAnswers(initialAnswers);
    } else if (allEntries && allEntries.length > 0) {
      // Auto-populate from most recent previous entry
      const sorted = [...allEntries].sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
      const last = sorted[0];
      if (last) {
        setLivingLocation(last.livingLocation || "");
        setSchoolWork(last.schoolWork || "");
      }
    }
  }, [existingEntry, allEntries]);

  // Setup initial dynamic questions
  useEffect(() => {
    if (questions && activeQuestions.length === 0) {
      if (existingEntry && existingEntry.answers.length > 0) {
        const answeredQuestionIds = existingEntry.answers.map(a => a.questionId);
        const entryQuestions = questions.filter(q => answeredQuestionIds.includes(q.id));
        const coreQuestions = questions.filter(q => q.isCore && !answeredQuestionIds.includes(q.id));
        setActiveQuestions([...coreQuestions, ...entryQuestions]);
      } else {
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
    if (rotating.length === 0) return;
    
    const newQuestion = rotating[Math.floor(Math.random() * rotating.length)];
    setActiveQuestions(prev => prev.map(q => q.id === questionIdToSwap ? newQuestion : q));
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
      
      const payload = {
        userId: MOCK_USER_ID,
        year,
        month,
        topPhotoUrl,
        primaryValue,
        livingLocation,
        schoolWork
      };

      if (!entryId) {
        const result = await createEntry.mutateAsync(payload);
        entryId = result.id;
      } else {
        await updateEntry.mutateAsync({ id: entryId, ...payload });
      }

      const answerPromises = activeQuestions.map(q => {
        const text = answers[q.id];
        if (text !== undefined) {
          return saveAnswer.mutateAsync({
            entryId: entryId as number,
            questionId: q.id,
            text: text.trim() || "",
          });
        }
      });
      await Promise.all(answerPromises.filter(Boolean));

      setLocation(`/entry/${year}/${month}`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const openTripForm = (trip?: Trip) => {
    if (trip) {
      setEditingTripId(trip.id);
      setTripFormData({ place: trip.place, datesDesc: trip.datesDesc || "", description: trip.description || "", photoUrls: trip.photoUrls || [] });
    } else {
      setEditingTripId(null);
      setTripFormData({ place: "", datesDesc: "", description: "", photoUrls: [] });
    }
    setShowTripForm(true);
  };

  const handleSaveTrip = async () => {
    if (!existingEntry?.id || !tripFormData.place) return;
    
    try {
      if (editingTripId) {
        await updateTrip.mutateAsync({ id: editingTripId, ...tripFormData });
      } else {
        await createTrip.mutateAsync({ entryId: existingEntry.id, ...tripFormData });
      }
      setShowTripForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoadingEntry || isLoadingQuestions) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  const availableValues = user?.valuesList || ["Gratitude", "Growth", "Connection", "Health", "Creativity", "Purpose"];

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
          <section className="fade-in">
            <h2 className="text-2xl font-display mb-6">The Anchor Photo</h2>
            <ImageUpload value={topPhotoUrl} onChange={setTopPhotoUrl} label="Upload the defining photo of this month" />
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-in">
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">Living Location</label>
              <input 
                value={livingLocation}
                onChange={e => setLivingLocation(e.target.value)}
                className="w-full bg-transparent border-b border-border py-2 focus:border-primary outline-none"
                placeholder="Where were you based?"
              />
            </div>
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">School / Work</label>
              <input 
                value={schoolWork}
                onChange={e => setSchoolWork(e.target.value)}
                className="w-full bg-transparent border-b border-border py-2 focus:border-primary outline-none"
                placeholder="What occupied your time?"
              />
            </div>
          </section>

          <section className="fade-in">
            <h2 className="text-2xl font-display mb-6">Defining Value</h2>
            <div className="flex flex-wrap gap-3">
              {availableValues.map(v => (
                <button
                  key={v}
                  onClick={() => setPrimaryValue(v === primaryValue ? "" : v)}
                  className={`px-4 py-2 rounded-full border text-sm transition-all duration-200 ${
                    v === primaryValue ? "bg-foreground text-background border-foreground shadow-lg" : "bg-background text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </section>

          <section className="fade-in space-y-12">
            <h2 className="text-2xl font-display mb-2">Reflections</h2>
            {activeQuestions.map((q) => (
              <div key={q.id} className="relative group">
                <div className="flex items-start justify-between mb-3 gap-4">
                  <label className="text-lg font-medium text-foreground">{q.text}</label>
                  {!q.isCore && (
                    <button onClick={() => handleSwapQuestion(q.id)} className="text-muted-foreground hover:text-primary flex items-center gap-1 text-xs bg-secondary px-3 py-1 rounded-full transition-colors shrink-0">
                      <RefreshCw className="w-3 h-3" /> Swap
                    </button>
                  )}
                </div>
                <textarea
                  value={answers[q.id] || ""}
                  onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  className="w-full bg-transparent border-b-2 border-border/20 focus:border-primary outline-none transition-colors resize-none py-2 text-foreground/90 text-lg leading-relaxed"
                  rows={3}
                  placeholder="Share your thoughts..."
                />
              </div>
            ))}
          </section>

          {existingEntry?.id && (
            <section className="fade-in">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display">Trips & Travels</h2>
                <button onClick={() => openTripForm()} className="text-primary flex items-center gap-2 font-medium">
                  <Plus className="w-4 h-4" /> Add Trip
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {existingEntry.trips?.map(trip => (
                  <div key={trip.id} className="bg-secondary/20 p-6 rounded-2xl group relative">
                    <div className="flex justify-between mb-4">
                      <div>
                        <h4 className="text-xl font-display">{trip.place}</h4>
                        <p className="text-sm text-muted-foreground">{trip.datesDesc}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => openTripForm(trip)} className="p-2 text-muted-foreground hover:text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteTrip.mutate(trip.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <p className="text-foreground/80 leading-relaxed mb-4">{trip.description}</p>
                    {trip.photoUrls && trip.photoUrls.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {trip.photoUrls.map((url, i) => (
                          <img key={i} src={url} className="h-20 w-20 object-cover rounded-lg shadow-sm" />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {showTripForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
                  <div className="bg-card w-full max-w-lg p-8 rounded-3xl border border-border shadow-2xl space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-2xl font-display">{editingTripId ? "Edit Trip" : "New Trip"}</h3>
                      <button onClick={() => setShowTripForm(false)} className="text-muted-foreground hover:text-foreground"><X /></button>
                    </div>
                    <input placeholder="Destination" value={tripFormData.place} onChange={e => setTripFormData({...tripFormData, place: e.target.value})} className="w-full bg-transparent border-b border-border py-2 text-lg outline-none focus:border-primary" />
                    <input placeholder="Dates" value={tripFormData.datesDesc} onChange={e => setTripFormData({...tripFormData, datesDesc: e.target.value})} className="w-full bg-transparent border-b border-border py-2 outline-none focus:border-primary" />
                    <textarea placeholder="The story..." value={tripFormData.description} onChange={e => setTripFormData({...tripFormData, description: e.target.value})} className="w-full bg-transparent border-b border-border py-2 outline-none focus:border-primary resize-none" rows={3} />
                    
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-3">Photos (1-6)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {tripFormData.photoUrls.map((url, i) => (
                          <div key={i} className="relative aspect-square rounded-lg overflow-hidden group">
                            <img src={url} className="w-full h-full object-cover" />
                            <button onClick={() => setTripFormData(prev => ({ ...prev, photoUrls: prev.photoUrls.filter((_, idx) => idx !== i) }))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                          </div>
                        ))}
                        {tripFormData.photoUrls.length < 6 && (
                          <label className="aspect-square border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                            <Plus className="w-6 h-6 text-muted-foreground" />
                            <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const formData = new FormData();
                              formData.append('file', file);
                              const res = await fetch('/api/upload', { method: 'POST', body: formData });
                              const data = await res.json();
                              setTripFormData(prev => ({ ...prev, photoUrls: [...prev.photoUrls, data.url] }));
                            }} />
                          </label>
                        )}
                      </div>
                    </div>

                    <button onClick={handleSaveTrip} className="w-full py-4 bg-foreground text-background rounded-full font-bold hover:bg-primary transition-all">Save Trip Details</button>
                  </div>
                </div>
              )}
            </section>
          )}

          <div className="fixed bottom-8 inset-x-0 flex justify-center z-40">
            <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 px-10 py-4 bg-foreground text-background rounded-full font-medium shadow-2xl hover:-translate-y-1 hover:bg-primary transition-all">
              {isSaving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {isSaving ? "Sealing..." : "Seal the Capsule"}
            </button>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
