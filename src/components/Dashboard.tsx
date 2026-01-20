import React from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell
} from 'recharts';
import { ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import type { TranscriptAnalysis } from '../utils/gpaCalculator';
import { calculateCreditsToFirstClass, getGradeDistribution } from '../utils/analytics';
import { SimulationPanel } from './SimulationPanel';
import { TargetCalculator } from './TargetCalculator';

interface DashboardProps {
    data: TranscriptAnalysis;
    onReset: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, onReset: _onReset }) => {
    const creditsToFirstClass = calculateCreditsToFirstClass(data);
    const gradeDistribution = getGradeDistribution(data);

    // Calculate "Raw" CGPA from courses to check for discrepancy
    const totalGpt = data.semesters.reduce((sum, s) => sum + s.totalGpt, 0);
    const totalCredits = data.semesters.reduce((sum, s) => sum + s.totalCredits, 0);
    const rawCgpa = totalCredits > 0 ? totalGpt / totalCredits : 0;
    const hasDiscrepancy = Math.abs(rawCgpa - data.cgpa) > 0.01;

    const trendData = data.semesters.map((sem: any, idx: number) => {
        let runningGpt = 0;
        let runningCredits = 0;
        for (let i = 0; i <= idx; i++) {
            runningGpt += data.semesters[i].totalGpt;
            runningCredits += data.semesters[i].totalGpaCredits;
        }
        const runningCgpa = runningCredits > 0 ? runningGpt / runningCredits : 0;

        return {
            name: (() => {
                const level = sem.name.match(/LEVEL\s+(\d+)/i)?.[1] || '';
                const semester = sem.name.match(/FIRST/i) ? '1' : sem.name.match(/SECOND/i) ? '2' : '';
                return level && semester ? `L${level} S${semester}` : sem.name.substring(0, 8);
            })(),
            gpa: parseFloat(sem.gpa.toFixed(2)),
            cgpa: parseFloat(runningCgpa.toFixed(2)),
        };
    });

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Discrepancy Alert */}
                {hasDiscrepancy && (
                    <div className="md:col-span-4 p-3 bg-amber-50 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 rounded-lg flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0" />
                        <p className="text-sm text-amber-800 dark:text-amber-200">
                            <span className="font-bold">Note:</span> Your transcript's official CGPA ({data.cgpa.toFixed(2)}) differs from the calculation based on listed courses ({rawCgpa.toFixed(2)}).
                            The school may have failed to update the final value. We are using the calculated value based on your uploaded results.
                        </p>
                    </div>
                )}



                {/* Stats Grid */}
                <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Card 1: Current CGPA */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
                        <div>
                            <p className="text-zinc-500 text-sm font-medium">Current CGPA</p>
                            <h2 className="text-4xl font-bold mt-2 tracking-tight text-zinc-900 dark:text-white">{data.cgpa.toFixed(2)}</h2>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${data.degreeClass === 'First Class' ? 'bg-emerald-500' : 'bg-zinc-500'}`} />
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">{data.degreeClass}</span>
                        </div>
                    </div>

                    {/* Card 2: FGPA */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
                        <div>
                            <p className="text-zinc-500 text-sm font-medium">FGPA (Est.)</p>
                            <h2 className="text-4xl font-bold mt-2 tracking-tight text-zinc-900 dark:text-zinc-200">{data.fgpa.toFixed(2)}</h2>
                        </div>
                        <p className="text-xs text-zinc-500 mt-4">Weighted 1:1:2:2</p>
                    </div>

                    {/* Card 3: Credits */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
                        <div>
                            <p className="text-zinc-500 text-sm font-medium">Credits Earned</p>
                            <h2 className="text-4xl font-bold mt-2 tracking-tight text-zinc-900 dark:text-zinc-200">{data.totalCreditsPassed}</h2>
                        </div>
                        <p className="text-xs text-zinc-500 mt-4">of {data.totalCreditsTaken} Registered</p>
                    </div>

                    {/* Card 4: Goal */}
                    <div className="p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-sm dark:shadow-none">
                        <div>
                            <p className="text-zinc-500 text-sm font-medium">First Class Goal</p>
                            {creditsToFirstClass && creditsToFirstClass > 0 ? (
                                <div className="mt-2">
                                    <h2 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">{creditsToFirstClass}</h2>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">credits of 'A' needed</p>
                                </div>
                            ) : (
                                <div className="mt-2">
                                    <TargetIcon className="w-8 h-8 text-emerald-500 mb-2" />
                                    <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">Target Achieved</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Simulation Panel */}
                <div className="md:col-span-4">
                    <SimulationPanel data={data} />
                </div>

                {/* Target Calculator */}
                <div className="md:col-span-4">
                    <TargetCalculator data={data} />
                </div>

                {/* Charts */}
                <div className="md:col-span-3 p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 h-80 shadow-sm dark:shadow-none">
                    <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-6">Performance Trend</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="currentColor" stopOpacity={0.1} className="text-zinc-900 dark:text-white" />
                                    <stop offset="95%" stopColor="currentColor" stopOpacity={0} className="text-zinc-900 dark:text-white" />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} domain={[0, 4]} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--color-zinc-950)', border: '1px solid #27272a', borderRadius: '8px' }}
                                itemStyle={{ color: '#e4e4e7', fontSize: '12px' }}
                            />
                            <Area type="monotone" dataKey="gpa" stroke="#71717a" strokeWidth={2} fillOpacity={1} fill="url(#colorGpa)" />
                            <Area type="monotone" dataKey="cgpa" stroke="#3f3f46" strokeWidth={2} strokeDasharray="4 4" fill="transparent" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="md:col-span-1 p-6 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-sm dark:shadow-none">
                    <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-6">Grades</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={gradeDistribution}>
                            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip
                                cursor={{ fill: 'transparent' }}
                                contentStyle={{ backgroundColor: 'var(--color-zinc-950)', border: '1px solid #27272a', borderRadius: '8px' }}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {gradeDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.name === 'A' ? '#10b981' : '#71717a'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Semester List */}
            <div className="space-y-3">
                <h3 className="text-sm font-medium text-zinc-500 px-1">Detailed Breakdown</h3>
                {data.semesters.map((sem: any, idx: number) => (
                    <SemesterRow key={idx} semester={sem} />
                ))}
            </div>
        </motion.div >
    );
};

const SemesterRow = ({ semester }: { semester: any }) => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900/30 overflow-hidden shadow-sm dark:shadow-none">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
            >
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-900 dark:text-zinc-200">
                        {semester.gpa.toFixed(2)}
                    </div>
                    <div className="text-left">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-200">{semester.name}</p>
                        <p className="text-xs text-zinc-500">{semester.totalCredits} Credits</p>
                    </div>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
            </button>

            {isOpen && (
                <div className="border-t border-zinc-200 dark:border-zinc-800">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-zinc-500 bg-zinc-50 dark:bg-zinc-900/50">
                            <tr>
                                <th className="px-4 py-2 font-medium">Code</th>
                                <th className="px-4 py-2 font-medium">Course</th>
                                <th className="px-4 py-2 font-medium text-right">Cr</th>
                                <th className="px-4 py-2 font-medium text-right">Gr</th>
                            </tr>
                        </thead>
                        <tbody>
                            {semester.courses.map((course: any, i: number) => (
                                <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800/50 last:border-0">
                                    <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400 font-mono text-xs">{course.code}</td>
                                    <td className="px-4 py-2 text-zinc-700 dark:text-zinc-300 truncate max-w-[200px]">{course.title || '-'}</td>
                                    <td className="px-4 py-2 text-zinc-500 text-right">{course.credits}</td>
                                    <td className="px-4 py-2 text-right">
                                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${course.grade === 'A' ? 'bg-emerald-100 text-emerald-700 dark:bg-white dark:text-black' : 'text-zinc-500 bg-zinc-100 dark:text-zinc-400 dark:bg-zinc-800'}`}>
                                            {course.grade}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const TargetIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
    </svg>
);

export default Dashboard;
