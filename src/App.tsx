import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, RotateCcw } from 'lucide-react';
import TranscriptInput from './components/TranscriptInput';
import Dashboard from './components/Dashboard';
import { parseTranscript, type TranscriptAnalysis } from './utils/gpaCalculator';

function App() {
  const [analysis, setAnalysis] = useState<TranscriptAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async (text: string) => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 600)); // Faster interaction
    try {
      const result = parseTranscript(text);
      setAnalysis(result);
    } catch (error) {
      console.error("Failed to parse transcript", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => setAnalysis(null);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 selection:bg-white/20">
      {/* Minimal Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-black" />
            </div>
            <span className="font-semibold text-sm tracking-tight">Legon GPA</span>
          </div>

          {analysis && (
            <button
              onClick={handleReset}
              className="text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-zinc-900"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!analysis ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-2xl mx-auto pt-12"
            >
              <div className="mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4 text-balance">
                  Academic Insights, <br />
                  <span className="text-zinc-500">Simplified.</span>
                </h1>
                <p className="text-zinc-400 text-lg leading-relaxed text-balance">
                  Paste your transcript to instantly calculate your CGPA, estimate your degree classification, and visualize your progress.
                </p>
              </div>
              <TranscriptInput onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
            </motion.div>
          ) : (
            <Dashboard data={analysis} onReset={handleReset} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
