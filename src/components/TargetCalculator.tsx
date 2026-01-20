import React, { useState, useMemo } from 'react';
import { Target, ArrowRight } from 'lucide-react';
import type { TranscriptAnalysis } from '../utils/gpaCalculator';

interface TargetCalculatorProps {
    data: TranscriptAnalysis;
}

export const TargetCalculator: React.FC<TargetCalculatorProps> = ({ data }) => {
    const [targetCgpa, setTargetCgpa] = useState<string>('');
    const [remainingCredits, setRemainingCredits] = useState<string>('30'); // Default approx 2 semesters

    const calculation = useMemo(() => {
        const target = parseFloat(targetCgpa);
        const remaining = parseFloat(remainingCredits);

        if (isNaN(target) || isNaN(remaining) || remaining <= 0) return null;

        const currentGpt = data.cgpa * data.totalGpaCredits;
        const currentCredits = data.totalGpaCredits;

        const totalCredits = currentCredits + remaining;
        const requiredTotalGpt = target * totalCredits;
        const requiredFutureGpt = requiredTotalGpt - currentGpt;

        const requiredGpa = requiredFutureGpt / remaining;

        return {
            requiredGpa,
            isPossible: requiredGpa <= 4.0 && requiredGpa >= 0,
            requiredTotalGpt
        };
    }, [targetCgpa, remainingCredits, data]);

    const getGradeDescription = (gpa: number) => {
        if (gpa > 4.0) return "Impossible (Requires > 4.0)";
        if (gpa >= 3.6) return "Straight A's";
        if (gpa >= 3.0) return "Mostly B+ and A's";
        if (gpa >= 2.5) return "Average of B";
        if (gpa >= 2.0) return "Average of C+";
        if (gpa < 0) return "Impossible (Target too low)";
        return "Achievable with effort";
    };

    return (
        <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-500/30 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-3 mb-6">
                <Target className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-100">Target CGPA Calculator</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                <div>
                    <label className="block text-xs text-emerald-700 dark:text-emerald-300 mb-1.5 font-medium">Target CGPA</label>
                    <input
                        type="number"
                        step="0.01"
                        max="4.0"
                        placeholder="e.g. 3.50"
                        className="w-full bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 rounded p-2 text-zinc-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                        value={targetCgpa}
                        onChange={(e) => setTargetCgpa(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-xs text-emerald-700 dark:text-emerald-300 mb-1.5 font-medium">Est. Remaining Credits</label>
                    <input
                        type="number"
                        step="1"
                        placeholder="e.g. 30"
                        className="w-full bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 rounded p-2 text-zinc-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                        value={remainingCredits}
                        onChange={(e) => setRemainingCredits(e.target.value)}
                    />
                </div>

                <div className="bg-white dark:bg-zinc-900/50 rounded-lg p-3 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <div className="text-xs text-zinc-500">Required Avg. GPA</div>
                    {calculation ? (
                        <div className={`text-xl font-bold ${calculation.isPossible ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                            {calculation.requiredGpa.toFixed(2)}
                        </div>
                    ) : (
                        <div className="text-zinc-400 dark:text-zinc-600">-</div>
                    )}
                </div>
            </div>

            {calculation && (
                <div className="mt-4 p-3 rounded bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800/50 flex items-start gap-3">
                    <ArrowRight className={`w-5 h-5 mt-0.5 ${calculation.isPossible ? 'text-emerald-600 dark:text-emerald-500' : 'text-red-500 dark:text-red-500'}`} />
                    <div>
                        <p className={`text-sm font-medium ${calculation.isPossible ? 'text-emerald-800 dark:text-emerald-200' : 'text-red-700 dark:text-red-300'}`}>
                            {getGradeDescription(calculation.requiredGpa)}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                            To reach <strong>{targetCgpa}</strong>, you need to average <strong>{calculation.requiredGpa.toFixed(2)}</strong> over your next {remainingCredits} credits.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
