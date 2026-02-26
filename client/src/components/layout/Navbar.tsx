import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useUser, useUpdateUser } from "@/hooks/use-user";
import { useQuestions, useCreateQuestion, useDeleteQuestion } from "@/hooks/use-questions";
import { MOCK_USER_ID } from "@/lib/constants";
import { User as UserIcon, Settings, Calendar, Plus, Trash2, X, Download, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export function Navbar() {
  const [location] = useLocation();
  const [showProfile, setShowProfile] = useState(false);
  const { data: user } = useUser(MOCK_USER_ID);
  const updateUser = useUpdateUser();
  const { data: questions } = useQuestions();
  const createQuestion = useCreateQuestion();
  const deleteQuestion = useDeleteQuestion();

  const [newVal, setNewVal] = useState("");
  const [newQ, setNewQ] = useState("");

  const handleExport = () => {
    const data = JSON.stringify({ user, questions }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronicle-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
  };

  const isHome = location === "/";

  return (
    <>
      <nav className="fixed top-0 inset-x-0 h-20 flex items-center justify-between px-8 bg-background/80 backdrop-blur-md z-40 border-b border-border/50">
        <div className="flex items-center gap-4">
          {!isHome && (
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-full hover:bg-black/5">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <Link href="/" className="text-2xl font-display tracking-tighter hover:text-primary transition-colors">
            Chronicle
          </Link>
        </div>
        <button 
          onClick={() => setShowProfile(true)}
          className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300 shadow-sm"
        >
          <UserIcon className="w-5 h-5" />
        </button>
      </nav>

      {showProfile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-background/40 backdrop-blur-sm" onClick={() => setShowProfile(false)} />
          <div className="relative w-full max-w-md bg-card h-full shadow-2xl border-l border-border p-8 overflow-y-auto slide-in-right">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-display">Profile & Settings</h2>
              <button onClick={() => setShowProfile(false)} className="p-2 hover:bg-secondary rounded-full transition-colors"><X /></button>
            </div>

            <div className="space-y-12">
              {/* Personal Info */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 text-muted-foreground mb-2">
                  <Settings className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-widest font-bold">Identity</span>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-muted-foreground mb-1">Birthday</label>
                    <input 
                      type="date" 
                      value={user?.birthday ? format(new Date(user.birthday), 'yyyy-MM-dd') : ''} 
                      onChange={e => updateUser.mutate({ id: MOCK_USER_ID, updates: { birthday: new Date(e.target.value) } })}
                      className="w-full bg-secondary rounded-xl p-3 outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-1">Starting Year</label>
                    <input 
                      type="number" 
                      value={user?.startingYear || ''} 
                      onChange={e => updateUser.mutate({ id: MOCK_USER_ID, updates: { startingYear: Number(e.target.value) } })}
                      className="w-full bg-secondary rounded-xl p-3 outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
              </section>

              {/* Values Management */}
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-muted-foreground mb-2">
                  <Plus className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-widest font-bold">Personal Values</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {user?.valuesList?.map(v => (
                    <div key={v} className="bg-secondary px-3 py-1 rounded-full text-xs flex items-center gap-2">
                      {v}
                      <button onClick={() => updateUser.mutate({ id: MOCK_USER_ID, updates: { valuesList: user.valuesList!.filter(val => val !== v) } })} className="hover:text-destructive"><X className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input placeholder="Add value..." value={newVal} onChange={e => setNewVal(e.target.value)} className="flex-1 bg-secondary rounded-xl px-3 py-2 text-sm" />
                  <button onClick={() => { if(newVal){ updateUser.mutate({ id: MOCK_USER_ID, updates: { valuesList: [...(user?.valuesList || []), newVal] } }); setNewVal(""); } }} className="p-2 bg-foreground text-background rounded-xl hover:bg-primary transition-colors"><Plus className="w-4 h-4" /></button>
                </div>
              </section>

              {/* Question Bank */}
              <section className="space-y-4">
                <div className="flex items-center gap-3 text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-widest font-bold">Question Bank</span>
                </div>
                <div className="space-y-2">
                  {questions?.filter(q => !q.isCore).map(q => (
                    <div key={q.id} className="flex justify-between items-center text-sm border-b border-border/50 py-2">
                      <span className="line-clamp-1">{q.text}</span>
                      <button onClick={() => deleteQuestion.mutate(q.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input placeholder="Add question..." value={newQ} onChange={e => setNewQ(e.target.value)} className="flex-1 bg-secondary rounded-xl px-3 py-2 text-sm" />
                  <button onClick={() => { if(newQ){ createQuestion.mutate({ text: newQ, isCore: false, frequency: 'monthly' }); setNewQ(""); } }} className="p-2 bg-foreground text-background rounded-xl hover:bg-primary transition-colors"><Plus className="w-4 h-4" /></button>
                </div>
              </section>

              {/* Actions */}
              <section className="pt-6 space-y-4">
                <button onClick={handleExport} className="w-full flex items-center justify-between p-4 bg-secondary rounded-2xl hover:bg-primary hover:text-primary-foreground transition-all">
                  <span className="font-bold text-sm uppercase tracking-widest">Export Data</span>
                  <Download className="w-4 h-4" />
                </button>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
