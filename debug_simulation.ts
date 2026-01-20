
import { TranscriptAnalysis, Course, Semester } from './src/utils/gpaCalculator';

// Mock Data matching User's Scenario
// Old GPA: 3.1781
// Old Credits: 12 (Calculated from reverse engineering)
// Resit: 3 Credits, Grade 'A'

const mockCourse: Course = {
    code: 'TEST101',
    title: 'Test Course',
    credits: 3,
    grade: 'F', // Failed initially
    gpt: 0,
    isResit: true
};

// We need 12 credits total. So let's add 3 dummy courses with grades to make up the GPA.
// Target GPT = 12 * 3.1781 = 38.1372
// We have 0 from the F.
// We need 38.1372 from remaining 9 credits.
// 38.1372 / 9 = 4.23 (Impossible, max is 4.0).
// Wait, my reverse engineering assumed the "Old Credits" *included* the failed course?
// "Old GPA = 3.1781".
// If I have a failed course (F), it counts towards credits but gives 0 GPT.
// So (GPT / 12) = 3.1781 => GPT = 38.14.
// If one course is F (0 GPT), the other 9 credits must provide 38.14 GPT.
// 38.14 / 9 = 4.23. This is impossible.

// HYPOTHESIS: The user's "Old GPA" of 3.1781 *excludes* the failed course?
// If Old GPA excludes the F:
// GPT / 9 = 3.1781 => GPT = 28.6.
// If we add the F (Resit attempt 1): Credits = 12, GPT = 28.6. GPA = 2.38.
// If we add the Resit (Attempt 2, A): Credits = 15, GPT = 28.6 + 12 = 40.6. GPA = 2.70.

// HYPOTHESIS 2: The user has 12 credits of *passed* courses + the resit course?
// Let's re-read the reverse calc.
// 3.3425 = (OldGPT + 12) / (OldCredits + 3)
// This equation holds true regardless of what OldCredits is composed of.
// It simply says: "The new state is the old state PLUS 3 credits and 12 GPT".
// This implies the "Resit" is a PURE ADDITION.
// This matches the "New Attempt" logic.

// So, why did my check fail?
// 38.14 GPT required from 12 credits.
// Max GPT from 12 credits is 48.
// So 38.14 is possible.
// But if one course is 'F' (0 GPT), then max GPT is 9 * 4 = 36.
// 38.14 > 36.
// CONCLUSION: The user's "Old GPA" of 3.1781 CANNOT include a 3-credit 'F' grade (0 GPT).
// It is mathematically impossible to have 3.1781 GPA with 12 credits if 3 of them are 0 GPT.
// (Max GPA with 3 credits of F is 36/12 = 3.0).

// THEREFORE: The user's "Old GPA" MUST be calculated WITHOUT the failed course.
// OR: The "Resit" is for a course they passed with a low grade (e.g., D)?
// If they got a D (1.0):
// 3 credits * 1.0 = 3 GPT.
// Remaining 9 credits need 35.14 GPT.
// 35.14 / 9 = 3.9. Possible! (Mostly A's).

// So the user likely has a D or D+ and is resitting to improve.
// My logic handles: isResit = grade === 'E' || grade === 'F' || (code.startsWith('UGRC') && (grade === 'D' || grade === 'D+'));
// But what if it's a normal course with D? The user might want to resit it?
// My code ONLY flags E/F and UGRC D/D+ as "Resit".
// If the user is resitting a normal course with a D, my code might NOT be picking it up as a "Resit" candidate.

// Let's verify the logic in SimulationPanel.
// It iterates over `resitCourses`.
// `resitCourses` are filtered by `course.isResit`.
// `isResit` is set in parser: `grade === 'E' || grade === 'F' || (code.startsWith('UGRC') && (grade === 'D' || grade === 'D+'))`

// If the user has a normal course with 'D' and wants to resit, they can't?
// This might be the issue.

console.log("Checking Resit Logic...");

const GRADE_POINTS: Record<string, number> = {
    'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0, 'E': 0.0, 'F': 0.0, 'N/A': 0.0,
};

// Simulation Logic Copy
function calculateSimulated(data: { totalGpaCredits: number, totalGpt: number }, resitCredit: number, resitGrade: string) {
    let totalGpaCredits = data.totalGpaCredits;
    let totalGpt = data.totalGpt;

    // Resit adds NEW credits and NEW GPT.
    totalGpaCredits += resitCredit;
    totalGpt += resitCredit * GRADE_POINTS[resitGrade];

    return totalGpaCredits > 0 ? totalGpt / totalGpaCredits : 0;
}

// Scenario: Old GPA 3.1781, 12 Credits.
const oldGpa = 3.1781;
const oldCredits = 12;
const oldGpt = oldGpa * oldCredits;

const newGpa = calculateSimulated({ totalGpaCredits: oldCredits, totalGpt: oldGpt }, 3, 'A');
console.log(`Old GPA: ${oldGpa}`);
console.log(`Simulated New GPA: ${newGpa.toFixed(4)}`);
console.log(`Expected: 3.3425`);
console.log(`Match: ${Math.abs(newGpa - 3.3425) < 0.0001}`);

