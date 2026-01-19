import type { TranscriptAnalysis } from './gpaCalculator';

export const calculateCreditsToFirstClass = (analysis: TranscriptAnalysis): number | null => {
    // Target FGPA = 3.60
    // Formula: (CurrentWeightedSum + FutureWeightedSum) / 6 = 3.60
    // This is complex because we don't know how many future credits.
    // Let's simplify: How many credits of 'A' (4.0) are needed to pull the CURRENT CGPA to 3.60?
    // CGPA = (CurrentGPT + FutureGPT) / (CurrentCredits + FutureCredits) = 3.60
    // (CurrentGPT + 4.0 * X) / (CurrentCredits + X) = 3.60
    // CurrentGPT + 4X = 3.6CurrentCredits + 3.6X
    // 0.4X = 3.6CurrentCredits - CurrentGPT
    // X = (3.6 * CurrentCredits - CurrentGPT) / 0.4

    const target = 3.60;
    const currentGpt = analysis.cgpa * analysis.totalCreditsTaken;
    const currentCredits = analysis.totalCreditsTaken;

    if (analysis.cgpa >= target) return 0; // Already there

    const numerator = (target * currentCredits) - currentGpt;
    const denominator = 4.0 - target; // 0.4

    const requiredCredits = numerator / denominator;

    return requiredCredits > 0 ? Math.ceil(requiredCredits) : null;
};

export const getGradeDistribution = (analysis: TranscriptAnalysis) => {
    const distribution: Record<string, number> = {
        'A': 0, 'B+': 0, 'B': 0, 'C+': 0, 'C': 0, 'D+': 0, 'D': 0, 'E': 0, 'F': 0
    };

    for (const sem of analysis.semesters) {
        for (const course of sem.courses) {
            if (distribution[course.grade] !== undefined) {
                distribution[course.grade]++;
            }
        }
    }

    return Object.entries(distribution).map(([grade, count]) => ({
        name: grade,
        value: count
    }));
};
