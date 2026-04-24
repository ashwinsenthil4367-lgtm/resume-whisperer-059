import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Lightbulb, FileText, Target, TrendingUp, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreCircle } from "@/components/ScoreCircle";
import type { AnalysisResult } from "@/lib/resumeAnalyzer";

interface Stored {
  result: AnalysisResult;
  fileName: string;
  jdPreview: string;
}

const Analysis = () => {
  const nav = useNavigate();
  const [data, setData] = useState<Stored | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("analysis");
    if (!raw) { nav("/"); return; }
    setData(JSON.parse(raw));
  }, [nav]);

  if (!data) return null;
  const { result, fileName } = data;

  const verdict =
    result.score >= 75 ? { label: "Strong Match", tone: "text-success", bg: "bg-success/15" }
    : result.score >= 50 ? { label: "Moderate Match", tone: "text-warning", bg: "bg-warning/15" }
    : { label: "Needs Work", tone: "text-destructive", bg: "bg-destructive/15" };

  return (
    <div className="min-h-screen relative overflow-hidden bg-dashboard">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[36rem] h-[36rem] rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-40 w-[32rem] h-[32rem] rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] rounded-full bg-primary-glow/15 blur-3xl" />

      <header className="relative border-b border-white/40 backdrop-blur-xl bg-white/60 sticky top-0 z-20">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg font-display">ResumeIQ</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => nav("/")} className="rounded-xl">
            <ArrowLeft className="w-4 h-4 mr-1" /> New Analysis
          </Button>
        </div>
      </header>

      <main className="relative container py-12 max-w-6xl">
        {/* Title */}
        <div className="mb-10 text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-white/60 text-primary text-xs font-semibold mb-4 uppercase tracking-[0.2em] shadow-soft">
            <Sparkles className="w-3 h-3" /> Report Ready
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-3 font-display tracking-tight bg-gradient-hero bg-clip-text text-transparent">
            Analysis Dashboard
          </h1>
          <p className="text-muted-foreground flex items-center justify-center gap-2 text-sm">
            <FileText className="w-4 h-4" /> {fileName}
          </p>
        </div>

        {/* Hero ATS Score - centered */}
        <div className="flex justify-center mb-8 animate-scale-in">
          <Card className="relative w-full max-w-md p-10 flex flex-col items-center justify-center bg-white border-0 rounded-3xl shadow-[0_20px_60px_-15px_rgba(15,23,42,0.15)] hover:shadow-[0_30px_80px_-20px_rgba(15,23,42,0.25)] transition-all duration-500 hover:-translate-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground mb-6">Overall ATS Score</p>
            <ScoreCircle score={result.score} />
            <Badge className={`mt-8 ${verdict.bg} ${verdict.tone} hover:${verdict.bg} border-0 font-semibold px-5 py-2 text-sm rounded-full`}>
              {verdict.label}
            </Badge>
          </Card>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
          <StatCard icon={Target} label="Keywords Matched" value={`${result.matchedKeywords.length}/${result.totalJdKeywords}`} accent />
          <StatCard icon={XCircle} label="Missing Keywords" value={result.missingKeywords.length} tone="destructive" />
          <StatCard icon={FileText} label="Resume Words" value={result.resumeWordCount} />
          <StatCard icon={TrendingUp} label="JD Words" value={result.jdWordCount} />
        </div>

        {/* Keywords */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="p-7 bg-white border-0 rounded-3xl shadow-[0_15px_50px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_25px_60px_-15px_rgba(34,197,94,0.25)] hover:-translate-y-1 transition-all duration-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-success/15 flex items-center justify-center ring-1 ring-success/30">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <h2 className="font-bold font-display text-lg">Matched Keywords</h2>
                <p className="text-xs text-muted-foreground">Found in your resume</p>
              </div>
              <span className="ml-auto text-3xl font-bold font-display text-success tabular-nums">{result.matchedKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.matchedKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">No matches found.</p>
              )}
              {result.matchedKeywords.map((k) => (
                <Badge
                  key={k}
                  className="bg-success text-white hover:bg-success/90 border-0 font-medium rounded-full px-3.5 py-1.5 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-5px_hsl(var(--success)/0.5)]"
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {k}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-7 bg-white border-0 rounded-3xl shadow-[0_15px_50px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_25px_60px_-15px_rgba(239,68,68,0.25)] hover:-translate-y-1 transition-all duration-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-destructive/15 flex items-center justify-center ring-1 ring-destructive/30">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="font-bold font-display text-lg">Missing Keywords</h2>
                <p className="text-xs text-muted-foreground">Add these to your resume</p>
              </div>
              <span className="ml-auto text-3xl font-bold font-display text-destructive tabular-nums">{result.missingKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">Great — nothing missing!</p>
              )}
              {result.missingKeywords.map((k) => (
                <Badge
                  key={k}
                  className="bg-destructive text-white hover:bg-destructive/90 border-0 font-medium rounded-full px-3.5 py-1.5 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-5px_hsl(var(--destructive)/0.5)]"
                >
                  <XCircle className="w-3 h-3 mr-1" /> {k}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Sections + Suggestions */}
        <div className="grid md:grid-cols-5 gap-6">
          <Card className="md:col-span-2 p-7 bg-white border-0 rounded-3xl shadow-[0_15px_50px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_25px_60px_-15px_rgba(15,23,42,0.18)] hover:-translate-y-1 transition-all duration-500">
            <h2 className="font-bold mb-5 font-display text-lg">Resume Sections</h2>
            <ul className="space-y-3">
              {result.sectionsFound.map((s) => (
                <li key={s.name} className="flex items-center justify-between text-sm py-2 border-b border-border/40 last:border-0">
                  <span className="font-medium">{s.name}</span>
                  {s.present ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Found
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                      <XCircle className="w-3 h-3" /> Missing
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="md:col-span-3 p-7 bg-white border-0 rounded-3xl shadow-[0_15px_50px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_25px_60px_-15px_rgba(99,102,241,0.2)] hover:-translate-y-1 transition-all duration-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-primary/15 flex items-center justify-center ring-1 ring-primary/20">
                <Lightbulb className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-bold font-display text-lg">Improvement Suggestions</h2>
            </div>
            <ul className="space-y-4">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-primary text-primary-foreground text-xs font-bold flex items-center justify-center mt-0.5 shadow-glow">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Button
            size="lg"
            onClick={() => nav("/")}
            className="bg-gradient-primary hover:opacity-90 shadow-glow h-12 px-8 rounded-xl text-base font-semibold transition-all hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Analyze Another Resume
          </Button>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, accent, tone }: { icon: any; label: string; value: any; accent?: boolean; tone?: "destructive" }) => (
  <Card className="p-6 bg-white border-0 rounded-3xl shadow-[0_15px_40px_-15px_rgba(15,23,42,0.12)] hover:shadow-[0_25px_50px_-15px_rgba(15,23,42,0.2)] hover:-translate-y-1 transition-all duration-500">
    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${
      accent ? "bg-gradient-primary shadow-glow" :
      tone === "destructive" ? "bg-destructive/15 ring-1 ring-destructive/30" :
      "bg-muted"
    }`}>
      <Icon className={`w-5 h-5 ${
        accent ? "text-primary-foreground" :
        tone === "destructive" ? "text-destructive" :
        "text-muted-foreground"
      }`} />
    </div>
    <p className="text-3xl font-bold font-display tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground mt-1 font-medium">{label}</p>
  </Card>
);

export default Analysis;
