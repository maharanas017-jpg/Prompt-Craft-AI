import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Terminal,
  Play,
  RotateCcw,
  Copy,
  Download,
  ExternalLink,
  History,
  Trash2,
  FileCode,
  Layout,
  RefreshCw,
  Plus,
  Compass,
  ArrowRight,
  Info,
  Check,
  AlertCircle,
  HelpCircle,
  Cpu,
  Shield,
  Mail,
  User,
  Globe,
  X,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AppVersion {
  timestamp: number;
  prompt: string;
  code: string;
}

interface SavedProject {
  id: string;
  title: string;
  originalPrompt: string;
  versions: AppVersion[];
  currentVersionIndex: number;
  updatedAt: number;
}

const STARTER_TEMPLATES = [
  {
    title: "Vintage Pomodoro Timer",
    icon: "⏱️",
    prompt: "A beautiful retro warm-themed Pomodoro Clock. It should have a clean minimalist wooden/sand color palette, sound alarm using HTML5 Audio Synthesis (synthetic beep), circular radial progress ring, custom session/break duration settings, daily task log with local storage, and high-quality aesthetic styling.",
    category: "Utility",
    color: "from-amber-500/20 to-orange-500/10"
  },
  {
    title: "Retro Brick-Breaker Game",
    icon: "🧱",
    prompt: "An arcade style retro Brick-Breaker HTML5 canvas game. Complete with sleek neon graphics, interactive paddle (supports mouse and keyboard controls), scoring system, lives, multiple levels with different brick patterns, power-ups (wider paddle, multi-ball), sound effects using Web Audio API synthesis, and an instant game over/win overlay restart button.",
    category: "Game",
    color: "from-purple-500/20 to-pink-500/10"
  },
  {
    title: "Glassmorphism UI Generator",
    icon: "🧪",
    prompt: "An interactive CSS glassmorphism designer. Users can tweak blur intensity, transparency, background color, shadow size, and border radius using sliders. Include a responsive live card template that updates instantly, multiple background template patterns to test the transparency, and a clean 'Copy CSS' button.",
    category: "Developer Tool",
    color: "from-blue-500/20 to-indigo-500/10"
  },
  {
    title: "Mood Tracker & Journal",
    icon: "📊",
    prompt: "A modern visual mood logging app. Users can select their daily mood (5 levels represented by custom styled animated faces), write a short journal entry, add custom tags (e.g., #productive, #sleep, #fitness), view a clean calendar visualization of mood history, see simple statistics/charts, and save entries securely to localStorage.",
    category: "Lifestyle",
    color: "from-emerald-500/20 to-teal-500/10"
  }
];

const LOADING_STEPS = [
  "Formulating application structure...",
  "Integrating Tailwind utility classes...",
  "Designing highly polished UI elements...",
  "Writing interactive JavaScript event handlers...",
  "Applying responsive grid layout variables...",
  "Injecting HTML5 synthesis and audio engines...",
  "Assembling self-contained sandbox bundle...",
  "Finalizing rendering variables..."
];

function AdBanner() {
  const iframeHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: transparent;
            overflow: hidden;
          }
        </style>
      </head>
      <body>
        <script type="text/javascript">
          atOptions = {
            'key' : '5646e56d66553bb75d82e532b35661fd',
            'format' : 'iframe',
            'height' : 50,
            'width' : 320,
            'params' : {}
          };
        </script>
        <script type="text/javascript" src="https://www.highperformanceformat.com/5646e56d66553bb75d82e532b35661fd/invoke.js"></script>
      </body>
    </html>
  `;

  return (
    <div className="flex flex-col items-center justify-center p-3.5 bg-[#0e1424] rounded-2xl border border-slate-800/80 my-3 shadow-md shadow-black/25 shrink-0">
      <span className="text-[9px] font-mono tracking-widest uppercase text-slate-500 mb-1.5 font-bold">Sponsored Partner</span>
      <div className="w-[320px] h-[50px] overflow-hidden rounded bg-black/40 flex items-center justify-center border border-slate-800/60 shadow-inner">
        <iframe
          srcDoc={iframeHtml}
          width="320"
          height="50"
          scrolling="no"
          frameBorder="0"
          className="border-none overflow-hidden"
          title="Advertisement"
        />
      </div>
    </div>
  );
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("gemini-3.5-flash");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Active generation state
  const [activeCode, setActiveCode] = useState<string>("");
  const [activePrompt, setActivePrompt] = useState<string>("");
  const [activeVersions, setActiveVersions] = useState<AppVersion[]>([]);
  const [currentVersionIndex, setCurrentVersionIndex] = useState<number>(-1);
  const [projectId, setProjectId] = useState<string | null>(null);

  // Refinement prompt state
  const [refinePrompt, setRefinePrompt] = useState("");

  // Tabs: 'preview' | 'code' | 'guide'
  const [activeTab, setActiveTab] = useState<"preview" | "code" | "guide">("preview");

  // UI helpers
  const [copied, setCopied] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Info Modal (About / Privacy / Support)
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState<"about" | "privacy" | "contact">("about");

  // Load saved projects on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("promptcraft_projects");
      if (stored) {
        setSavedProjects(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load saved projects", e);
    }
  }, []);

  // Save projects on update
  const saveProjectsToLocalStorage = (updated: SavedProject[]) => {
    setSavedProjects(updated);
    localStorage.setItem("promptcraft_projects", JSON.stringify(updated));
  };

  // Rotate loading steps while generating
  useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Utility to handle copying code
  const handleCopyCode = () => {
    if (!activeCode) return;
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Utility to download code
  const handleDownloadCode = () => {
    if (!activeCode) return;
    const blob = new Blob([activeCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const cleanTitle = activePrompt
      ? activePrompt
          .substring(0, 30)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      : "generated-app";
    a.download = `${cleanTitle || "web-app"}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Utility to open iframe in a full new tab
  const handleOpenFullscreen = () => {
    if (!activeCode) return;
    const blob = new Blob([activeCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  // Trigger main generation
  const handleGenerate = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToUse = customPrompt || prompt;
    if (!promptToUse.trim()) return;

    setLoading(true);
    setError(null);
    setActiveTab("preview");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptToUse,
          model: model,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to generate application.");
      }

      const generatedHTML = data.html;

      // Create a new version
      const newVersion: AppVersion = {
        timestamp: Date.now(),
        prompt: promptToUse,
        code: generatedHTML,
      };

      const newId = Date.now().toString();
      const projectTitle = promptToUse.substring(0, 40) + (promptToUse.length > 40 ? "..." : "");

      const newProject: SavedProject = {
        id: newId,
        title: projectTitle,
        originalPrompt: promptToUse,
        versions: [newVersion],
        currentVersionIndex: 0,
        updatedAt: Date.now(),
      };

      // Add to state and save
      const updatedList = [newProject, ...savedProjects];
      saveProjectsToLocalStorage(updatedList);

      // Set as active
      setProjectId(newId);
      setActiveCode(generatedHTML);
      setActivePrompt(promptToUse);
      setActiveVersions([newVersion]);
      setCurrentVersionIndex(0);
      setPrompt(""); // Clear main prompt
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during generation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger refinement
  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinePrompt.trim() || !activeCode || !projectId) return;

    setLoading(true);
    setError(null);
    setActiveTab("preview");

    try {
      const response = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: refinePrompt,
          originalCode: activeCode,
          originalPrompt: activePrompt,
          model: model,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to apply changes.");
      }

      const updatedHTML = data.html;

      // Create new version
      const newVersion: AppVersion = {
        timestamp: Date.now(),
        prompt: refinePrompt,
        code: updatedHTML,
      };

      // Update project in list
      const updatedProjects = savedProjects.map((p) => {
        if (p.id === projectId) {
          const versions = [...p.versions.slice(0, p.currentVersionIndex + 1), newVersion];
          return {
            ...p,
            versions,
            currentVersionIndex: versions.length - 1,
            updatedAt: Date.now(),
          };
        }
        return p;
      });

      saveProjectsToLocalStorage(updatedProjects);

      // Set active
      const matchingProj = updatedProjects.find((p) => p.id === projectId);
      if (matchingProj) {
        setActiveCode(updatedHTML);
        setActiveVersions(matchingProj.versions);
        setCurrentVersionIndex(matchingProj.versions.length - 1);
      }

      setRefinePrompt(""); // clear input
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to apply edits. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Switch versions
  const handleSelectVersion = (index: number) => {
    if (!projectId) return;

    const updatedProjects = savedProjects.map((p) => {
      if (p.id === projectId) {
        return {
          ...p,
          currentVersionIndex: index,
        };
      }
      return p;
    });

    saveProjectsToLocalStorage(updatedProjects);
    setCurrentVersionIndex(index);
    setActiveCode(activeVersions[index].code);
  };

  // Load a saved project
  const handleLoadProject = (project: SavedProject) => {
    setProjectId(project.id);
    setActivePrompt(project.originalPrompt);
    setActiveVersions(project.versions);
    setCurrentVersionIndex(project.currentVersionIndex);
    setActiveCode(project.versions[project.currentVersionIndex].code);
    setError(null);
    setActiveTab("preview");
  };

  // Delete a project
  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedProjects.filter((p) => p.id !== id);
    saveProjectsToLocalStorage(updated);

    if (projectId === id) {
      setProjectId(null);
      setActiveCode("");
      setActivePrompt("");
      setActiveVersions([]);
      setCurrentVersionIndex(-1);
    }
    setShowDeleteConfirm(null);
  };

  // Start new workspace
  const handleNewProject = () => {
    setProjectId(null);
    setActiveCode("");
    setActivePrompt("");
    setActiveVersions([]);
    setCurrentVersionIndex(-1);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-indigo-600/40 selection:text-white overflow-hidden relative">
      
      {/* Decorative Grid and Ambient Lights */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.18),rgba(255,255,255,0))] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none z-0" />

      {/* Top Banner / Navbar */}
      <header className="border-b border-slate-800/80 bg-[#0c1221]/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between shrink-0 z-10 shadow-lg shadow-black/30">
        <div className="flex items-center gap-3.5">
          <div className="p-2 bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center border border-indigo-400/20">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
                PromptCraft AI
              </h1>
              <span className="text-[10px] bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full font-bold font-mono border border-indigo-500/30">
                PRO v2.0
              </span>
            </div>
            <p className="text-xs text-slate-400/90 font-medium">Generate & refine professional apps and responsive layouts in seconds</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Top Menu Links */}
          <div className="hidden md:flex items-center gap-4 mr-2">
            <button
              onClick={() => {
                setInfoModalTab("about");
                setShowInfoModal(true);
              }}
              className="text-xs text-slate-400 hover:text-white font-medium transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              onClick={() => {
                setInfoModalTab("privacy");
                setShowInfoModal(true);
              }}
              className="text-xs text-slate-400 hover:text-white font-medium transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => {
                setInfoModalTab("contact");
                setShowInfoModal(true);
              }}
              className="text-xs text-slate-400 hover:text-white font-medium transition-colors cursor-pointer"
            >
              Contact Support
            </button>
          </div>

          {/* Model selection */}
          <div className="hidden sm:flex items-center gap-1 bg-[#141d30] p-1 rounded-xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setModel("gemini-3.5-flash")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                model === "gemini-3.5-flash"
                  ? "bg-indigo-600 text-white shadow-md border border-indigo-400/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Gemini 3.5 Flash
            </button>
            <button
              onClick={() => setModel("gemini-3.1-pro-preview")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                model === "gemini-3.1-pro-preview"
                  ? "bg-purple-600/80 text-white shadow-md border border-purple-400/30"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Requires Paid Model Flow"
            >
              <Cpu className="w-3.5 h-3.5 text-purple-300" />
              Gemini 3.1 Pro
            </button>
          </div>

          {projectId && (
            <button
              onClick={handleNewProject}
              className="bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-indigo-950"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden z-10">
        
        {/* Left Side: Sidebar Panel (Controls, Prompts, Presets) */}
        <div className="w-[450px] border-r border-slate-800/80 bg-[#0a0f1b]/70 backdrop-blur-md flex flex-col shrink-0 overflow-y-auto overflow-x-hidden p-6 gap-6 scrollbar-thin scrollbar-thumb-slate-800">
          
          {/* Section 1: Create an App (Main input) */}
          <div className="flex flex-col gap-3">
            <h2 className="text-xs font-bold tracking-wider uppercase text-indigo-400 font-mono flex items-center gap-2">
              <Compass className="w-4 h-4" />
              1. Prompt Your App
            </h2>

            <form onSubmit={handleGenerate} className="flex flex-col gap-4 bg-[#11192b]/80 p-5 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500" />
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">What kind of application do you want to build?</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your app with features, actions, look-and-feel... e.g. A gorgeous retro space invaders game using canvas..."
                  className="w-full h-36 bg-[#090e19] text-sm text-slate-100 rounded-xl p-3.5 border border-slate-800 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 placeholder-slate-500 leading-relaxed transition-all shadow-inner resize-none"
                  disabled={loading}
                />
              </div>

              {/* Mobile Model Selection Fallback */}
              <div className="sm:hidden flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400">Select Model:</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-[#090e19] text-xs text-slate-200 border border-slate-800 p-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all cursor-pointer disabled:cursor-not-allowed border border-indigo-400/20"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Sparkles className="w-4 h-4 text-white" />
                )}
                Generate Interactive App
              </button>
            </form>
          </div>

          {/* Section 2: Iterative Refinement chat (Only visible when code is generated) */}
          {activeCode && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-3 border-t border-slate-800/80 pt-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold tracking-wider uppercase text-purple-400 font-mono flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  2. Refine & Iterate
                </h2>
                
                {/* Version History Quick Selector */}
                {activeVersions.length > 1 && (
                  <div className="flex items-center gap-1 bg-[#151f33] px-2.5 py-1 rounded-lg border border-slate-800 text-xs shadow-inner">
                    <span className="text-slate-400 font-mono font-semibold">v{currentVersionIndex + 1}/{activeVersions.length}</span>
                    <button
                      disabled={currentVersionIndex === 0}
                      onClick={() => handleSelectVersion(currentVersionIndex - 1)}
                      className="text-slate-400 hover:text-white disabled:text-slate-600 text-xs px-1.5 transition-colors cursor-pointer"
                      title="Undo/Rollback"
                    >
                      ◀
                    </button>
                    <button
                      disabled={currentVersionIndex === activeVersions.length - 1}
                      onClick={() => handleSelectVersion(currentVersionIndex + 1)}
                      className="text-slate-400 hover:text-white disabled:text-slate-600 text-xs px-1.5 transition-colors cursor-pointer"
                      title="Redo"
                    >
                      ▶
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleRefine} className="flex flex-col gap-4 bg-[#11192b]/80 p-5 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 to-indigo-500" />
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2">Want any modifications, styles or additions?</label>
                  <textarea
                    value={refinePrompt}
                    onChange={(e) => setRefinePrompt(e.target.value)}
                    placeholder="e.g. Change color theme to deep neon crimson, add high-scores list or add sound effects..."
                    className="w-full h-24 bg-[#090e19] text-sm text-slate-100 rounded-xl p-3.5 border border-slate-800 focus:outline-none focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/30 placeholder-slate-500 leading-relaxed transition-all shadow-inner resize-none"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !refinePrompt.trim()}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-800 disabled:text-slate-500 text-white py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-purple-400/20 shadow-md shadow-purple-950/25"
                >
                  {loading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-white fill-current" />
                  )}
                  Apply Refinement Edits
                </button>
              </form>
            </motion.div>
          )}

          {/* Section 3: Starter templates (Only visible if not actively working on something) */}
          {!activeCode && (
            <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-6">
              <h2 className="text-xs font-bold tracking-wider uppercase text-emerald-400 font-mono flex items-center gap-2">
                <Compass className="w-4 h-4" />
                Curated Blueprints
              </h2>
              <div className="grid grid-cols-2 gap-3.5">
                {STARTER_TEMPLATES.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setPrompt(item.prompt);
                      handleGenerate(undefined, item.prompt);
                    }}
                    className={`p-4 rounded-2xl border border-slate-800/80 bg-[#101726]/40 hover:bg-[#101726]/80 hover:border-slate-700 text-left transition-all group flex flex-col justify-between h-40 relative overflow-hidden cursor-pointer shadow-lg`}
                  >
                    <div className="flex flex-col gap-1.5 z-10">
                      <span className="text-2xl">{item.icon}</span>
                      <span className="font-bold text-xs text-slate-100 tracking-tight group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[9px] bg-slate-800/90 text-slate-300 py-0.5 px-2.5 rounded-full w-max z-10 uppercase font-mono font-bold tracking-wider border border-slate-700">
                      {item.category}
                    </span>
                    {/* Glowing effect */}
                    <div className="absolute right-0 bottom-0 w-20 h-20 bg-indigo-500/5 blur-2xl group-hover:bg-indigo-500/15 transition-all rounded-full" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: History of Projects */}
          {savedProjects.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-6 mt-auto">
              <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400 font-mono flex items-center gap-2">
                <History className="w-4 h-4" />
                Creations Vault ({savedProjects.length})
              </h2>

              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-slate-800">
                {savedProjects.map((p) => {
                  const isActive = p.id === projectId;
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleLoadProject(p)}
                      className={`group flex items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isActive
                          ? "bg-indigo-500/10 border-indigo-500/40 shadow-md shadow-indigo-950/20"
                          : "bg-[#111828]/40 border-slate-800 hover:border-slate-700 hover:bg-[#111828]/80"
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`p-2 rounded-lg border ${isActive ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" : "bg-slate-800/60 text-slate-400 border-slate-700/60"}`}>
                          <Layout className="w-3.5 h-3.5" />
                        </div>
                        <div className="overflow-hidden">
                          <h3 className={`text-xs font-bold truncate ${isActive ? "text-indigo-300" : "text-slate-200"}`}>
                            {p.title}
                          </h3>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5 font-medium">
                            {new Date(p.updatedAt).toLocaleDateString()} • {p.versions.length} {p.versions.length === 1 ? "edition" : "editions"}
                          </p>
                        </div>
                      </div>

                      {showDeleteConfirm === p.id ? (
                        <div className="flex items-center gap-1 z-20 shrink-0">
                          <button
                            onClick={(e) => handleDeleteProject(p.id, e)}
                            className="p-1 bg-red-600 hover:bg-red-700 rounded-lg text-white text-[10px] font-bold px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDeleteConfirm(null);
                            }}
                            className="p-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 text-[10px] px-1.5 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowDeleteConfirm(p.id);
                          }}
                          className="text-slate-500 hover:text-red-400 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-slate-800 shrink-0 cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sponsored Ad Banner */}
          <AdBanner />

        </div>

        {/* Right Side: Visual Sandbox / Code Inspection Panel */}
        <div className="flex-1 bg-[#05080f] flex flex-col overflow-hidden relative">
          
          {/* Workspace Controls & Tabs */}
          <div className="border-b border-slate-800/80 bg-[#0c1221]/80 px-6 py-3.5 flex items-center justify-between shrink-0 z-10">
            <div className="flex items-center gap-1.5 bg-[#101726]/80 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab("preview")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "preview"
                    ? "bg-[#1e293b] text-white shadow-md border border-slate-700"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layout className="w-3.5 h-3.5 text-indigo-400" />
                Live Preview
              </button>
              <button
                onClick={() => setActiveTab("code")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "code"
                    ? "bg-[#1e293b] text-white shadow-md border border-slate-700"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-purple-400" />
                Inspect Code
              </button>
              <button
                onClick={() => setActiveTab("guide")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === "guide"
                    ? "bg-[#1e293b] text-white shadow-md border border-slate-700"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Info className="w-3.5 h-3.5 text-emerald-400" />
                Free Hosting Guide
              </button>
            </div>

            {/* Quick Actions (Only active if code is available) */}
            <div className="flex items-center gap-2">
              {activeCode && (
                <>
                  <button
                    onClick={handleCopyCode}
                    className="p-2 bg-[#121929] hover:bg-[#1b263e] text-slate-200 border border-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    title="Copy HTML to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleDownloadCode}
                    className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    title="Download self-contained HTML file"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Download App</span>
                  </button>

                  <button
                    onClick={handleOpenFullscreen}
                    className="p-2 bg-[#121929] hover:bg-[#1b263e] text-slate-200 border border-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    title="Open app in a new full-screen tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    <span>Fullscreen</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Sandbox Area Wrapper */}
          <div className="flex-1 p-6 relative overflow-hidden flex flex-col justify-center items-center">
            
            {/* Loading Overlay */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#060a12]/98 backdrop-blur-xl z-40 flex flex-col items-center justify-center p-8 text-center"
                >
                  <div className="relative mb-6">
                    {/* Ring animation */}
                    <div className="w-20 h-20 rounded-full border-[5px] border-indigo-500/10 border-t-indigo-500 animate-spin" />
                    <Sparkles className="w-7 h-7 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
                  </div>

                  <h3 className="text-xl font-extrabold text-white mb-2 tracking-tight">PromptCraft is crafting your vision...</h3>
                  
                  {/* Rotating step progress message */}
                  <motion.p
                    key={loadingStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="text-xs font-mono text-indigo-300 font-semibold uppercase tracking-wider"
                  >
                    {LOADING_STEPS[loadingStep]}
                  </motion.p>

                  <div className="w-72 bg-slate-900 h-2 rounded-full mt-6 overflow-hidden relative border border-slate-800">
                    <motion.div
                      className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 rounded-full"
                      animate={{
                        left: ["-100%", "100%"],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.2,
                        ease: "easeInOut",
                      }}
                      style={{ width: "60%" }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Message */}
            {error && (
              <div className="absolute top-6 left-6 right-6 z-30 bg-red-950/90 backdrop-blur-xl border border-red-500/40 text-red-100 p-5 rounded-2xl flex items-start gap-3.5 shadow-2xl">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white">Generation Error</h4>
                  <p className="text-xs text-red-200 mt-1 leading-relaxed">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-white text-xs font-bold font-mono px-2 py-1 hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Active Output Area */}
            {activeCode ? (
              <div className="w-full h-full flex-1 rounded-2xl overflow-hidden border border-slate-800 bg-[#080d16] flex flex-col shadow-2xl relative">
                
                {activeTab === "preview" && (
                  <iframe
                    key={currentVersionIndex}
                    srcDoc={activeCode}
                    title="PromptCraft Sandbox"
                    sandbox="allow-scripts allow-modals allow-downloads"
                    className="w-full h-full border-none bg-white rounded-2xl shadow-inner"
                  />
                )}

                {activeTab === "code" && (
                  <div className="w-full h-full bg-[#05080f] p-5 font-mono text-xs overflow-auto flex flex-col scrollbar-thin scrollbar-thumb-slate-800">
                    <div className="flex justify-between border-b border-slate-800 pb-3 mb-4 shrink-0">
                      <span className="text-slate-400 font-mono font-bold flex items-center gap-1.5">
                        <FileCode className="w-4 h-4 text-purple-400" />
                        index.html
                      </span>
                      <button
                        onClick={handleCopyCode}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold tracking-wider uppercase font-mono px-2.5 py-1 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-lg border border-indigo-500/20 transition-all cursor-pointer"
                      >
                        {copied ? "Copied!" : "Copy Full Code"}
                      </button>
                    </div>
                    <pre className="text-emerald-400/90 whitespace-pre leading-relaxed select-all">
                      <code>{activeCode}</code>
                    </pre>
                  </div>
                )}

                {activeTab === "guide" && (
                  <div className="w-full h-full bg-[#05080f] p-6 overflow-y-auto leading-relaxed text-slate-300 font-sans text-sm scrollbar-thin scrollbar-thumb-slate-800">
                    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
                      <div>
                        <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                          🚀 How to Publish Your New Website For Free
                        </h3>
                        <p className="text-slate-400 text-sm">
                          You have successfully generated a fully self-contained HTML single-page application.
                          Because it runs entirely inside the browser using modern CDNs, you can deploy it for **absolutely free** in seconds using any of these simple methods:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="bg-[#0e1424] p-5 rounded-2xl border border-slate-800/80">
                          <h4 className="font-bold text-white text-sm mb-2 flex items-center gap-1.5">
                            ⚡ Netlify Drop (Super Easy)
                          </h4>
                          <ol className="list-decimal list-inside text-xs text-slate-400 space-y-2 leading-relaxed">
                            <li>Click **Download App** in the top bar.</li>
                            <li>Go to <a href="https://app.netlify.com/drop" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">netlify.com/drop</a>.</li>
                            <li>Drag and drop your downloaded HTML file.</li>
                            <li>Your website is live immediately with a free customizable public URL!</li>
                          </ol>
                        </div>

                        <div className="bg-[#0e1424] p-5 rounded-2xl border border-slate-800/80">
                          <h4 className="font-bold text-white text-sm mb-2 flex items-center gap-1.5">
                            🎯 Vercel CLI / Drag (Fast)
                          </h4>
                          <ol className="list-decimal list-inside text-xs text-slate-400 space-y-2 leading-relaxed">
                            <li>Download the HTML file and rename it to `index.html`.</li>
                            <li>Place it in an empty folder on your desktop.</li>
                            <li>Sign up at <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">vercel.com</a>.</li>
                            <li>Deploy the folder directly from Vercel's dashboard to go live instantly.</li>
                          </ol>
                        </div>
                      </div>

                      <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/10">
                        <h4 className="font-bold text-indigo-300 text-sm mb-1.5 flex items-center gap-1.5">
                          💡 Hosting Locally
                        </h4>
                        <p className="text-xs text-indigo-400/90 leading-relaxed">
                          You don't even need internet servers to run your application! You can simply double-click the downloaded `.html` file on your computer, and it will open and function fully in your browser offline. You can also share this file with anyone via WhatsApp, email, or chat!
                        </p>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              /* High-End Ambient Empty State */
              <div className="max-w-md w-full text-center flex flex-col items-center justify-center p-8 relative">
                
                {/* Visual Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative p-4.5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 mb-6 animate-pulse">
                  <Terminal className="w-10 h-10 text-indigo-400" />
                </div>

                <h3 className="text-xl font-extrabold text-white mb-2 relative tracking-tight">Enter a Prompt to Generate</h3>
                <p className="text-sm text-slate-400/90 leading-relaxed mb-6">
                  Write what you want to create in the prompt box or click one of our curated ideas to generate a fully interactive sandboxed application in real-time.
                </p>

                <div className="w-full bg-[#0f1526]/80 border border-slate-800/80 p-5 rounded-2xl text-left space-y-3.5 shadow-xl">
                  <h4 className="text-xs font-bold text-indigo-400 font-mono tracking-wider uppercase">How PromptCraft Works:</h4>
                  <ul className="space-y-3 text-xs text-slate-300/90">
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-500 font-bold">✦</span>
                      <span><strong>Instant Design</strong>: Translates natural language into high-end responsive HTML, Tailwind styling, and interactive component scripts.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-500 font-bold">✦</span>
                      <span><strong>Fully Sandbox-Ready</strong>: Injects rich JavaScript state controls, Canvas rendering engines, or synthetic alarm bells safely.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-500 font-bold">✦</span>
                      <span><strong>Iterative Tuning</strong>: Update backgrounds, fix labels, adjust layouts, or add buttons instantly with refinement prompts.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Footer Area */}
      <footer className="border-t border-slate-900 bg-[#04070d] py-4 px-6 text-center text-[11px] text-slate-500 shrink-0 font-mono flex flex-col sm:flex-row items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-1">
          <span>PromptCraft Studio • Powered by Gemini 3.5 AI Core Engine</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <button
            onClick={() => {
              setInfoModalTab("about");
              setShowInfoModal(true);
            }}
            className="hover:text-white transition-colors cursor-pointer"
          >
            About Us
          </button>
          <span>•</span>
          <button
            onClick={() => {
              setInfoModalTab("privacy");
              setShowInfoModal(true);
            }}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <span>•</span>
          <button
            onClick={() => {
              setInfoModalTab("contact");
              setShowInfoModal(true);
            }}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Contact
          </button>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Sandbox Active
          </span>
          <span>SSL Secure</span>
        </div>
      </footer>

      {/* About & Privacy Policy Modal */}
      <AnimatePresence>
        {showInfoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0b101f] border border-slate-800 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-800 bg-[#0d1426] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-base">PromptCraft AI Directory Info</h3>
                </div>
                <button
                  onClick={() => setShowInfoModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Tabs */}
              <div className="flex border-b border-slate-800 bg-[#0a0e1c] px-6">
                <button
                  onClick={() => setInfoModalTab("about")}
                  className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    infoModalTab === "about"
                      ? "border-indigo-500 text-white"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  About PromptCraft
                </button>
                <button
                  onClick={() => setInfoModalTab("privacy")}
                  className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    infoModalTab === "privacy"
                      ? "border-indigo-500 text-white"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  Privacy Policy
                </button>
                <button
                  onClick={() => setInfoModalTab("contact")}
                  className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    infoModalTab === "contact"
                      ? "border-indigo-500 text-white"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Developer & Support
                </button>
              </div>

              {/* Modal Content Area */}
              <div className="p-6 overflow-y-auto text-sm text-slate-300 leading-relaxed space-y-4 font-sans scrollbar-thin scrollbar-thumb-slate-800">
                
                {infoModalTab === "about" && (
                  <div className="space-y-4">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                      What is PromptCraft AI?
                    </h4>
                    <p>
                      PromptCraft AI is a premium, cutting-edge software platform designed to translate natural language prompts directly into <strong>highly interactive, polished, and fully functional single-page applications or web designs.</strong>
                    </p>
                    <p>
                      By utilizing Google's state-of-the-art Gemini AI technology, PromptCraft AI generates custom sandbox web structures, binds native browser engines, compiles state handlers, and embeds beautiful custom styling in real-time.
                    </p>
                    <div className="bg-[#101729] p-4 rounded-xl border border-slate-800 space-y-2">
                      <h5 className="font-bold text-white text-xs uppercase tracking-wider font-mono text-indigo-400">Key Features:</h5>
                      <ul className="list-disc list-inside text-xs text-slate-400 space-y-1.5">
                        <li>Instant multi-version generation from a single prompt box.</li>
                        <li>Dynamic refinement system allowing live modifications of active apps.</li>
                        <li>Fully reactive web iframe sandbox ensuring optimal execution security.</li>
                        <li>Clean code inspector with zero-dependencies, direct downloads & copies.</li>
                        <li>Easy free hosting instruction manuals for live-publishing.</li>
                      </ul>
                    </div>
                  </div>
                )}

                {infoModalTab === "privacy" && (
                  <div className="space-y-4">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Shield className="w-4 h-4 text-indigo-400" />
                      Privacy & Data Protection Policy
                    </h4>
                    <p className="text-xs text-slate-400 font-mono">Last updated: July 15, 2026</p>
                    <p>
                      At PromptCraft AI, your privacy is our supreme directive. This Privacy Policy details how we handle user-generated text queries, prompts, and compiled code securely.
                    </p>
                    
                    <div className="space-y-3">
                      <h5 className="font-bold text-white text-xs uppercase tracking-wider font-mono text-purple-400">1. Prompt Processing & AI Security</h5>
                      <p className="text-slate-400 text-xs">
                        All prompt entries you provide are transferred securely to the Google Gemini API to compile HTML application codes. We do not sell, distribute, or trace your prompt details outside of technical compilation targets.
                      </p>

                      <h5 className="font-bold text-white text-xs uppercase tracking-wider font-mono text-purple-400">2. Client-Side Local Storage</h5>
                      <p className="text-slate-400 text-xs">
                        To preserve your creative effort without forcing unnecessary server dependencies, PromptCraft AI stores all saved creations directly inside your browser's <strong>localStorage</strong>. Clearing your browser cache or application state may clear your local creations vault.
                      </p>

                      <h5 className="font-bold text-white text-xs uppercase tracking-wider font-mono text-purple-400">3. Contact & Inquiries</h5>
                      <p className="text-slate-400 text-xs">
                        For any questions about data storage, security variables, or code distribution, contact us directly at <span className="text-indigo-400 font-semibold font-mono">maharanas017@gmail.com</span>.
                      </p>
                    </div>
                  </div>
                )}

                {infoModalTab === "contact" && (
                  <div className="space-y-4">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Mail className="w-4 h-4 text-indigo-400" />
                      Contact & Developer Directory
                    </h4>
                    <p>
                      This service is curated and built with extreme engineering precision to bring robust AI coding tools to creators everywhere for free.
                    </p>

                    <div className="bg-[#101729] p-5 rounded-2xl border border-slate-800 space-y-3.5">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-mono uppercase tracking-wider font-bold">Principal Architect</p>
                          <h5 className="font-bold text-white text-sm">maharanas017</h5>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                          <Mail className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-mono uppercase tracking-wider font-bold">Official Support Email</p>
                          <a href="mailto:maharanas017@gmail.com" className="font-semibold text-indigo-300 hover:underline text-sm font-mono">
                            maharanas017@gmail.com
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-mono uppercase tracking-wider font-bold">Workspace Platform</p>
                          <span className="font-semibold text-slate-300 text-sm">
                            Google AI Studio Container Ingress
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">
                      If you encounter any operational errors, or if you want to request special model alignments, please shoot us an email. We generally reply within 24 business hours!
                    </p>
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-800 bg-[#0d1426] flex justify-end">
                <button
                  onClick={() => setShowInfoModal(false)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-950 cursor-pointer"
                >
                  Close Directory
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
