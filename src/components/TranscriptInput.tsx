import React, { useState } from 'react';
import { Loader2, Command, AlertCircle } from 'lucide-react';

interface TranscriptInputProps {
    onAnalyze: (text: string) => void;
    isAnalyzing: boolean;
}

const TranscriptInput: React.FC<TranscriptInputProps> = ({ onAnalyze, isAnalyzing }) => {
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = () => {
        if (text.trim()) {
            setError(null);
            try {
                onAnalyze(text);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to parse transcript");
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            handleAnalyze();
        }
    };

    return (
        <div className="w-full">
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-zinc-200 to-zinc-200 dark:from-zinc-800 dark:to-zinc-800 rounded-xl opacity-50 group-focus-within:opacity-100 group-focus-within:from-zinc-300 group-focus-within:to-zinc-300 dark:group-focus-within:from-zinc-700 dark:group-focus-within:to-zinc-700 transition duration-500"></div>
                <div className="relative">
                    <textarea
                        value={text}
                        onChange={(e) => {
                            setText(e.target.value);
                            if (error) setError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Paste your transcript here..."
                        className="
              w-full h-64 p-6 rounded-xl resize-none
              bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800
              text-zinc-900 dark:text-zinc-300 placeholder-zinc-400 dark:placeholder-zinc-600
              font-mono text-sm leading-relaxed
              focus:outline-none focus:ring-0
              transition-all duration-200
            "
                        spellCheck={false}
                    />

                    <div className="absolute bottom-4 right-4 flex items-center gap-3">
                        <span className="text-xs text-zinc-400 dark:text-zinc-600 font-mono">
                            {text.length > 0 ? `${text.length} chars` : 'Waiting for input...'}
                        </span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/20 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                    <div>
                        <h4 className="text-sm font-medium text-red-600 dark:text-red-400">Parsing Error</h4>
                        <p className="text-xs text-red-500 dark:text-red-300/80 mt-1">{error}</p>
                    </div>
                </div>
            )}

            <div className="mt-6 flex items-center justify-between">
                <div className="flex gap-6 text-xs text-zinc-400 dark:text-zinc-500">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-800"></div>
                        <span>Private & Local</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-800"></div>
                        <span>Official Formulas</span>
                    </div>
                </div>

                <button
                    onClick={handleAnalyze}
                    disabled={!text.trim() || isAnalyzing}
                    className="
            flex items-center gap-2 px-6 py-2.5 rounded-lg
            bg-zinc-900 dark:bg-white text-white dark:text-black font-medium text-sm
            hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
          "
                >
                    {isAnalyzing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            <span>Analyze</span>
                            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-white/10 dark:bg-black/10 rounded text-[10px] font-mono">
                                <Command className="w-3 h-3" />
                                <span>Enter</span>
                            </div>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default TranscriptInput;
