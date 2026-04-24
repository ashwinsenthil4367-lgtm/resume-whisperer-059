import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it: any) => it.str).join(" ") + "\n";
  }
  return text;
}

const STOP_WORDS = new Set([
  "the","a","an","and","or","but","is","are","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","could","should","may",
  "might","must","shall","can","need","of","in","on","at","to","for","with",
  "by","from","up","about","into","through","during","before","after","above",
  "below","between","under","over","this","that","these","those","i","me","my",
  "we","our","you","your","he","she","it","they","them","their","what","which",
  "who","whom","whose","when","where","why","how","all","each","every","both",
  "few","more","most","other","some","such","no","not","only","own","same","so",
  "than","too","very","just","than","then","now","also","as","if","because",
  "while","work","working","worked","experience","using","used","use","new",
  "year","years","including","include","includes","ability","strong","good",
  "excellent","required","preferred","plus","etc","across","within","via",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function extractKeywords(text: string): Map<string, number> {
  const tokens = tokenize(text);
  const freq = new Map<string, number>();
  for (const t of tokens) freq.set(t, (freq.get(t) || 0) + 1);
  // bigrams for skill phrases
  const words = text.toLowerCase().split(/\s+/);
  for (let i = 0; i < words.length - 1; i++) {
    const bg = `${words[i]} ${words[i + 1]}`.replace(/[^a-z0-9+#.\s-]/g, "").trim();
    if (bg.split(" ").every((w) => w.length > 2 && !STOP_WORDS.has(w))) {
      freq.set(bg, (freq.get(bg) || 0) + 1);
    }
  }
  return freq;
}

export interface AnalysisResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  totalJdKeywords: number;
  resumeWordCount: number;
  jdWordCount: number;
  suggestions: string[];
  sectionsFound: { name: string; present: boolean }[];
}

const COMMON_SECTIONS = [
  { name: "Contact Info", patterns: [/email|@|phone|linkedin/i] },
  { name: "Summary / Objective", patterns: [/summary|objective|profile/i] },
  { name: "Experience", patterns: [/experience|employment|work history/i] },
  { name: "Education", patterns: [/education|degree|university|bachelor|master/i] },
  { name: "Skills", patterns: [/skills|technologies|technical/i] },
  { name: "Projects", patterns: [/projects|portfolio/i] },
];

export function analyzeResume(resumeText: string, jdText: string): AnalysisResult {
  const resumeLower = resumeText.toLowerCase();
  const jdKeywords = extractKeywords(jdText);

  // Rank JD keywords by frequency (most important first)
  const sortedJdKeywords = Array.from(jdKeywords.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40)
    .map(([k]) => k);

  const matched: string[] = [];
  const missing: string[] = [];
  for (const kw of sortedJdKeywords) {
    if (resumeLower.includes(kw)) matched.push(kw);
    else missing.push(kw);
  }

  const score = sortedJdKeywords.length
    ? Math.round((matched.length / sortedJdKeywords.length) * 100)
    : 0;

  const sectionsFound = COMMON_SECTIONS.map((s) => ({
    name: s.name,
    present: s.patterns.some((p) => p.test(resumeText)),
  }));

  const resumeWordCount = resumeText.trim().split(/\s+/).length;
  const jdWordCount = jdText.trim().split(/\s+/).length;

  const suggestions: string[] = [];
  if (score < 50)
    suggestions.push("Your resume aligns weakly with the job description. Add the missing keywords naturally inside your experience or skills sections.");
  else if (score < 75)
    suggestions.push("Decent alignment. Strengthen impact by weaving more of the missing keywords into your bullet points.");
  else
    suggestions.push("Excellent keyword alignment! Polish bullet points with quantified achievements (numbers, %, $).");

  if (missing.length > 0)
    suggestions.push(`Consider integrating these top missing terms: ${missing.slice(0, 8).join(", ")}.`);

  if (resumeWordCount < 250)
    suggestions.push("Your resume looks short. Aim for 400–800 words to give recruiters enough context.");
  if (resumeWordCount > 1200)
    suggestions.push("Resume is quite long. Tighten bullets and trim older or less relevant roles.");

  const missingSections = sectionsFound.filter((s) => !s.present).map((s) => s.name);
  if (missingSections.length)
    suggestions.push(`Add or label these standard sections clearly: ${missingSections.join(", ")}.`);

  if (!/\d/.test(resumeText))
    suggestions.push("Add quantifiable metrics (e.g., 'increased revenue by 30%', 'led team of 8').");

  suggestions.push("Use a clean, single-column layout — most ATS systems struggle with tables and graphics.");

  return {
    score,
    matchedKeywords: matched,
    missingKeywords: missing,
    totalJdKeywords: sortedJdKeywords.length,
    resumeWordCount,
    jdWordCount,
    suggestions,
    sectionsFound,
  };
}
