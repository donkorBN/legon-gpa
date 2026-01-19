import React, { useState } from 'react';
import { Plus, Trash2, Calculator } from 'lucide-react';
import { calculateScenario, type ScenarioCourse } from '../utils/prediction';
import type { TranscriptAnalysis, Grade } from '../utils/gpaCalculator';

interface ScenarioPlannerProps {
    currentAnalysis: TranscriptAnalysis;
}

const ScenarioPlanner: React.FC<ScenarioPlannerProps> = ({ currentAnalysis }) => {
    const [courses, setCourses] = useState<ScenarioCourse[]>([]);

    const addCourse = () => {
        const newCourse: ScenarioCourse = {
            id: Math.random().toString(36).substr(2, 9),
            code: `NEW${courses.length + 101}`,
            credits: 3,
            grade: 'A'
        };
        setCourses([...courses, newCourse]);
    };

    const removeCourse = (id: string) => {
        setCourses(courses.filter(c => c.id !== id));
    };

    const updateCourse = (id: string, field: keyof ScenarioCourse, value: any) => {
        setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const scenarioResult = calculateScenario(currentAnalysis, courses);
    const cgpaChange = scenarioResult.cgpa - currentAnalysis.cgpa;

    return (
        <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-white">Scenario Planner</h3>
                    <p className="text-sm text-zinc-500">Simulate future semesters to see CGPA impact.</p>
                </div>
                <button
                    onClick={addCourse}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white text-black text-xs font-medium hover:bg-zinc-200 transition-colors"
                >
                    <Plus className="w-3 h-3" />
                    Add Course
                </button>
            </div>

            <div className="space-y-3 mb-6">
                {courses.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-zinc-800 rounded-lg">
                        <Calculator className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                        <p className="text-sm text-zinc-500">Add courses to simulate a semester</p>
                    </div>
                ) : (
                    courses.map((course) => (
                        <div key={course.id} className="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
                            <input
                                type="text"
                                value={course.code}
                                onChange={(e) => updateCourse(course.id, 'code', e.target.value)}
                                className="w-24 bg-transparent border-none text-sm text-zinc-300 focus:ring-0 p-0"
                                placeholder="Code"
                            />
                            <div className="h-4 w-px bg-zinc-800" />
                            <select
                                value={course.credits}
                                onChange={(e) => updateCourse(course.id, 'credits', parseInt(e.target.value))}
                                className="bg-transparent border-none text-sm text-zinc-300 focus:ring-0 p-0 cursor-pointer"
                            >
                                {[1, 2, 3, 4, 6].map(c => <option key={c} value={c}>{c} Cr</option>)}
                            </select>
                            <div className="h-4 w-px bg-zinc-800" />
                            <select
                                value={course.grade}
                                onChange={(e) => updateCourse(course.id, 'grade', e.target.value as Grade)}
                                className="bg-transparent border-none text-sm text-zinc-300 focus:ring-0 p-0 cursor-pointer"
                            >
                                {['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'E', 'F'].map(g => (
                                    <option key={g} value={g}>{g}</option>
                                ))}
                            </select>
                            <button
                                onClick={() => removeCourse(course.id)}
                                className="ml-auto text-zinc-600 hover:text-red-400 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            {courses.length > 0 && (
                <div className="pt-4 border-t border-zinc-800 grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-zinc-500 mb-1">Scenario GPA</p>
                        <p className="text-xl font-bold text-white">{scenarioResult.scenarioGpa.toFixed(2)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-zinc-500 mb-1">Projected CGPA</p>
                        <div className="flex items-end gap-2">
                            <p className="text-xl font-bold text-white">{scenarioResult.cgpa.toFixed(2)}</p>
                            <span className={`text-xs font-medium mb-1 ${cgpaChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {cgpaChange >= 0 ? '+' : ''}{cgpaChange.toFixed(2)}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScenarioPlanner;
