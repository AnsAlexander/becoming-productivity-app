import test from 'node:test';import assert from 'node:assert/strict';import {initialData,validateData,tasksFor,loadData} from '../src/data.js';
test('initial data is valid',()=>assert.ok(validateData(initialData())));
test('default daily rituals are available and isolated',()=>{let d=initialData();assert.equal(tasksFor(d,'2027-01-01').length,4);d.days['2027-01-01']=[];assert.equal(tasksFor(d,'2027-01-01').length,0);assert.equal(tasksFor(d,'2027-01-02').length,4)});
test('invalid backups rejected',()=>{assert.equal(validateData({version:1}),false);const d=initialData();d.goals=[{id:'x',title:'x',category:'Personal',progress:999}];assert.equal(validateData(d),false)});
test('valid saved data roundtrips',()=>{let d=initialData();d.name='Example';assert.deepEqual(loadData({getItem:()=>JSON.stringify(d)}),d)});
import { eventsFor, weekDates, normalizeData, isPlannerDate } from '../src/data.js';
test('previous version backups retain data and get new fields',()=>{
 const old=initialData();delete old.events;delete old.dailyNotes;old.name='Existing user';
 assert.equal(validateData(old),true);assert.deepEqual(normalizeData(old).events,[]);assert.equal(normalizeData(old).name,'Existing user');
});
test('recurring events appear only on qualifying days and sort by start',()=>{
 const d=initialData();d.events=[
 {id:'weekly',title:'Class',date:'2027-01-04',start:'10:00',end:'11:00',category:'Academics',repeat:'weekly',until:'2027-01-31'},
 {id:'daily',title:'Routine',date:'2027-01-01',start:'08:00',end:'09:00',category:'Personal',repeat:'daily',until:'2027-01-15'}];
 assert.ok(validateData(d));assert.deepEqual(eventsFor(d,'2027-01-11').map(e=>e.id),['daily','weekly']);assert.deepEqual(eventsFor(d,'2027-01-12').map(e=>e.id),['daily']);assert.equal(eventsFor(d,'2027-02-01').length,0);
});
test('invalid events and too many priorities are rejected',()=>{
 const d=initialData();d.events=[{id:'x',title:'Bad timing',date:'2027-01-01',start:'11:00',end:'10:00',category:'Personal',repeat:'none'}];assert.equal(validateData(d),false);
 d.events=[];d.days['2027-01-01']=tasksFor(d,'2027-01-01').map(t=>({...t,priority:true}));assert.equal(validateData(d),false);
});
test('week selection handles year boundary',()=>{
 assert.equal(weekDates('2027-01-01')[0],'2026-12-28');assert.equal(weekDates('2027-01-01').filter(isPlannerDate).length,3);
});
import {defaultAcademic,academicSummary,academicAssignments,coursePoints} from '../src/academic.js';
test('Sewanee GPA estimates use credit hours, A+ = 4.0 and exclude pass grades',()=>{
 const a=defaultAcademic();a.priorGpa=3.10;a.gpaHours=40;a.courses=[{credits:4,grade:'A+'},{credits:2,grade:'B'},{credits:4,grade:'P'},{credits:4,grade:''}];
 const s=academicSummary(a);assert.equal(s.plannedCredits,14);assert.equal(s.gradedCredits,6);assert.equal(s.semesterGpa,22/6);assert.equal(s.cumulativeGpa,(3.10*40+22)/46);
});
test('assignment records share dated planner tasks and grade averages',()=>{
 const d=initialData();d.days['2027-02-03']=[{id:'test',title:'Exam',category:'Academics',done:true,priority:false,assignment:{courseId:'c',type:'Exam',earned:90,possible:100}}];
 assert.ok(validateData(d));const assignments=academicAssignments(d);assert.equal(assignments[0].date,'2027-02-03');assert.equal(coursePoints(assignments,'c').percent,90);
 d.days['2027-02-03'][0].assignment.possible=0;assert.equal(validateData(d),false);
});
test('existing planner data without academic fields migrates',()=>{
 const d=initialData();delete d.academic;assert.ok(validateData(d));assert.deepEqual(normalizeData(d).academic.courses,[]);
});
import {defaultWellness,checkinFor,wellnessSummary} from '../src/wellness.js';
test('older backup without wellness fields remains valid',()=>{
 const d=initialData();delete d.wellness;assert.ok(validateData(d));assert.deepEqual(normalizeData(d).wellness,defaultWellness());
});
test('wellness checks and activity summaries stay date-specific',()=>{
 const d=initialData();const date='2027-03-02';d.days[date]=[
  {id:'w1',title:'PT',category:'Wellness',done:true,priority:false,wellnessActivity:{type:'Physical therapy',minutes:20}},
  {id:'w2',title:'Walk',category:'Wellness',done:false,priority:false,wellnessActivity:{type:'Walking',minutes:15}}];
 d.wellness.routineDays[date]=['morning-skincare'];d.wellness.checkins[date]={mood:'Good',energy:'Steady',sleep:7.5,water:2,notes:'Sample'};
 assert.ok(validateData(d));assert.equal(wellnessSummary(d,date).minutes,20);assert.equal(wellnessSummary(d,date).routineCount,1);assert.equal(wellnessSummary(d,'2027-03-03').minutes,0);assert.equal(checkinFor(d,date).sleep,7.5);
 d.days[date][0].wellnessActivity.minutes=-1;assert.equal(validateData(d),false);
});
import {defaultFood,foodSummary} from '../src/food.js';
test('older backup without food fields migrates',()=>{
 const d=initialData();delete d.food;assert.ok(validateData(d));assert.deepEqual(normalizeData(d).food,defaultFood());
});
test('food journal totals include only entered amounts, with nullable calories',()=>{
 const d=initialData(),date='2027-05-01';
 d.food.days[date]=[{id:'one',title:'Lunch',meal:'Lunch',portion:'',notes:'',calories:null},{id:'two',title:'Drink',meal:'Snacks & drinks',portion:'',notes:'',calories:120}];
 assert.ok(validateData(d));assert.equal(foodSummary(d,date).recordedCalories,120);assert.equal(foodSummary(d,date).calorieCount,1);assert.equal(foodSummary(d,'2027-05-02').entries.length,0);
});
import {defaultCareer,careerSummary,validCareerLink} from '../src/career.js';
test('older backups migrate without changing any prior planner data',()=>{
 const d=initialData();delete d.career;d.notes.Career='Keep this';assert.ok(validateData(d));const migrated=normalizeData(d);assert.deepEqual(migrated.career,defaultCareer());assert.equal(migrated.notes.Career,'Keep this');
});
test('career records persist and summarize application dates, completed projects and followups',()=>{
 const d=initialData();
 d.career.applications=[{id:'a',title:'Program',organization:'University',type:'Graduate school',stage:'Preparing',date:'2027-02-05',link:'https://example.org',notes:''},{id:'b',title:'Job',organization:'Company',type:'Full-time job',stage:'Submitted',date:'2027-01-05',link:'',notes:''}];
 d.career.projects=[{id:'p',title:'Portfolio',stage:'Complete',date:'2027-02-02',link:'',notes:''}];
 d.career.contacts=[{id:'c',title:'Contact',organization:'',email:'',date:'2027-01-25',notes:''}];
 assert.ok(validateData(d));const s=careerSummary(d.career,'2027-01-30');assert.equal(s.active,2);assert.equal(s.submitted,1);assert.equal(s.completedProjects,1);assert.equal(s.upcoming[0].id,'a');assert.equal(s.overdue[0].id,'c');assert.deepEqual(loadData({getItem:()=>JSON.stringify(d)}),d);
 d.career.applications[0].link='javascript:alert(1)';assert.equal(validateData(d),false);assert.equal(validCareerLink('https://example.org'),true);
});
import {defaultFinance,financeSummary,billsFor,savingsBalance,parseMoney,validateFinance} from '../src/finance.js';
test('old planner backups migrate to empty finance data without altering previous records',()=>{
 const d=initialData();delete d.finance;d.notes.Finances='Keep this';assert.ok(validateData(d));assert.deepEqual(normalizeData(d).finance,defaultFinance());assert.equal(normalizeData(d).notes.Finances,'Keep this');
});
const tx=(id,type,amount,category,date='2027-02-01',extra={})=>({id,title:id,type,amount,category,date,notes:'',goalId:'',billId:'',...extra});
test('finance totals use exact cents and keep savings and expenses separate',()=>{
 const d=initialData(),f=d.finance;
 f.transactions=[tx('Pay','Income',100000,'Paycheck'),tx('Meal','Expense',1234,'Groceries'),tx('Transfer','Savings deposit',20000,'Savings','2027-02-02',{goalId:'g'}),tx('Withdrawal','Savings withdrawal',5000,'Savings','2027-02-03',{goalId:'g'}),tx('March','Expense',900,'Other','2027-03-01')];
 f.savingsGoals=[{id:'g',title:'Trip',target:50000,opening:10000,notes:''}];
 f.budgets['2027-02']={income:110000,savings:20000,limits:{Groceries:5000}};
 assert.ok(validateData(d));const s=financeSummary(f,'2027-02');assert.equal(s.income,100000);assert.equal(s.expense,1234);assert.equal(s.savings,15000);assert.equal(s.remaining,83766);assert.equal(s.planned,5000);assert.equal(savingsBalance(f,'g'),25000);assert.equal(financeSummary(f,'2027-03').expense,900);
 assert.deepEqual(loadData({getItem:()=>JSON.stringify(d)}),d);
});
test('recurring bills clamp to shorter months, paid entries count once and duplicate payment is rejected',()=>{
 const d=initialData(),f=d.finance;
 f.bills=[{id:'b',title:'Phone',amount:3500,category:'Utilities',day:31,start:'2027-02',end:'2027-04'}];
 assert.equal(billsFor(f,'2027-02')[0].due,'2027-02-28');assert.equal(billsFor(f,'2027-01').length,0);assert.equal(financeSummary(f,'2027-02').billsDue,3500);
 f.transactions=[tx('Paid','Expense',3500,'Utilities','2027-02-28',{billId:'b'})];
 assert.ok(validateData(d));assert.equal(financeSummary(f,'2027-02').billsDue,0);assert.equal(financeSummary(f,'2027-02').expense,3500);assert.equal(financeSummary(f,'2027-03').billsDue,3500);
 f.transactions.push(tx('Duplicate','Expense',3500,'Utilities','2027-02-27',{billId:'b'}));assert.equal(validateData(d),false);
});
test('invalid money is rejected and decimal dollars convert to integer cents',()=>{
 assert.equal(parseMoney('12.34'),1234);assert.equal(parseMoney('0.10'),10);assert.equal(parseMoney('1.001'),null);assert.equal(parseMoney('-1'),null);assert.equal(parseMoney(''),null);
 const d=initialData();d.finance.transactions=[tx('Bad','Expense',1.2,'Other')];assert.equal(validateData(d),false);
});
import {defaultPersonal,emptyJournalDetail,journalEntries,journalHasEntry,personalSummary} from '../src/personal.js';
test('old journal and personal notes survive migration to expanded sections',()=>{
 const d=initialData();delete d.personal;delete d.journalDetails;d.journal['2027-01-04']='My original writing';d.notes.Personal='My old notes';
 assert.ok(validateData(d));const next=normalizeData(d);assert.deepEqual(next.personal,defaultPersonal());assert.deepEqual(next.journalDetails,{});assert.equal(next.journal['2027-01-04'],'My original writing');assert.equal(next.notes.Personal,'My old notes');assert.ok(journalHasEntry(next,'2027-01-04'));
});
test('personal bucket list, reading progress and special dates are valid and date-specific',()=>{
 const d=initialData();d.personal.list=[{id:'a',title:'Experience',category:'Experiences',date:'2027-02-04',done:true,notes:''}];d.personal.books=[{id:'b',title:'Book',author:'Writer',stage:'Finished',rating:5,notes:''}];d.personal.dates=[{id:'c',title:'Birthday',date:'2027-06-01',type:'Birthday',notes:''}];
 assert.ok(validateData(d));assert.equal(personalSummary(d.personal,'2027-01-01').completed,1);assert.equal(personalSummary(d.personal,'2027-01-01').finished,1);assert.equal(personalSummary(d.personal,'2027-07-01').next,null);d.personal.books[0].rating=6;assert.equal(validateData(d),false);
});
test('journal searches written entries and reflection fields without creating entries for selected prompts alone',()=>{
 const d=initialData();d.journal['2027-01-01']='A lovely day';d.journalDetails['2027-01-01']={...emptyJournalDetail(),title:'First entry',favorite:true};d.journalDetails['2027-01-02']={...emptyJournalDetail(),gratitude:'My family'};d.journalDetails['2027-01-03']={...emptyJournalDetail(),prompt:'A question'};
 assert.ok(validateData(d));assert.equal(journalEntries(d).length,2);assert.equal(journalEntries(d,'family')[0].date,'2027-01-02');assert.equal(journalEntries(d,'',true)[0].date,'2027-01-01');assert.equal(journalHasEntry(d,'2027-01-03'),false);assert.deepEqual(loadData({getItem:()=>JSON.stringify(d)}),d);
});

test('portfolio defaults do not contain personal academic records', async ()=>{
 const { initialData, STORAGE_KEY } = await import('../src/data.js');
 const d=initialData();
 assert.equal(d.name,'Demo');
 assert.equal(d.academic.priorGpa,null);
 assert.equal(d.academic.courses.length,0);
 assert.equal(Object.keys(d.journal).length,0);
 assert.equal(d.finance.transactions.length,0);
 assert.equal(STORAGE_KEY,'becoming-portfolio-v1');
});
