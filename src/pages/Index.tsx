import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Sparkles, Target, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { extractPdfText, analyzeResume } from "@/lib/resumeAnalyzer";

const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const onFile = (f: File | null) => {
    if (!f) return;
    if (f.type !== "application/pdf") {
      toast({ title: "PDF only", description: "Please upload a PDF resume.", variant: "destructive" });
      return;
    }
    setFile(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    onFile(e.dataTransfer.files?.[0] ?? null);
  }, []);

  const handleAnalyze = async () => {
    if (!file) return toast({ title: "Upload a resume", variant: "destructive" });
    if (jd.trim().length < 30)
      return toast({ title: "Add a job description", description: "Paste the full JD for accurate analysis.", variant: "destructive" });

    setLoading(true);
    try {
      const text = await extractPdfText(file);
      const result = analyzeResume(text, jd);
      sessionStorage.setItem(
        "analysis",
        JSON.stringify({ result, fileName: file.name, jdPreview: jd.slice(0, 200) })
      );
      navigate("/analysis");
    } catch (e) {
      console.error(e);
      toast({ title: "Could not read PDF", description: "Try a different file.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* decorative blurred orbs */}
      <div className="pointer-events-none absolute top-0 -left-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl animate-float" />
      <div className="pointer-events-none absolute top-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-accent/15 blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />

      <header className="border-b border-border/40 glass sticky top-0 z-20">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">ResumeIQ</span>
          </div>
          <span className="text-sm text-muted-foreground hidden sm:block">AI-powered ATS Analyzer</span>
        </div>
      </header>

      <main className="container py-12 md:py-20">
        <section className="text-center max-w-3xl mx-auto mb-14 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Resume Analysis
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-5">
            Land more interviews with an{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">ATS-optimized</span> resume
          </h1>
          <p className="text-lg text-muted-foreground">
            Upload your resume, paste a job description, and get an instant match score, missing keywords, and tailored improvement tips.
          </p>
        </section>

        <Card className="relative max-w-5xl mx-auto p-6 md:p-10 shadow-large border-border/40 bg-gradient-card animate-scale-in rounded-2xl overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Upload */}
            <div>
              <label className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> 1. Upload Resume (PDF)
              </label>
              <label
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                className={`block cursor-pointer rounded-xl border-2 border-dashed transition-smooth p-8 text-center min-h-[260px] flex flex-col items-center justify-center ${
                  dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
                }`}
              >
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <>
                    <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-7 h-7 text-success" />
                    </div>
                    <p className="font-semibold truncate max-w-full">{file.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(file.size / 1024).toFixed(1)} KB · click to replace
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <Upload className="w-7 h-7 text-primary" />
                    </div>
                    <p className="font-semibold">Drop your PDF here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                  </>
                )}
              </label>
            </div>

            {/* JD */}
            <div>
              <label className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" /> 2. Paste Job Description
              </label>
              <Textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste the full job description here — responsibilities, required skills, qualifications..."
                className="min-h-[260px] resize-none bg-background/50"
              />
            </div>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={loading}
            size="lg"
            className="w-full mt-8 h-14 text-base font-semibold bg-gradient-primary hover:opacity-90 shadow-glow transition-smooth"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analyzing...</>
            ) : (
              <><Sparkles className="w-5 h-5 mr-2" /> Analyze My Resume</>
            )}
          </Button>
        </Card>

        <section className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto mt-12">
          {[
            { icon: Target, title: "ATS Match Score", desc: "Instant 0–100 score showing how well you match." },
            { icon: Sparkles, title: "Missing Keywords", desc: "See exactly which terms recruiters search for." },
            { icon: CheckCircle2, title: "Smart Suggestions", desc: "Tailored tips to upgrade your resume fast." },
          ].map((f, i) => (
            <Card key={i} className="p-6 glass border-border/40 card-hover rounded-2xl">
              <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
};

export default Index;
