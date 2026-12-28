import React,{useState} from 'react';
import {Wallet,ArrowDownLeft,ArrowUpRight,PiggyBank,Plus,Pencil,Trash2,ChevronLeft,ChevronRight,CheckCircle2,Receipt} from 'lucide-react';
import {EXPENSE_CATEGORIES,INCOME_CATEGORIES,TRANSACTION_TYPES,MONTHS,money,monthName,parseMoney,budgetFor,financeSummary,savingsBalance,billDate} from './finance.js';

function Action({label,onClick,children,disabled=false}){return <button type="button" className="icon-button" title={label} aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>}
function Add({children,onClick,primary=false}){return <button className={primary?'primary':'outline'} onClick={onClick}><Plus size={16}/>{children}</button>}
function Actions({item,kind,onEdit,onDelete}){return <div className="task-actions"><Action label={'Edit '+item.title} onClick={()=>onEdit(kind,item)}><Pencil size={15}/></Action><Action label={'Delete '+item.title} onClick={()=>onDelete(kind,item)}><Trash2 size={15}/></Action></div>}
function Bar({value,label,over=false}){const n=Math.max(0,Math.min(100,value));return <div className={'finance-bar'+(over?' over':'')} role="progressbar" aria-label={label} aria-valuenow={Math.round(n)} aria-valuemin={0} aria-valuemax={100}><span style={{width:n+'%'}}/></div>}
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const signed=t=>['Income','Savings withdrawal'].includes(t.type)?'+'+money(t.amount):'−'+money(t.amount);
export function FinancePage({data,date,month,setMonth,onEdit,onDelete,onBudget,onCopyBudget,onExport,onPayBill}){
 const f=data.finance,s=financeSummary(f,month),b=budgetFor(f,month);
 const [filter,setFilter]=useState('All'),[search,setSearch]=useState('');
 const [expanded,setExpanded]=useState(false);
 const visible=s.transactions.filter(t=>(filter==='All'||filter===t.type)&&(!search||[t.title,t.category,t.notes].some(v=>v.toLowerCase().includes(search.toLowerCase()))));
 const categories=s.category.filter(c=>c.actual||c.limit!==null);
 const maximum=Math.max(1,...categories.map(c=>Math.max(c.actual,c.limit??0)));
 const monthly=MONTHS.map(m=>({m,...financeSummary(f,m)}));
 const annual=monthly.reduce((v,m)=>({income:v.income+m.income,expense:v.expense+m.expense,savings:v.savings+m.savings,remaining:v.remaining+m.remaining}),{income:0,expense:0,savings:0,remaining:0});
 const addTx=(type='Expense',extra={})=>onEdit('transactions',null,{month,type,...extra});
 const edit=(kind,item)=>onEdit(kind,item,{month});
 const shift=n=>setMonth(MONTHS[MONTHS.indexOf(month)+n]);
 return <>
 <div className="finance-hero">
  <div><p className="academic-kicker">Your money · 2027</p><h1>Money with <em>intention.</em></h1><p>Know what comes in, what goes out, and what you’re saving for.</p></div>
  <div className="finance-hero-actions"><button className="outline" onClick={onExport}><Receipt size={16}/> Export CSV</button><Add primary onClick={()=>addTx()}>Add transaction</Add></div>
 </div>
 <div className="finance-month"><div className="finance-month-select"><Action label="Previous month" disabled={MONTHS.indexOf(month)===0} onClick={()=>MONTHS.indexOf(month)>0&&shift(-1)}><ChevronLeft size={21}/></Action><label className="sr-only" htmlFor="finance-month">Budget month</label><select id="finance-month" value={month} onChange={e=>setMonth(e.target.value)}>{MONTHS.map(m=><option key={m} value={m}>{monthName(m)}</option>)}</select><Action label="Next month" disabled={MONTHS.indexOf(month)===11} onClick={()=>MONTHS.indexOf(month)<11&&shift(1)}><ChevronRight size={21}/></Action></div><span>USD · Manual tracking</span></div>
 <div className="academic-stat-grid finance-stats">
 {[[ 'INCOME',s.income,'Received this month',ArrowDownLeft,'blue'],['EXPENSES',s.expense,'Spent this month',ArrowUpRight,'cream'],['NET SAVINGS',s.savings,'Deposits minus withdrawals',PiggyBank,'pink'],['CASH LEFT',s.remaining,'Income − expenses − net savings',Wallet,'pale']].map(([label,amount,desc,Icon,color])=><section key={label} className={'academic-stat '+color}><div><small>{label}</small><Icon size={18}/></div><strong>{money(amount)}</strong><p>{desc}</p></section>)}
 </div>
 <div className="finance-columns">
 <section className="panel finance-budget">
 <div className="section-top"><div><h2>Monthly <em>budget.</em></h2><p>Plan your month and compare with actual spending.</p></div><button className="outline" onClick={()=>onBudget(month)}><Pencil size={15}/> Edit budget</button></div>
 <div className="finance-plan"><div><span>Planned income</span><strong>{b.income===null?'—':money(b.income)}</strong><small>Actual {money(s.income)}</small></div><div><span>Expense budget</span><strong>{Object.keys(b.limits).length?money(s.planned):'—'}</strong><small>Actual {money(s.expense)}</small></div><div><span>Savings plan</span><strong>{b.savings===null?'—':money(b.savings)}</strong><small>Actual {money(s.savings)}</small></div></div>
 {b.income!==null&&<div className="finance-plan-total"><span>Planned cash left</span><strong>{money(b.income-s.planned-(b.savings??0))}</strong></div>}
 <div className="finance-subhead"><h3>Spending by category</h3><span>Actual / budget</span></div>
 {categories.length?categories.map(c=><div className="finance-category" key={c.name}><div><span>{c.name}</span><strong>{money(c.actual)} <small>/ {c.limit===null?'No budget':money(c.limit)}</small></strong></div><Bar value={c.limit===null?c.actual/maximum*100:c.limit===0?(c.actual?100:0):c.actual/c.limit*100} over={c.limit!==null&&c.actual>c.limit} label={c.name+' spending relative to '+(c.limit===null?'largest category':'budget')}/>{c.limit!==null&&c.actual>c.limit&&<p>{money(c.actual-c.limit)} over budget</p>}</div>):<p className="finance-empty">Set category budgets or add expenses to see your spending breakdown.</p>}
 {MONTHS.indexOf(month)>0&&<button className="text-button finance-copy" onClick={()=>onCopyBudget(month)}>Copy last month’s budget</button>}
 </section>
 <section className="panel finance-bills">
 <div className="section-top"><div><h2>Bills <em>& subscriptions.</em></h2><p>Recurring monthly payments</p></div><Add onClick={()=>onEdit('bills',null,{month})}>Add bill</Add></div>
 <div className="finance-bill-total"><span>Still to record</span><strong>{money(s.billsDue)}</strong><small>{s.bills.filter(b=>b.payment).length} of {s.bills.length} bills recorded</small></div>
 {!s.bills.length?<p className="finance-empty">Add rent, phone bills, subscriptions or other regular payments.</p>:s.bills.map(bill=><article className="finance-bill" key={bill.id}><div><h3>{bill.title}</h3><p>Due {dateLabel(bill.due)} · {bill.category}</p><strong>{money(bill.amount)}</strong></div><div className="finance-bill-actions"><Actions item={bill} kind="bills" onEdit={edit} onDelete={onDelete}/>{bill.payment?<span className="finance-paid"><CheckCircle2 size={15}/> {money(bill.payment.amount)} recorded</span>:<button className="outline" onClick={()=>onPayBill(bill,month)}>Record paid</button>}</div></article>)}
 {f.bills.some(b=>b.start>month||b.end<month)&&<details className="finance-bill-other"><summary>Other recurring bills</summary>{f.bills.filter(b=>b.start>month||b.end<month).map(bill=><div className="finance-bill" key={bill.id}><div><h3>{bill.title}</h3><p>{monthName(bill.start)} – {monthName(bill.end)}</p></div><Actions item={bill} kind="bills" onEdit={edit} onDelete={onDelete}/></div>)}</details>}
 <p className="finance-hint">Recording paid adds an expense to your ledger. No payments are made by the planner.</p>
 </section>
 </div>
 <section className="panel finance-ledger">
 <div className="section-top"><div><h2>Transaction <em>journal.</em></h2><p>{monthName(month)} · {s.transactions.length} entries</p></div><div className="finance-ledger-actions"><Add onClick={()=>addTx('Income')}>Income</Add><Add onClick={()=>addTx('Expense')}>Expense</Add><Add onClick={()=>addTx('Savings deposit')}>Savings</Add></div></div>
 <div className="finance-filter"><label>Type<select value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...TRANSACTION_TYPES].map(t=><option key={t}>{t}</option>)}</select></label><label>Search<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions…"/></label></div>
 {!visible.length?<p className="finance-empty">{s.transactions.length?'No matching transactions.':'Your journal is empty. Add income, purchases, or savings transfers.'}</p>:<div className="finance-table"><div className="finance-row finance-table-head"><span>Date</span><span>Description</span><span>Amount</span><span>Actions</span></div>{visible.map(t=><article className="finance-row" key={t.id}><span className="finance-date">{dateLabel(t.date)}</span><div className="finance-tx-copy"><h3>{t.title}</h3><p>{t.category} · {t.type}{t.goalId?' · '+(f.savingsGoals.find(g=>g.id===t.goalId)?.title??'Archived goal'):''}</p>{t.notes&&<p className="finance-note">{t.notes}</p>}</div><strong className={['Income','Savings withdrawal'].includes(t.type)?'finance-inflow':''}>{signed(t)}</strong><Actions item={t} kind="transactions" onEdit={edit} onDelete={onDelete}/></article>)}</div>}
 </section>
 <section className="panel finance-savings">
 <div className="section-top"><div><h2>Savings <em>goals.</em></h2><p>Track progress toward the things that matter to you.</p></div><Add onClick={()=>onEdit('savingsGoals',null,{month})}>Add goal</Add></div>
 {!f.savingsGoals.length?<p className="finance-empty">Create a goal for travel, grad school, moving, or anything you choose.</p>:<div className="finance-goal-grid">{f.savingsGoals.map(g=>{const amount=savingsBalance(f,g.id),percent=Math.max(0,Math.min(100,amount/g.target*100));return <article className="finance-goal" key={g.id}><div className="finance-goal-top"><h3>{g.title}</h3><Actions item={g} kind="savingsGoals" onEdit={edit} onDelete={onDelete}/></div><div className="finance-goal-amount"><strong>{money(amount)}</strong><span>of {money(g.target)}</span></div><Bar value={percent} label={g.title+' savings progress'}/><p>{Math.round(percent)}% · {money(Math.max(0,g.target-amount))} remaining</p>{g.notes&&<p className="finance-note">{g.notes}</p>}<button className="outline" onClick={()=>addTx('Savings deposit',{goalId:g.id})}><Plus size={14}/> Record deposit</button></article>})}</div>}
 <p className="finance-hint">Goal balances include opening savings and linked deposits minus withdrawals. Opening savings are not counted as this year’s income.</p>
 </section>
 <section className="panel finance-year"><div className="section-top"><div><h2>The year <em>in review.</em></h2><p>2027 totals across all recorded months</p></div><button className="outline" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}>{expanded?'Hide monthly breakdown':'View monthly breakdown'}</button></div><div className="finance-annual">{[['Income',annual.income],['Expenses',annual.expense],['Net savings',annual.savings],['Cash left',annual.remaining]].map(([k,v])=><div key={k}><span>{k}</span><strong>{money(v)}</strong></div>)}</div>
 {expanded&&<div className="finance-year-scroll"><table><thead><tr><th>Month</th><th>Income</th><th>Expenses</th><th>Net savings</th><th>Cash left</th></tr></thead><tbody>{monthly.map(m=><tr key={m.m}><td><button className="text-button" onClick={()=>{setMonth(m.m);window.scrollTo({top:0,behavior:'smooth'})}}>{monthName(m.m).split(' ')[0]}</button></td><td>{money(m.income)}</td><td>{money(m.expense)}</td><td>{money(m.savings)}</td><td>{money(m.remaining)}</td></tr>)}</tbody></table></div>}</section>
 </>;
}

const labels={transactions:'transaction',bills:'bill',savingsGoals:'savings goal',budget:'monthly budget'};
export const financeKindLabel=kind=>labels[kind];
const dollar=v=>v===null||v===undefined?'':(v/100).toFixed(2);
function Amount({name='amount',label='Amount ($)',defaultValue,required=true}){return <label className="field">{label}<input name={name} type="number" min="0" max="1000000000" step=".01" required={required} defaultValue={dollar(defaultValue)} placeholder="0.00"/></label>}
const options=arr=>arr.map(x=><option key={x}>{x}</option>);
export function FinanceForm({kind,item,context={},finance,date,onSave,onClose}){
 const m=context.month??date.slice(0,7),bill=context.bill;
 const [type,setType]=useState(item?.type??context.type??'Expense');
 const [category,setCategory]=useState(item?.category??bill?.category??'Other');
 const [error,setError]=useState('');
 const linked=!!(item?.billId||bill);
 const budget=budgetFor(finance,m);
 const categories=type==='Income'?INCOME_CATEGORIES:EXPENSE_CATEGORIES;
 const title=kind==='budget'?'':item?.title??bill?.title??'';
 const fail=msg=>{setError(msg);return};
 function submit(e){
   e.preventDefault();setError('');const fd=new FormData(e.currentTarget), get=k=>String(fd.get(k)??'').trim(), amount=k=>parseMoney(get(k));
   if(kind==='budget'){
     const read=k=>get(k)===''?null:amount(k);
     const income=read('income'),savings=read('savings'),limits={};
     if((get('income')&&income===null)||(get('savings')&&savings===null))return fail('Enter valid dollar amounts.');
     for(const c of EXPENSE_CATEGORIES){if(get(c)!==''){const n=amount(c);if(n===null)return fail('Enter valid category amounts.');limits[c]=n}}
     onSave({income,savings,limits});return;
   }
   if(!get('title'))return fail('Enter a name.');
   if(kind==='transactions'){
     const a=amount('amount');if(!a)return fail('Enter an amount greater than zero.');
     const t=linked?'Expense':type, d=get('date');
     if(!/^2027-\d{2}-\d{2}$/.test(d)||d.slice(0,7)!==m)return fail('Choose a date within the selected month.');
     onSave({title:get('title'),type:t,date:d,amount:a,category:['Income','Expense'].includes(t)?get('category'):'Savings',notes:get('notes'),goalId:t.startsWith('Savings')?get('goalId'):'',billId:item?.billId??bill?.id??''});
   }else if(kind==='bills'){
     const a=amount('amount');if(!a)return fail('Enter an amount greater than zero.');
     if(get('start')>get('end'))return fail('The end month must not come before the starting month.');
     onSave({title:get('title'),amount:a,category:get('category'),day:Number(get('day')),start:get('start'),end:get('end')});
   }else{
     const target=amount('target'),opening=amount('opening');if(!target||opening===null)return fail('Enter a positive target and a valid opening balance.');
     onSave({title:get('title'),target,opening,notes:get('notes')});
   }
 }
 return <form onSubmit={submit}>
 {kind==='budget'?<><p>Plan {monthName(m)}. Leave a field blank if you don’t want a budget for it.</p><Amount name="income" label="Planned income ($)" defaultValue={budget.income} required={false}/><Amount name="savings" label="Planned net savings ($)" defaultValue={budget.savings} required={false}/><h3>Expense limits</h3><div className="finance-budget-fields">{EXPENSE_CATEGORIES.map(c=><Amount key={c} name={c} label={c+' ($)'} defaultValue={budget.limits[c]} required={false}/>)}</div></>:<>
 <label className="field">{kind==='transactions'?'Description':kind==='bills'?'Bill name':'Goal name'}<input name="title" defaultValue={title} required maxLength={150} autoFocus/></label>
 {kind==='transactions'?<>
 {!linked&&<label className="field">Type<select value={type} onChange={e=>{setType(e.target.value);setCategory(e.target.value==='Income'?'Other income':'Other')}}>{options(TRANSACTION_TYPES)}</select></label>}
 <label className="field">Date<input name="date" type="date" min={m+'-01'} max={m+'-'+String(new Date(2027,Number(m.slice(5)),0).getDate()).padStart(2,'0')} defaultValue={item?.date??(bill?billDate(bill,m):date.slice(0,7)===m?date:m+'-01')} required/></label>
 <Amount defaultValue={item?.amount??bill?.amount}/>
 {(type==='Income'||type==='Expense'||linked)?<label className="field">Category<select name="category" value={categories.includes(category)?category:categories.at(-1)} onChange={e=>setCategory(e.target.value)}>{options(categories)}</select></label>:<label className="field">Savings goal (optional)<select name="goalId" defaultValue={item?.goalId??context.goalId??''}><option value="">Unallocated savings</option>{finance.savingsGoals.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}{item?.goalId&&!finance.savingsGoals.some(g=>g.id===item.goalId)&&<option value={item.goalId}>Archived goal</option>}</select></label>}
 <label className="field">Notes (optional)<textarea name="notes" rows={3} maxLength={2000} defaultValue={item?.notes??''}/></label>
 </>:kind==='bills'?<>
 <Amount defaultValue={item?.amount}/><label className="field">Category<select name="category" defaultValue={item?.category??'Subscriptions'}>{options(EXPENSE_CATEGORIES)}</select></label>
 <label className="field">Due day of month<input name="day" type="number" min="1" max="31" step="1" required defaultValue={item?.day??1}/></label>
 <div className="time-fields"><label className="field">First month<select name="start" defaultValue={item?.start??m}>{MONTHS.map(x=><option key={x} value={x}>{monthName(x)}</option>)}</select></label><label className="field">Last month<select name="end" defaultValue={item?.end??MONTHS.at(-1)}>{MONTHS.map(x=><option key={x} value={x}>{monthName(x)}</option>)}</select></label></div>
 <p>For shorter months, a due day beyond the last day is moved to the last day.</p>
 </>:<><Amount name="target" label="Target amount ($)" defaultValue={item?.target}/><Amount name="opening" label="Already saved before tracking ($)" defaultValue={item?.opening??0}/><label className="field">Notes (optional)<textarea name="notes" rows={3} maxLength={2000} defaultValue={item?.notes??''}/></label></>}
 </>}
 {error&&<p role="alert">{error}</p>}
 <div className="modal-actions"><button className="outline" type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">{bill?'Record expense':'Save '+labels[kind]}</button></div>
 </form>
}
