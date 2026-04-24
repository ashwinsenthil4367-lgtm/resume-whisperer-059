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
    <div className="min-h-screen bg-background bg-gradient-mesh">
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/60 sticky top-0 z-10">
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
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Analysis Results</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <FileText className="w-4 h-4" /> {fileName}
          </p>
        </div>

        {/* Top row */}
        <div className="grid md:grid-cols-3 gap-5 mb-6">
          <Card className="md:col-span-1 p-8 flex flex-col items-center justify-center bg-gradient-card border-border/50 shadow-elegant animate-scale-in">
            <ScoreCircle score={result.score} />
            <Badge className={`mt-5 ${verdict.bg} ${verdict.tone} hover:${verdict.bg} border-0 font-semibold px-3 py-1`}>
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
          <Card className="p-6 bg-gradient-card border-border/50 shadow-soft">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
              <h2 className="font-semibold">Matched Keywords</h2>
              <span className="text-sm text-muted-foreground ml-auto">{result.matchedKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.matchedKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">No matches found.</p>
              )}
              {result.matchedKeywords.map((k) => (
                <Badge key={k} variant="secondary" className="bg-success/10 text-success hover:bg-success/15 border-0">
                  {k}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card border-border/50 shadow-soft">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-4 h-4 text-destructive" />
              </div>
              <h2 className="font-semibold">Missing Keywords</h2>
              <span className="text-sm text-muted-foreground ml-auto">{result.missingKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.length === 0 && (
                <p className="text-sm text-muted-foreground">Great — nothing missing!</p>
              )}
              {result.missingKeywords.map((k) => (
                <Badge key={k} variant="outline" className="border-destructive/30 text-destructive">
                  {k}
                </Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Sections + Suggestions */}
        <div className="grid md:grid-cols-5 gap-5">
          <Card className="md:col-span-2 p-6 bg-gradient-card border-border/50 shadow-soft">
            <h2 className="font-semibold mb-4">Resume Sections</h2>
            <ul className="space-y-3">
              {result.sectionsFound.map((s) => (
                <li key={s.name} className="flex items-center justify-between text-sm">
                  <span>{s.name}</span>
                  {s.present ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground" />
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="md:col-span-3 p-6 bg-gradient-card border-border/50 shadow-soft">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-primary" />
              </div>
              <h2 className="font-semibold">Improvement Suggestions</h2>
            </div>
            <ul className="space-y-3">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-primary text-primary-foreground text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="mt-10 text-center">
          <Button
            size="lg"
            onClick={() => nav("/")}
            className="bg-gradient-primary hover:opacity-90 shadow-glow"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Analyze Another Resume
          </Button>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, accent }: { icon: any; label: string; value: any; accent?: boolean }) => (
  <Card className="p-5 bg-gradient-card border-border/50 shadow-soft hover:shadow-elegant transition-smooth">
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${accent ? "bg-gradient-primary" : "bg-muted"}`}>
      <Icon className={`w-4 h-4 ${accent ? "text-primary-foreground" : "text-muted-foreground"}`} />
    </div>
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-xs text-muted-foreground mt-1">{label}</p>
  </Card>
);

export default Analysis;
