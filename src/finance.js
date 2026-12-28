export const EXPENSE_CATEGORIES=['Housing','Utilities','Groceries','Dining out','Transport','Education','Health & wellness','Shopping','Entertainment','Subscriptions','Travel','Gifts','Other'];
export const INCOME_CATEGORIES=['Paycheck','Work-study','Scholarship / aid','Gift','Other income'];
export const TRANSACTION_TYPES=['Income','Expense','Savings deposit','Savings withdrawal'];
export const MONTHS=Array.from({length:12},(_,i)=>'2027-'+String(i+1).padStart(2,'0'));
export const defaultFinance=()=>({transactions:[],budgets:{},bills:[],savingsGoals:[]});
export const emptyBudget=()=>({income:null,savings:null,limits:{}});
export const budgetFor=(finance,month)=>finance.budgets[month]??emptyBudget();
export const money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export const monthName=month=>new Date(month+'-01T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric'});
export const parseMoney=value=>{const s=String(value??'').trim();if(!/^\d+(\.\d{1,2})?$/.test(s))return null;const cents=Math.round(Number(s)*100);return Number.isSafeInteger(cents)&&cents<=100000000000?cents:null};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string';
const cents=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000000;
const positive=x=>cents(x)&&x>0;
const base=x=>obj(x)&&str(x.id)&&str(x.title)&&x.title.trim().length>0;
const month=x=>MONTHS.includes(x);
export function billDate(b,m){const end=new Date(Number(m.slice(0,4)),Number(m.slice(5,7)),0).getDate();return m+'-'+String(Math.min(b.day,end)).padStart(2,'0')}
export function billsFor(f,m){return f.bills.filter(b=>b.start<=m&&b.end>=m).map(b=>({...b,due:billDate(b,m),payment:f.transactions.find(t=>t.billId===b.id&&t.date.slice(0,7)===m)??null})).sort((a,b)=>a.due.localeCompare(b.due)||a.title.localeCompare(b.title))}
export function savingsBalance(f,id){const g=f.savingsGoals.find(g=>g.id===id);return (g?.opening??0)+f.transactions.filter(t=>t.goalId===id).reduce((sum,t)=>sum+(t.type==='Savings deposit'?t.amount:t.type==='Savings withdrawal'?-t.amount:0),0)}
export function financeSummary(f,m){
 const transactions=f.transactions.filter(t=>t.date.startsWith(m+'-')).sort((a,b)=>b.date.localeCompare(a.date));
 const income=transactions.filter(t=>t.type==='Income').reduce((s,t)=>s+t.amount,0);
 const expense=transactions.filter(t=>t.type==='Expense').reduce((s,t)=>s+t.amount,0);
 const deposits=transactions.filter(t=>t.type==='Savings deposit').reduce((s,t)=>s+t.amount,0);
 const withdrawals=transactions.filter(t=>t.type==='Savings withdrawal').reduce((s,t)=>s+t.amount,0);
 const savings=deposits-withdrawals;
 const b=budgetFor(f,m),category=EXPENSE_CATEGORIES.map(name=>({name,actual:transactions.filter(t=>t.type==='Expense'&&t.category===name).reduce((s,t)=>s+t.amount,0),limit:b.limits[name]??null}));
 const planned=Object.values(b.limits).reduce((s,n)=>s+n,0);
 const bills=billsFor(f,m);
 return {transactions,income,expense,savings,deposits,withdrawals,remaining:income-expense-savings,category,planned,bills,billsDue:bills.filter(b=>!b.payment).reduce((s,b)=>s+b.amount,0)};
}
export function validateFinance(f,isDate){
 if(!obj(f)||!Array.isArray(f.transactions)||!obj(f.budgets)||!Array.isArray(f.bills)||!Array.isArray(f.savingsGoals))return false;
 const tx=f.transactions.every(t=>base(t)&&isDate(t.date)&&positive(t.amount)&&TRANSACTION_TYPES.includes(t.type)&&str(t.notes)&&str(t.goalId)&&str(t.billId)&&
 (t.type==='Expense'?EXPENSE_CATEGORIES.includes(t.category)&&t.goalId==='':t.type==='Income'?INCOME_CATEGORIES.includes(t.category)&&t.goalId===''&&t.billId==='':t.category==='Savings'&&t.billId===''));
 const budgets=Object.entries(f.budgets).every(([m,b])=>month(m)&&obj(b)&&(b.income===null||cents(b.income))&&(b.savings===null||cents(b.savings))&&obj(b.limits)&&Object.entries(b.limits).every(([c,n])=>EXPENSE_CATEGORIES.includes(c)&&cents(n)));
 const bills=f.bills.every(b=>base(b)&&positive(b.amount)&&EXPENSE_CATEGORIES.includes(b.category)&&Number.isInteger(b.day)&&b.day>=1&&b.day<=31&&month(b.start)&&month(b.end)&&b.start<=b.end);
 const goals=f.savingsGoals.every(g=>base(g)&&positive(g.target)&&cents(g.opening)&&str(g.notes));
 const linked=f.transactions.filter(t=>t.billId).map(t=>t.billId+'|'+t.date.slice(0,7));
 return tx&&budgets&&bills&&goals&&new Set(linked).size===linked.length;
}
