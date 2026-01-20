export type Grade = 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'E' | 'F' | 'N/A';

export interface Course {
    code: string;
    title: string;
    credits: number;
    grade: Grade;
    gpt: number;
    isResit?: boolean; // E, F, or UGRC with D/D+
    isPending?: boolean; // N/A
}

export interface Semester {
    name: string;
    courses: Course[];
    gpa: number;
    totalCredits: number; // All registered credits (including N/A)
    totalGpaCredits: number; // Only graded credits (A-F)
    passedCredits: number;
    totalGpt: number;
    officialStats?: {
        cct: number;
        ccp: number;
        cgpa: number;
    };
}

export interface Level {
    name: string;
    semesters: Semester[];
    gpa: number;
}

export interface TranscriptAnalysis {
    semesters: Semester[];
    levels: Level[];
    cgpa: number;
    fgpa: number;
    degreeClass: string;
    totalCreditsTaken: number;
    totalGpaCredits: number;
    totalCreditsPassed: number;
}

const GRADE_POINTS: Record<string, number> = {
    'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'E': 0.0, 'F': 0.0, 'N/A': 0.0,
};

const LEVEL_WEIGHTS: Record<string, number> = {
    '100': 1, '200': 1, '300': 2, '400': 2,
};

export const parseTranscript = (text: string): TranscriptAnalysis => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    const semesters: Semester[] = [];
    let currentSemester: Semester | null = null;

    const semesterRegex = /(?:LEVEL\s+\d{3}|(?:FIRST|SECOND)\s+SEMESTER|\d{4}\/\d{4})/i;
    // Updated Regex:
    // 1. Code: ([A-Z]{4}\s?\d{3}) - Matches 4 letters, optional space, 3 digits.
    // 2. Title: .*? - Non-greedy match for title.
    // 3. Credits: (\d) - Matches single digit credits.
    // 4. Grade: ([A-F][+]?|N\/A) - Matches Grades or N/A.
    // 5. GPT: (\d+(?:\.\d+)?|N\/A) - Matches Float, Integer, or N/A.
    const courseLineRegex = /([A-Z]{4}\s?\d{3}).*?(\d)\s+([A-F][+]?|N\/A)\s+(\d+(?:\.\d+)?|N\/A)/;

    for (const line of lines) {
        if (semesterRegex.test(line) && (line.toUpperCase().includes("SEMESTER") || line.toUpperCase().includes("LEVEL"))) {
            if (currentSemester) {
                semesters.push(finalizeSemester(currentSemester));
            }

            // Extract Official Stats if present
            const cctMatch = line.match(/CCT:\s*(\d+)/i);
            const ccpMatch = line.match(/CCP:\s*(\d+)/i);
            const cgpaMatch = line.match(/CGPA:\s*(\d+\.?\d*)/i);

            const officialStats = (cctMatch && ccpMatch && cgpaMatch) ? {
                cct: parseFloat(cctMatch[1]),
                ccp: parseFloat(ccpMatch[1]),
                cgpa: parseFloat(cgpaMatch[1])
            } : undefined;

            currentSemester = {
                name: line,
                courses: [],
                gpa: 0,
                gpa: 0,
                totalCredits: 0,
                totalGpaCredits: 0,
                passedCredits: 0,
                totalGpt: 0,
                officialStats
            };
            continue;
        }

        if (currentSemester) {
            const match = line.match(courseLineRegex);
            if (match) {
                const code = match[1].replace(/\s/g, '');
                const credits = parseInt(match[2]);
                const grade = match[3] as Grade;

                const fullMatchIndex = line.indexOf(match[0]);
                const codeEndIndex = fullMatchIndex + match[1].length;
                const creditsIndex = line.indexOf(match[2], codeEndIndex);

                let title = line.substring(codeEndIndex, creditsIndex).trim();
                if (!title) title = code;

                if (!title) title = code;

                // UGRC courses with D or D+ are also considered for "resit" simulation (improvement)
                // Standard resits are E or F
                const isResit = grade === 'E' || grade === 'F' || (code.startsWith('UGRC') && (grade === 'D' || grade === 'D+'));

                if (grade !== 'N/A') {
                    const gpt = credits * GRADE_POINTS[grade];
                    currentSemester.courses.push({
                        code,
                        title,
                        credits,
                        grade,
                        gpt,
                        isResit
                    });
                } else {
                    // Add pending courses with 0 GPT/Grade but marked as pending
                    currentSemester.courses.push({
                        code,
                        title,
                        credits,
                        grade,
                        gpt: 0,
                        isPending: true
                    });
                }
            }
        }
    }

    if (currentSemester) {
        semesters.push(finalizeSemester(currentSemester));
    }

    if (semesters.length === 0) {
        throw new Error("No semesters found. Please ensure you pasted the full transcript starting with 'Level ... Semester'.");
    }

    return calculateAnalytics(semesters);
};

const finalizeSemester = (sem: Semester): Semester => {
    let totalGpt = 0;
    let totalCredits = 0;
    let totalGpaCredits = 0;
    let passedCredits = 0;

    for (const course of sem.courses) {
        totalGpt += course.gpt;
        totalCredits += course.credits;
        if (course.grade !== 'N/A') {
            totalGpaCredits += course.credits;
        }
        if (GRADE_POINTS[course.grade] >= 1.0) {
            passedCredits += course.credits;
        }
    }

    return {
        ...sem,
        gpa: totalGpaCredits > 0 ? totalGpt / totalGpaCredits : 0,
        totalCredits,
        totalGpaCredits,
        passedCredits,
        totalGpt
    };
};

const calculateAnalytics = (semesters: Semester[]): TranscriptAnalysis => {
    const levels: Record<string, Level> = {};
    let totalCreditsTaken = 0;
    let totalGpaCredits = 0;
    let totalCreditsPassed = 0;
    let totalGptAll = 0;

    for (const sem of semesters) {
        const levelMatch = sem.name.match(/Level\s+(\d{3})/i);
        const levelKey = levelMatch ? levelMatch[1] : 'Unknown';

        if (!levels[levelKey]) {
            levels[levelKey] = {
                name: `Level ${levelKey}`,
                semesters: [],
                gpa: 0
            };
        }
        levels[levelKey].semesters.push(sem);

        totalCreditsTaken += sem.totalCredits;
        totalGpaCredits += sem.totalGpaCredits;
        totalCreditsPassed += sem.passedCredits;
        totalGptAll += sem.totalGpt;
    }

    const levelList: Level[] = [];
    for (const key in levels) {
        const level = levels[key];
        let levelTotalGpt = 0;
        let levelTotalCredits = 0;

        for (const sem of level.semesters) {
            levelTotalGpt += sem.totalGpt;
            levelTotalCredits += sem.totalGpaCredits; // Use GPA credits for level GPA
        }

        level.gpa = levelTotalCredits > 0 ? levelTotalGpt / levelTotalCredits : 0;
        levelList.push(level);
    }

    const cgpa = totalGpaCredits > 0 ? totalGptAll / totalGpaCredits : 0;

    // We do NOT override with official stats anymore, per user request.
    // We just pass the calculated values.
    // The Dashboard will compare these with officialStats to show a warning.

    const finalCgpa = cgpa;
    const finalCct = totalCreditsTaken;
    const finalCcp = totalCreditsPassed;



    let weightedSum = 0;
    let totalWeight = 0;

    for (const level of levelList) {
        const levelNum = level.name.match(/\d{3}/)?.[0];
        if (levelNum && LEVEL_WEIGHTS[levelNum]) {
            const weight = LEVEL_WEIGHTS[levelNum];
            weightedSum += level.gpa * weight;
            totalWeight += weight;
        }
    }

    const fgpa = totalWeight > 0 ? weightedSum / totalWeight : 0;

    let degreeClass = 'N/A';
    // Use finalCgpa for classification if FGPA is not relevant or just use FGPA logic
    // Usually classification is based on FGPA. But if we are trusting official CGPA, maybe we should trust that?
    // The user didn't provide official FGPA. So we stick to FGPA calculation or use CGPA if FGPA is 0.
    // Let's stick to FGPA logic but maybe update it if needed.

    if (fgpa >= 3.60) degreeClass = 'First Class';
    else if (fgpa >= 3.00) degreeClass = 'Second Class (Upper)';
    else if (fgpa >= 2.00) degreeClass = 'Second Class (Lower)';
    else if (fgpa >= 1.50) degreeClass = 'Third Class';
    else if (fgpa >= 1.00) degreeClass = 'Pass';
    else degreeClass = 'Fail';

    return {
        semesters,
        levels: levelList.sort((a, b) => a.name.localeCompare(b.name)),
        cgpa: finalCgpa,
        fgpa,
        degreeClass,
        totalCreditsTaken: finalCct,
        totalGpaCredits,
        totalCreditsPassed: finalCcp
    };
};
