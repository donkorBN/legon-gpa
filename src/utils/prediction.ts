import type { TranscriptAnalysis, Grade, Semester } from './gpaCalculator';

const GRADE_POINTS: Record<string, number> = {
    'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'E': 0.0, 'F': 0.0, 'N/A': 0.0,
};

export interface ScenarioCourse {
    id: string;
    code: string;
    credits: number;
    grade: Grade;
}

export const predictNextSemester = (analysis: TranscriptAnalysis): number => {
    // Simple linear regression or weighted average trend
    // For now, let's use the average of the last 2 semesters as a baseline prediction
    const recentSemesters = analysis.semesters.slice(-2);
    if (recentSemesters.length === 0) return 0;

    const totalGpa = recentSemesters.reduce((sum: number, sem: Semester) => sum + sem.gpa, 0);
    return totalGpa / recentSemesters.length;
};

export const calculateScenario = (
    currentAnalysis: TranscriptAnalysis,
    scenarioCourses: ScenarioCourse[]
) => {
    // Calculate GPT and Credits for scenario
    let scenarioGpt = 0;
    let scenarioCredits = 0;

    scenarioCourses.forEach(course => {
        scenarioGpt += course.credits * GRADE_POINTS[course.grade];
        scenarioCredits += course.credits;
    });

    // New Total Stats
    const newTotalGpt = (currentAnalysis.cgpa * currentAnalysis.totalCreditsTaken) + scenarioGpt;
    const newTotalCredits = currentAnalysis.totalCreditsTaken + scenarioCredits;

    const newCgpa = newTotalCredits > 0 ? newTotalGpt / newTotalCredits : 0;

    return {
        cgpa: newCgpa,
        scenarioGpa: scenarioCredits > 0 ? scenarioGpt / scenarioCredits : 0,
        totalCredits: newTotalCredits
    };
};
