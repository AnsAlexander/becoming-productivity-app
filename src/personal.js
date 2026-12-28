export const PERSONAL_CATEGORIES=['Experiences','Hobbies & skills','Relationships','Wishlist'];
export const BOOK_STAGES=['Want to read','Reading','Finished'];
export const DATE_TYPES=['Birthday','Anniversary','Celebration','Trip','Other'];
export const defaultPersonal=()=>({list:[],books:[],dates:[]});
export const JOURNAL_MOODS=['Joyful','Grateful','Calm','Okay','Overwhelmed','Sad','Tired'];
export const JOURNAL_PROMPTS=[
 'What made today feel meaningful, even in a small way?',
 'What am I looking forward to, and why?',
 'What is one thing I appreciate about myself today?',
 'What have I learned about who I want to become?',
 'What would I like to make more room for in my life?',
 'What is a moment I want to remember?',
 'What felt restorative today?',
 'When did I feel most like myself?',
 'What kindness did I notice or receive?',
 'What is something I can let go of for now?',
 'What is a small step I am proud of taking?',
 'What did I discover about myself this week?'
];
export const emptyJournalDetail=()=>({title:'',mood:'',gratitude:'',highlight:'',tomorrow:'',prompt:'',favorite:false});
export const journalDetailFor=(data,date)=>data.journalDetails?.[date]??emptyJournalDetail();
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=x=>typeof x==='string';
const base=x=>object(x)&&string(x.id)&&string(x.title)&&x.title.trim().length>0;
export function validatePersonal(p,isDate){
 return object(p)&&Array.isArray(p.list)&&p.list.every(x=>base(x)&&PERSONAL_CATEGORIES.includes(x.category)&&typeof x.done==='boolean'&&(x.date===''||isDate(x.date))&&string(x.notes))&&
 Array.isArray(p.books)&&p.books.every(x=>base(x)&&string(x.author)&&BOOK_STAGES.includes(x.stage)&&(x.rating===null||(Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5))&&string(x.notes))&&
 Array.isArray(p.dates)&&p.dates.every(x=>base(x)&&isDate(x.date)&&DATE_TYPES.includes(x.type)&&string(x.notes));
}
export function validateJournalDetails(details,isDate){
 return object(details)&&Object.entries(details).every(([date,x])=>isDate(date)&&object(x)&&['title','gratitude','highlight','tomorrow','prompt'].every(k=>string(x[k]))&&['',...JOURNAL_MOODS].includes(x.mood)&&typeof x.favorite==='boolean');
}
export function journalHasEntry(data,date){
 const x=journalDetailFor(data,date);
 return !!((data.journal?.[date]??'').trim()||[x.title,x.gratitude,x.highlight,x.tomorrow].some(s=>s.trim())||x.mood||x.favorite);
}
export function journalEntries(data,query='',favorites=false){
 const q=query.trim().toLowerCase();
 const dates=new Set([...Object.keys(data.journal??{}),...Object.keys(data.journalDetails??{})]);
 return [...dates].filter(date=>journalHasEntry(data,date)).map(date=>({...journalDetailFor(data,date),date,body:data.journal[date]??''})).filter(x=>(!favorites||x.favorite)&&(!q||[x.date,x.title,x.body,x.mood,x.gratitude,x.highlight,x.tomorrow,x.prompt].some(t=>t.toLowerCase().includes(q)))).sort((a,b)=>b.date.localeCompare(a.date));
}
export function personalSummary(p,date){
 const upcoming=p.dates.filter(x=>x.date>=date).slice().sort((a,b)=>a.date.localeCompare(b.date));
 return {completed:p.list.filter(x=>x.done).length,finished:p.books.filter(x=>x.stage==='Finished').length,next:upcoming[0]??null,upcoming};
}
