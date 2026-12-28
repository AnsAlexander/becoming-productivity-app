// Academic calculation helpers. The grading scale reflects Sewanee's
// 2026–27 undergraduate grading policy, where A+ and A both equal 4.00.
export const GRADE_POINTS = {'A+':4, A:4, 'A-':3.67, 'B+':3.33, B:3, 'B-':2.67, 'C+':2.33, C:2, 'C-':1.67, 'D+':1.33, D:1, 'D-':0.67, F:0, WF:0};
export const GRADES = ['', ...Object.keys(GRADE_POINTS), 'P', 'W'];
export const ASSIGNMENT_TYPES = ['Homework','Quiz','Exam','Project','Reading','Paper','Other'];
export const COURSE_COLORS = ['blue','pink','cream','sage','lavender'];
export const defaultAcademic = () => ({courses:[], priorGpa:null, gpaHours:null, earnedHours:null, targetHours:128});

export function academicSummary(academic) {
  const courses = academic.courses;
  const projected = courses.filter(c => c.credits > 0 && Object.hasOwn(GRADE_POINTS,c.grade));
  const plannedCredits = courses.reduce((sum,c) => sum+c.credits,0);
  const gradedCredits = projected.reduce((sum,c) => sum+c.credits,0);
  const gradePoints = projected.reduce((sum,c) => sum+c.credits*GRADE_POINTS[c.grade],0);
  const semesterGpa = gradedCredits ? gradePoints/gradedCredits : null;
  const cumulativeGpa = gradedCredits && academic.priorGpa !== null && academic.gpaHours !== null && academic.gpaHours > 0
    ? (academic.priorGpa*academic.gpaHours+gradePoints)/(academic.gpaHours+gradedCredits) : null;
  return {plannedCredits, gradedCredits, semesterGpa, cumulativeGpa, projectedCount:projected.length};
}

export function academicAssignments(data) {
  return Object.entries(data.days).flatMap(([date,tasks]) =>
    tasks.filter(t=>t.assignment).map(t=>({...t,date}))
  ).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
}

export function coursePoints(assignments,courseId) {
  const graded = assignments.filter(a=>a.assignment.courseId===courseId && a.assignment.earned!==null && a.assignment.possible!==null && a.assignment.possible>0);
  const earned = graded.reduce((sum,a)=>sum+a.assignment.earned,0);
  const possible = graded.reduce((sum,a)=>sum+a.assignment.possible,0);
  return {earned, possible, percent:possible?100*earned/possible:null, count:graded.length};
}

export const formatGpa = value => value===null ? '—' : value.toFixed(2);
export const shortDate = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});

export function validateAcademic(a) {
  const object = v=>v!==null && typeof v==='object' && !Array.isArray(v);
  const nonnegative = v=>Number.isFinite(v)&&v>=0;
  const optional = v=>v===null||nonnegative(v);
  return object(a)&&Array.isArray(a.courses)&&a.courses.every(c=>object(c)&&typeof c.id==='string'&&typeof c.name==='string'&&typeof c.code==='string'&&typeof c.professor==='string'&&nonnegative(c.credits)&&c.credits<=30&&GRADES.includes(c.grade)&&COURSE_COLORS.includes(c.color)) &&
    optional(a.priorGpa)&&(a.priorGpa===null||a.priorGpa<=4)&&optional(a.gpaHours)&&optional(a.earnedHours)&&nonnegative(a.targetHours)&&a.targetHours>0;
}
export function validateAssignment(a) {
  return a!==null&&typeof a==='object'&&typeof a.courseId==='string'&&ASSIGNMENT_TYPES.includes(a.type)&&
    (a.earned===null||Number.isFinite(a.earned)&&a.earned>=0)&&(a.possible===null||Number.isFinite(a.possible)&&a.possible>0)&&
    (a.earned===null||a.possible!==null);
}
