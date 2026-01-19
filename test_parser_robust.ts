import { parseTranscript } from './src/utils/gpaCalculator';

const messyText = `
2023/2024 FIRST SEMESTER
UGRC110 Academic Writing I 3 A 12.00
MATH121 Calculus I 3 B+ 10.50

LEVEL 100 SECOND SEMESTER
UGRC 150 Critical Thinking 3 A 12.00
STAT112 Intro to Stats 3 B 9.00
`;

try {
    const result = parseTranscript(messyText);
    console.log("Parsing Successful!");
    console.log("CGPA:", result.cgpa.toFixed(2));
    console.log("Courses:", result.semesters.flatMap(s => s.courses).length);
} catch (e) {
    console.error("Parsing Failed:", e);
}
