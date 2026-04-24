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
    result.score >= 75 ? { label: "Strong Match", tone: "text-success", bg: "bg-success/10" }
    : result.score >= 50 ? { label: "Moderate Match", tone: "text-warning", bg: "bg-warning/10" }
    : { label: "Needs Work", tone: "text-destructive", bg: "bg-destructive/10" };

  return (
    <div className="min-h-screen relative">
      <div className="pointer-events-none absolute top-0 -left-24 w-96 h-96 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute top-60 -right-24 w-[28rem] h-[28rem] rounded-full bg-accent/10 blur-3xl" />

      <header className="border-b border-border/40 glass sticky top-0 z-20">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">ResumeIQ</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => nav("/")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> New Analysis
          </Button>
        </div>
      </header>

      <main className="container py-10 max-w-6xl">
        <div className="mb-8 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 uppercase tracking-wider">
            <Sparkles className="w-3 h-3" /> Report Ready
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2 font-display">Analysis Results</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <FileText className="w-4 h-4" /> {fileName}
          </p>
        </div>

        {/* Top row */}
        <div className="grid md:grid-cols-3 gap-5 mb-6">
          <Card className="md:col-span-1 p-8 flex flex-col items-center justify-center bg-gradient-card border-border/40 shadow-large rounded-2xl animate-scale-in card-hover">
            <ScoreCircle score={result.score} />
            <Badge className={`mt-6 ${verdict.bg} ${verdict.tone} hover:${verdict.bg} border-0 font-semibold px-4 py-1.5 text-sm rounded-full`}>
              {verdict.label}
            </Badge>
          </Card>

          <div className="md:col-span-2 grid grid-cols-2 gap-5">
            <StatCard icon={Target} label="Keywords Matched" value={`${result.matchedKeywords.length}/${result.totalJdKeywords}`} accent />
            <StatCard icon={XCircle} label="Missing Keywords" value={result.missingKeywords.length} />
            <StatCard icon={FileText} label="Resume Words" value={result.resumeWordCount} />
            <StatCard icon={TrendingUp} label="JD Words" value={result.jdWordCount} />
          </div>
        </div>

        {/* Keywords */}
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          <Card className="p-6 bg-gradient-card border-border/40 shadow-soft rounded-2xl card-hover">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-success/15 flex items-center justify-center ring-1 ring-success/20">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <h2 className="font-semibold font-display">Matched Keywords</h2>
                <p className="text-xs text-muted-foreground">Found in your resume</p>
              </div>
              <span className="ml-auto text-2xl font-bold text-success tabular-nums">{result.matchedKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.matchedKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">No matches found.</p>
              )}
              {result.matchedKeywords.map((k) => (
                <Badge
                  key={k}
                  className="bg-success/10 text-success hover:bg-success/20 border border-success/20 font-medium rounded-full px-3 py-1 transition-all hover:-translate-y-0.5 hover:shadow-soft"
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {k}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card border-border/40 shadow-soft rounded-2xl card-hover">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-destructive/15 flex items-center justify-center ring-1 ring-destructive/20">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="font-semibold font-display">Missing Keywords</h2>
                <p className="text-xs text-muted-foreground">Add these to your resume</p>
              </div>
              <span className="ml-auto text-2xl font-bold text-destructive tabular-nums">{result.missingKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">Great — nothing missing!</p>
              )}
              {result.missingKeywords.map((k) => (
                <Badge
                  key={k}
                  className="bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20 font-medium rounded-full px-3 py-1 transition-all hover:-translate-y-0.5 hover:shadow-soft"
                >
                  <XCircle className="w-3 h-3 mr-1" /> {k}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Sections + Suggestions */}
        <div className="grid md:grid-cols-5 gap-5">
          <Card className="md:col-span-2 p-6 bg-gradient-card border-border/40 shadow-soft rounded-2xl card-hover">
            <h2 className="font-semibold mb-4 font-display">Resume Sections</h2>
            <ul className="space-y-3">
              {result.sectionsFound.map((s) => (
                <li key={s.name} className="flex items-center justify-between text-sm py-1.5 border-b border-border/40 last:border-0">
                  <span className="font-medium">{s.name}</span>
                  {s.present ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Found
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      <XCircle className="w-3 h-3" /> Missing
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="md:col-span-3 p-6 bg-gradient-card border-border/40 shadow-soft rounded-2xl card-hover">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center ring-1 ring-primary/20">
                <Lightbulb className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-semibold font-display">Improvement Suggestions</h2>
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

const StatCard = ({ icon: Icon, label, value, accent }: { icon: any; label: string; value: any; accent?: boolean }) => (
  <Card className="p-5 bg-gradient-card border-border/40 shadow-soft rounded-2xl card-hover">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accent ? "bg-gradient-primary shadow-glow" : "bg-muted"}`}>
      <Icon className={`w-5 h-5 ${accent ? "text-primary-foreground" : "text-muted-foreground"}`} />
    </div>
    <p className="text-3xl font-bold font-display tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground mt-1 font-medium">{label}</p>
  </Card>
);

export default Analysis;
