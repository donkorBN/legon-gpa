import React, { useState, useMemo } from 'react';
import { Calculator, RefreshCw, AlertCircle } from 'lucide-react';
import type { TranscriptAnalysis, Grade } from '../utils/gpaCalculator';

interface SimulationPanelProps {
    data: TranscriptAnalysis;
}

const GRADE_POINTS: Record<string, number> = {
    'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'E': 0.0, 'F': 0.0
};

export const SimulationPanel: React.FC<SimulationPanelProps> = ({ data }) => {
    // 1. Identify Candidates
    const pendingCourses = useMemo(() =>
        data.semesters.flatMap(s => s.courses).filter(c => c.isPending),
        [data]);

    const resitCourses = useMemo(() =>
        data.semesters.flatMap(s => s.courses).filter(c => c.isResit),
        [data]);

    // 2. State for Simulations
    const [pendingSimulations, setPendingSimulations] = useState<Record<string, Grade>>({});
    const [resitSimulations, setResitSimulations] = useState<Record<string, Grade>>({});

    // 3. Calculation Logic
    const simulatedStats = useMemo(() => {
        let totalGpt = data.semesters.reduce((sum, s) => sum + s.totalGpt, 0);
        let totalGpaCredits = data.totalGpaCredits;

        // Apply Pending Simulations (Replace N/A)
        pendingCourses.forEach(course => {
            const simGrade = pendingSimulations[course.code];
            if (simGrade) {
                // N/A courses were NOT in totalGpaCredits. So we add them now.
                totalGpaCredits += course.credits;
                totalGpt += course.credits * GRADE_POINTS[simGrade];
            }
        });

        // Apply Resit Simulations (Add New Attempt)
        resitCourses.forEach(course => {
            const simGrade = resitSimulations[course.code];
            if (simGrade) {
                // Additive Model: The resit is treated as a completely new attempt.
                // We simply ADD the new credits and GPT to the existing totals.
                // The previous grade remains in the calculation history.
                totalGpaCredits += course.credits;
                totalGpt += course.credits * GRADE_POINTS[simGrade];
            }
        });

        const simCgpa = totalGpaCredits > 0 ? totalGpt / totalGpaCredits : 0;
        return {
            cgpa: simCgpa,
            totalCredits: totalGpaCredits,
            totalGpt: totalGpt,
            addedCredits: totalGpaCredits - data.totalGpaCredits,
            addedGpt: totalGpt - data.semesters.reduce((sum, s) => sum + s.totalGpt, 0)
        };
    }, [data, pendingCourses, resitCourses, pendingSimulations, resitSimulations]);

    if (pendingCourses.length === 0 && resitCourses.length === 0) return null;

    return (
        <div className="space-y-6">
            <div className="p-6 rounded-xl bg-indigo-900/20 border border-indigo-500/30">
                <div className="flex items-center gap-3 mb-4">
                    <Calculator className="w-6 h-6 text-indigo-400" />
                    <h3 className="text-lg font-bold text-indigo-100">Grade Simulator</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Pending Courses Section */}
                    {pendingCourses.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-indigo-300 mb-3 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" /> Pending Grades (Current Sem)
                            </h4>
                            <div className="space-y-2">
                                {pendingCourses.map(course => (
                                    <div key={course.code} className="flex items-center justify-between bg-zinc-900/50 p-2 rounded border border-zinc-800">
                                        <span className="text-sm text-zinc-300 font-mono">{course.code}</span>
                                        <select
                                            className="bg-zinc-800 text-white text-sm rounded px-2 py-1 border border-zinc-700 focus:outline-none focus:border-indigo-500"
                                            value={pendingSimulations[course.code] || ''}
                                            onChange={(e) => setPendingSimulations(prev => ({ ...prev, [course.code]: e.target.value as Grade }))}
                                        >
                                            <option value="">Exp. Grade</option>
                                            {Object.keys(GRADE_POINTS).filter(g => g !== 'N/A').map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Resit Courses Section */}
                    {resitCourses.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-indigo-300 mb-3 flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" /> Resit Simulation (Rewrite)
                            </h4>
                            <div className="space-y-2">
                                {resitCourses.map(course => (
                                    <div key={course.code} className="flex items-center justify-between bg-zinc-900/50 p-2 rounded border border-zinc-800">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-zinc-300 font-mono">{course.code}</span>
                                            <span className="text-xs text-red-400">Current: {course.grade}</span>
                                        </div>
                                        <select
                                            className="bg-zinc-800 text-white text-sm rounded px-2 py-1 border border-zinc-700 focus:outline-none focus:border-indigo-500"
                                            value={resitSimulations[course.code] || ''}
                                            onChange={(e) => setResitSimulations(prev => ({ ...prev, [course.code]: e.target.value as Grade }))}
                                        >
                                            <option value="">If Rewritten...</option>
                                            {Object.keys(GRADE_POINTS).filter(g => g !== 'N/A').map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Footer */}
                <div className="mt-6 pt-4 border-t border-indigo-500/30">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                            <p className="text-sm text-zinc-400">Current CGPA</p>
                            <p className="text-2xl font-bold text-zinc-200">{data.cgpa.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-indigo-300">Simulated CGPA</p>
                            <p className="text-3xl font-bold text-white">{simulatedStats.cgpa.toFixed(4)}</p>
                        </div>
                    </div>

                    {/* Detailed Breakdown */}
                    <div className="bg-zinc-900/80 rounded p-3 text-[11px] font-mono text-zinc-400 space-y-2">
                        <div className="flex justify-between border-b border-zinc-800 pb-1">
                            <span>Base:</span>
                            <span className="text-zinc-300">{simulatedStats.totalGpt.toFixed(2)} GPT / {simulatedStats.totalCredits.toFixed(0)} Cr</span>
                        </div>

                        <div className="space-y-1">
                            <p className="text-zinc-500">Equation:</p>
                            <div className="text-center bg-zinc-950/50 p-2 rounded border border-zinc-800/50 overflow-x-auto whitespace-nowrap">
                                <span className="text-zinc-400">({(simulatedStats.totalGpt - simulatedStats.addedGpt).toFixed(2)} + {simulatedStats.addedGpt.toFixed(2)})</span>
                                <span className="mx-1">/</span>
                                <span className="text-zinc-400">({(simulatedStats.totalCredits - simulatedStats.addedCredits).toFixed(0)} + {simulatedStats.addedCredits})</span>
                                <span className="mx-1">=</span>
                                <span className="text-white font-bold">{simulatedStats.cgpa.toFixed(4)}</span>
                            </div>
                        </div>

                        <div className="text-center text-zinc-600 italic text-[10px]">
                            (Old GPT + New GPT) / (Old Cr + New Cr)
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
