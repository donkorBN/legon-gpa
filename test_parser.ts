import { parseTranscript } from './src/utils/gpaCalculator';

const sampleText = `
LEVEL 100 FIRST SEMESTER
UGRC110 3 A 12.00
MATH121 3 B+ 10.50

LEVEL 100 SECOND SEMESTER
UGRC150 3 A 12.00
STAT112 3 B 9.00
`;

const result = parseTranscript(sampleText);

console.log("CGPA:", result.cgpa.toFixed(2));
console.log("Total Credits:", result.totalCreditsTaken);
console.log("Semesters:", result.semesters.length);
console.log("Levels:", result.levels.length);
console.log("L100 GPA:", result.levels[0]?.gpa.toFixed(2));

// Expected:
// Sem 1: 3 credits * 4.0 + 3 credits * 3.5 = 12 + 10.5 = 22.5 GPT. 6 Credits. GPA = 3.75
// Sem 2: 3 credits * 4.0 + 3 credits * 3.0 = 12 + 9 = 21 GPT. 6 Credits. GPA = 3.50
// Level 100 GPA: (22.5 + 21) / 12 = 43.5 / 12 = 3.625 -> 3.63
// CGPA: 3.63
