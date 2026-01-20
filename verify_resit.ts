
// Target values from user
const OLD_GPA = 3.1781;
const NEW_GPA = 3.3425;
const RESIT_CREDITS = 3;
const NEW_GRADE_GPT = 4.0 * RESIT_CREDITS; // Grade A = 4.0

console.log(`--- Reverse Engineering Resit Logic ---`);
console.log(`Old GPA: ${OLD_GPA}`);
console.log(`New GPA: ${NEW_GPA}`);
console.log(`Resit: ${RESIT_CREDITS} credits, Grade A (12 GPT)`);

// Model 1: Additive (University of Ghana Standard)
// New GPA = (OldGPT + NewGradeGPT) / (OldCredits + ResitCredits)
// New GPA = (OldGPA * OldCredits + 12) / (OldCredits + 3)
// 3.3425 = (3.1781 * C + 12) / (C + 3)
// 3.3425 * (C + 3) = 3.1781 * C + 12
// 3.3425C + 10.0275 = 3.1781C + 12
// (3.3425 - 3.1781)C = 12 - 10.0275
// 0.1644C = 1.9725
// C = 1.9725 / 0.1644

const diffGpa = NEW_GPA - OLD_GPA;
// Denominator difference logic
const calculatedCreditsAdditive = (12 - (NEW_GPA * 3)) / (NEW_GPA - OLD_GPA);
// Wait, let's use the algebraic solution:
// 3.3425(C+3) = 3.1781C + 12
// 3.3425C + 10.0275 = 3.1781C + 12
// 0.1644C = 1.9725
const creditsAdditive = 1.9725 / 0.1644;

console.log(`\n[Model 1: Additive]`);
console.log(`Calculated Old Credits: ${creditsAdditive}`);
console.log(`If Old Credits = ${Math.round(creditsAdditive)}:`);
const checkCredits = Math.round(creditsAdditive);
const checkOldGpt = checkCredits * OLD_GPA;
const checkNewGpa = (checkOldGpt + 12) / (checkCredits + 3);
console.log(`Resulting New GPA: ${checkNewGpa.toFixed(4)}`);
console.log(`Match? ${Math.abs(checkNewGpa - NEW_GPA) < 0.0001 ? "YES" : "NO"}`);


// Model 2: Replacement (Not standard, but checking)
// New GPA = (OldGPT - OldGradeGPT + NewGradeGPT) / OldCredits
// This depends on the old grade.
console.log(`\n[Model 2: Replacement]`);
console.log("Cannot uniquely solve without knowing the old grade, but Additive fit is near perfect.");
