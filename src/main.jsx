import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LayoutGrid, CalendarDays, GraduationCap, Heart, BriefcaseBusiness, Wallet, BookOpen, UserRound, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Download, Upload, Settings, Check, Menu, X, Star} from 'lucide-react';
import {dateKey,defaultDate,initialData,defaultTasks,tasksFor,loadData,validateData,STORAGE_KEY,SECTIONS,uid,prettyDate,eventsFor,normalizeData} from './data.js';
import './style.css';
import {PersonalPage,PersonalForm,personalKindLabel} from './PersonalPage.jsx';
import {JournalPage} from './JournalPage.jsx';
import {journalDetailFor,journalEntries} from './personal.js';
import {FinancePage,FinanceForm,financeKindLabel} from './FinancePage.jsx';
import {MONTHS,budgetFor} from './finance.js';
import {CareerPage, CareerForm, careerKindLabel} from './CareerPage.jsx';
import VerseCard from './VerseCard.jsx';
import { AcademicPage, CourseForm, AssignmentForm, AcademicSettingsForm } from './AcademicPage.jsx';
import { academicAssignments } from './academic.js';
import { WellnessPage, ActivityForm, RoutineForm } from './WellnessPage.jsx';
import { checkinFor } from './wellness.js';
import { FoodJournal, FoodForm } from './FoodJournal.jsx';
import { foodFor } from './food.js';
import { WeekStrip, Schedule, EventForm, Priorities, DailyNotes } from './PlannerParts.jsx';
const NAV=[['Overview',LayoutGrid],['Planner',CalendarDays],['Academics',GraduationCap],['Wellness',Heart],['Career',BriefcaseBusiness],['Finances',Wallet],['Personal',UserRound],['Journal',BookOpen]];
function IconButton({label,children,...props}){return <button type="button" className="icon-button" aria-label={label} title={label} {...props}>{children}</button>}
function Progress({value}){return <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Completion"><span style={{width:value+'%'}}/></div>}
function Modal({title,onClose,children}){const ref=useRef();useEffect(()=>{ref.current.showModal()},[]);return <dialog ref={ref} onCancel={e=>{e.preventDefault();onClose()}}><div className="modal-head"><h2>{title}</h2><IconButton label="Close" onClick={onClose}><X size={20}/></IconButton></div>{children}</dialog>}
function App(){
 const [data,setData]=useState(()=>loadData(localStorage)),[page,setPage]=useState('Overview'),[date,setDate]=useState(defaultDate),[modal,setModal]=useState(null),[menu,setMenu]=useState(false),[status,setStatus]=useState('Saved on this device'),[notice,setNotice]=useState('');
 const [financeMonth,setFinanceMonth]=useState(()=>defaultDate().slice(0,7));
 const file=useRef(null); const tasks=tasksFor(data,date);const done=tasks.filter(t=>t.done).length;const pct=tasks.length?Math.round(done/tasks.length*100):0;
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));setStatus('Saved on this device')}catch{setStatus('Storage unavailable — export a backup')}},[data]);
 const setTasks=updater=>setData(old=>({...old,days:{...old.days,[date]:updater(tasksFor(old,date))}}));
 const changePage=p=>{setPage(p);setMenu(false);window.scrollTo({top:0,behavior:'smooth'})};
 const openTask=(task=null,category='Personal',priority=false)=>task?.assignment?openAssignment({...task,date}):task?.wellnessActivity?openActivity({...task,date}):setModal({type:'task',task,category,priority});
 const editPersonal=(kind,item,context={})=>setModal({type:'personal',kind,item,context});
 const savePersonal=values=>{
   const {kind,item}=modal,id=item?.id??uid();
   setData(d=>({...d,personal:{...d.personal,[kind]:item?d.personal[kind].map(x=>x.id===id?{...values,id}:x):[...d.personal[kind],{...values,id}]}}));setModal(null);
 };
 const deletePersonal=(kind,item)=>{if(!confirm('Delete '+item.title+'?'))return;setData(d=>({...d,personal:{...d.personal,[kind]:d.personal[kind].filter(x=>x.id!==item.id)}}))};
 const togglePersonal=id=>setData(d=>({...d,personal:{...d.personal,list:d.personal.list.map(x=>x.id===id?{...x,done:!x.done}:x)}}));
 const updateJournalBody=value=>setData(d=>({...d,journal:{...d.journal,[date]:value}}));
 const updateJournalDetails=patch=>setData(d=>({...d,journalDetails:{...d.journalDetails,[date]:{...journalDetailFor(d,date),...patch}}}));
 const exportJournal=()=>{
   const entries=journalEntries(data).slice().reverse();
   const text=entries.map(e=>[e.date,e.title,e.mood?'Mood: '+e.mood:'',e.favorite?'Favorite':'',e.prompt?'Prompt: '+e.prompt:'',e.body,e.gratitude?'Gratitude: '+e.gratitude:'',e.highlight?'Little win: '+e.highlight:'',e.tomorrow?'Tomorrow: '+e.tomorrow:''].filter(Boolean).join('\n')).join('\n\n———\n\n');
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='becoming-2027-journal.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Journal exported as a text file.');
 };
 const personalProps={data,date,onEdit:editPersonal,onDelete:deletePersonal,onToggle:togglePersonal,onNotes:value=>setData(d=>({...d,notes:{...d.notes,Personal:value}})),onPickDate:d=>{setDate(d);changePage('Planner')}};
 const journalProps={data,date,setDate,onBody:updateJournalBody,onDetails:updateJournalDetails,onExport:exportJournal};
 const editFinance=(kind,item,context={})=>setModal({type:'finance',kind,item,context});
 const saveFinance=values=>{
   const {kind,item,context}=modal,id=item?.id??uid();
   if(kind==='budget'){setData(d=>({...d,finance:{...d.finance,budgets:{...d.finance.budgets,[context.month]:values}}}));setModal(null);return}
   if(kind==='transactions'&&values.billId&&data.finance.transactions.some(t=>t.id!==id&&t.billId===values.billId&&t.date.slice(0,7)===values.date.slice(0,7))){setNotice('This bill is already recorded for that month.');setModal(null);return}
   setData(d=>({...d,finance:{...d.finance,[kind]:item?d.finance[kind].map(x=>x.id===id?{...values,id}:x):[...d.finance[kind],{...values,id}]}}));setModal(null);
 };
 const deleteFinance=(kind,item)=>{
   const message=kind==='bills'?'Delete this recurring bill? Recorded expenses will stay in your journal.':kind==='savingsGoals'?'Delete this savings goal? Its recorded transfers will stay in your journal.':'Delete this transaction?';
   if(!confirm(message))return;
   setData(d=>({...d,finance:{...d.finance,[kind]:d.finance[kind].filter(x=>x.id!==item.id)}}));
 };
 const copyFinanceBudget=month=>{
   const prior=MONTHS[MONTHS.indexOf(month)-1];if(!prior||!data.finance.budgets[prior]){setNotice('No budget has been set for the previous month.');return}
   if(data.finance.budgets[month]&&!confirm('Replace this month’s planned budget? Transactions will not change.'))return;
   setData(d=>({...d,finance:{...d.finance,budgets:{...d.finance.budgets,[month]:{...budgetFor(d.finance,prior),limits:{...budgetFor(d.finance,prior).limits}}}}}));
 };
 const exportFinance=()=>{
   const safe=v=>{let x=String(v??'');if(/^[=+@-]/.test(x.trim()))x="'"+x;return '"'+x.replaceAll('"','""')+'"'};
   const rows=[['Date','Description','Type','Category','Amount (USD)','Savings goal','Notes'],...data.finance.transactions.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,t.title,t.type,t.category,(t.amount/100).toFixed(2),data.finance.savingsGoals.find(g=>g.id===t.goalId)?.title??'',t.notes])];
   const url=URL.createObjectURL(new Blob([rows.map(r=>r.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='becoming-2027-transactions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('2027 transaction CSV downloaded.');
 };
 const financeProps={data,date,month:financeMonth,setMonth:setFinanceMonth,onEdit:editFinance,onDelete:deleteFinance,onBudget:m=>editFinance('budget',null,{month:m}),onCopyBudget:copyFinanceBudget,onExport:exportFinance,onPayBill:(bill,month)=>editFinance('transactions',null,{bill,month,type:'Expense'})};
 const editCareer=(kind,item)=>setModal({type:'career',kind,item});
 const saveCareer=values=>{
   const {kind,item}=modal,id=item?.id??uid();
   setData(d=>({...d,career:{...d.career,[kind]:item?d.career[kind].map(x=>x.id===id?{...values,id}:x):[...d.career[kind],{...values,id}]}}));
   setModal(null);
 };
 const deleteCareer=(kind,item)=>{if(!confirm('Delete '+item.title+'?'))return;setData(d=>({...d,career:{...d.career,[kind]:d.career[kind].filter(x=>x.id!==item.id)}}))};
 const toggleCareer=id=>setData(d=>({...d,career:{...d.career,checklist:d.career.checklist.map(x=>x.id===id?{...x,done:!x.done}:x)}}));
 const careerProps={data,date,onEdit:editCareer,onDelete:deleteCareer,onToggle:toggleCareer,onPickDate:d=>{setDate(d);changePage('Planner')}};
 const openFood=(entry=null,meal='Breakfast')=>setModal({type:'food',entry,meal});
 const saveFood=values=>{
   const id=modal.entry?.id??uid();
   setData(d=>({...d,food:{...d.food,days:{...d.food.days,[date]:modal.entry?foodFor(d,date).map(e=>e.id===id?{...values,id}:e):[...foodFor(d,date),{...values,id}]}}}));
   setModal(null);
 };
 const deleteFood=entry=>setData(d=>({...d,food:{...d.food,days:{...d.food.days,[date]:foodFor(d,date).filter(e=>e.id!==entry.id)}}}));
 const foodProps={data,date,onAdd:meal=>openFood(null,meal),onEdit:entry=>openFood(entry),onDelete:deleteFood,onToggleCalories:()=>setData(d=>({...d,food:{...d.food,showCalories:!d.food.showCalories}}))};
 const openActivity=activity=>setModal({type:'wellnessActivity',activity});
 const openRoutine=routine=>setModal({type:'routine',routine});
 const updateCheckin=values=>setData(d=>({...d,wellness:{...d.wellness,checkins:{...d.wellness.checkins,[date]:{...checkinFor(d,date),...values}}}}));
 const saveActivity=values=>{
   const previous=modal.activity,id=previous?.id??uid(),newDate=values.date;
   setData(d=>{
     const days={...d.days};
     if(previous)days[previous.date]=tasksFor(d,previous.date).filter(t=>t.id!==id);
     const list=days[newDate]??tasksFor(d,newDate);
     const task={id,title:values.title,category:'Wellness',done:values.done,priority:!!previous?.priority&&list.filter(t=>t.priority).length<3,wellnessActivity:{type:values.type,minutes:values.minutes}};
     days[newDate]=[...list,task];return {...d,days};
   });setModal(null);
 };
 const deleteActivity=activity=>{if(!confirm('Delete this activity from Wellness and Planner?'))return;setData(d=>({...d,days:{...d.days,[activity.date]:tasksFor(d,activity.date).filter(t=>t.id!==activity.id)}}))};
 const saveRoutine=values=>{const id=modal.routine?.id??uid();setData(d=>({...d,wellness:{...d.wellness,routines:modal.routine?d.wellness.routines.map(r=>r.id===id?{...r,...values}:r):[...d.wellness.routines,{...values,id,active:true}]}}));setModal(null)};
 const toggleRoutine=id=>setData(d=>{const checked=d.wellness.routineDays[date]??[];return {...d,wellness:{...d.wellness,routineDays:{...d.wellness.routineDays,[date]:checked.includes(id)?checked.filter(x=>x!==id):[...checked,id]}}}});
 const archiveRoutine=routine=>{if(!confirm('Archive this routine? Past checkmarks will be kept in your backup.'))return;setData(d=>({...d,wellness:{...d.wellness,routines:d.wellness.routines.map(r=>r.id===routine.id?{...r,active:false}:r)}}))};
 const wellnessProps={data,date,setDate,onCheckin:updateCheckin,onActivity:openActivity,onComplete:t=>completeTask(t.id),onDeleteActivity:deleteActivity,onRoutine:openRoutine,onToggleRoutine:toggleRoutine,onArchiveRoutine:archiveRoutine,onOpenPlanner:d=>{setDate(d);changePage('Planner')}};
 const openCourse=course=>setModal({type:'course',course});
 const openAssignment=(assignment,courseId='')=>setModal({type:'assignment',assignment,courseId});
 const openAcademicSettings=()=>setModal({type:'academicSettings'});
 const saveCourse=course=>{
   const id=modal.course?.id??uid();
   setData(d=>({...d,academic:{...d.academic,courses:modal.course?d.academic.courses.map(c=>c.id===id?{...course,id}:c):[...d.academic.courses,{...course,id}]}}));
   setModal(null);
 };
 const saveAcademicSettings=settings=>{setData(d=>({...d,academic:{...d.academic,...settings}}));setModal(null)};
 const saveAssignment=values=>{
   const existing=modal.assignment;
   const newDate=values.date;
   const id=existing?.id??uid();
   setData(d=>{
     const days={...d.days};
     if(existing)days[existing.date]=tasksFor(d,existing.date).filter(t=>t.id!==id);
     const list=days[newDate]??tasksFor(d,newDate);
     const assignment={courseId:values.courseId,type:values.type,earned:values.earned,possible:values.possible};
     const task={id,title:values.title,category:'Academics',done:existing?.done??false,priority:!!existing?.priority&&list.filter(t=>t.priority).length<3,assignment};
     days[newDate]=[...list,task];
     return {...d,days};
   });
   setModal(null);
 };
 const deleteCourse=course=>{
   if(academicAssignments(data).some(t=>t.assignment.courseId===course.id)){setNotice('Reassign or remove this class’s assignments before deleting the class.');return}
   if(!confirm('Delete this class?'))return;
   setData(d=>({...d,academic:{...d.academic,courses:d.academic.courses.filter(c=>c.id!==course.id)}}));
 };
 const deleteAssignment=assignment=>{if(!confirm('Delete this assignment from Academics and the Planner?'))return;setData(d=>({...d,days:{...d.days,[assignment.date]:tasksFor(d,assignment.date).filter(t=>t.id!==assignment.id)}}))};
 const completeAssignment=assignment=>setData(d=>({...d,days:{...d.days,[assignment.date]:tasksFor(d,assignment.date).map(t=>t.id===assignment.id?{...t,done:!t.done}:t)}}));
 const pickAssignmentDate=date=>{setDate(date);changePage('Planner')};
 const academicProps={data,date,onCourse:openCourse,onAssignment:openAssignment,onAcademicSettings:openAcademicSettings,onDeleteCourse:deleteCourse,onDeleteAssignment:deleteAssignment,onComplete:completeAssignment,onPickDate:pickAssignmentDate};
 const togglePriority=id=>{
   const selected=tasks.find(t=>t.id===id);
   if (!selected) return;
   if (!selected.priority && tasks.filter(t=>t.priority).length>=3) {setNotice('Choose up to three priorities each day. Unstar one to add another.');return}
   setTasks(list=>list.map(t=>t.id===id?{...t,priority:!t.priority}:t));
 };
 const completeTask=id=>setTasks(list=>list.map(t=>t.id===id?{...t,done:!t.done}:t));
 const openEvent=event=>setModal({type:'event',event});
 const saveEvent=event=>{
   const id=modal.event?.id??uid();
   setData(d=>({...d,events:modal.event?d.events.map(e=>e.id===id?{...event,id}:e):[...d.events,{...event,id}]}));
   if(!modal.event||modal.event.date!==event.date)setDate(event.date);setModal(null);
 };
 const deleteEvent=event=>{
   if(event.repeat!=='none'&&!confirm('Delete this entire recurring event series?'))return;
   setData(d=>({...d,events:d.events.filter(e=>e.id!==event.id)}));
 };
 const notesProps={date,value:data.dailyNotes[date],onChange:value=>setData(d=>({...d,dailyNotes:{...d.dailyNotes,[date]:value}}))};
 const priorityProps={tasks,onToggle:togglePriority,onComplete:completeTask,onAdd:()=>openTask(null,'Personal',true)};
 const scheduleProps={data,date,setDate,onEdit:openEvent,onDelete:deleteEvent};
 const openGoal=(goal=null,category='Personal')=>setModal({type:'goal',goal,category});
 const exportData=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='becoming-2027-backup-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Backup downloaded.')};
 const importData=async e=>{const selected=e.target.files?.[0];e.target.value='';if(!selected)return;try{const parsed=JSON.parse(await selected.text());if(!validateData(parsed))throw Error('Invalid planner backup');if(confirm('Replace your current planner with this backup?')){setData(normalizeData(parsed));setNotice('Your backup was restored.')}}catch{setNotice('Could not restore. Choose a valid Becoming JSON backup.')}};
 function Tasks({category,showDate=true}){const visible=category?tasks.filter(t=>t.category===category):tasks;return <section className="panel task-panel"><div className="section-top"><div><h2>The daily <em>edit.</em></h2>{showDate&&<p>{prettyDate(date)} · {visible.filter(t=>t.done).length} of {visible.length} complete</p>}</div><button className="outline" onClick={()=>openTask(null,category??'Personal')}><Plus size={16}/> Add task</button></div><div className="task-list">{visible.length?visible.map(t=><div className="task" key={t.id}><label className={t.done?'checked':''}><input type="checkbox" checked={t.done} onChange={()=>setTasks(list=>list.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/><span>{t.title}</span></label><div className="task-actions"><button className={'icon-button priority-star '+(t.priority?'starred':'')} title={t.priority?'Remove priority':'Mark as priority'} aria-label={(t.priority?'Remove priority ':'Mark as priority ')+t.title} aria-pressed={!!t.priority} onClick={()=>togglePriority(t.id)}><Star size={16} fill={t.priority?'currentColor':'none'}/></button><IconButton label={'Edit '+t.title} onClick={()=>openTask(t)}><Pencil size={15}/></IconButton><IconButton label={'Delete '+t.title} onClick={()=>t.assignment?deleteAssignment({...t,date}):t.wellnessActivity?deleteActivity({...t,date}):setTasks(list=>list.filter(x=>x.id!==t.id))}><Trash2 size={15}/></IconButton></div></div>):<p className="empty">Nothing planned yet. Add a task when you're ready.</p>}</div></section>}
 function Goals({category}){const list=data.goals.filter(g=>!category||g.category===category);return <section className="panel"><div className="section-top"><div><h2>My <em>goals.</em></h2><p>{list.filter(x=>x.progress===100).length} of {list.length} completed</p></div><button className="outline" onClick={()=>openGoal(null,category??'Personal')}><Plus size={16}/> Add goal</button></div>{list.length?list.map(g=><article className="goal" key={g.id}><div className="goal-head"><div><small>{g.category}</small><h3>{g.title}</h3></div><div className="task-actions"><IconButton label={'Edit '+g.title} onClick={()=>openGoal(g)}><Pencil size={15}/></IconButton><IconButton label={'Delete '+g.title} onClick={()=>setData(d=>({...d,goals:d.goals.filter(x=>x.id!==g.id)}))}><Trash2 size={15}/></IconButton></div></div><div className="goal-progress"><input aria-label={'Progress for '+g.title} type="range" min="0" max="100" step="5" value={g.progress} onChange={e=>{const progress=Number(e.target.value);setData(d=>({...d,goals:d.goals.map(x=>x.id===g.id?{...x,progress}:x)}))}}/><span>{g.progress}%</span></div><Progress value={g.progress}/></article>):<p className="empty">Set a goal and track your progress throughout the year.</p>}</section>}
 function Calendar(){const current=new Date(date+'T12:00:00'),month=current.getMonth(),year=current.getFullYear(),start=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();const shift=n=>{const next=new Date(year,month+n,1);if(next.getFullYear()===2027)setDate(dateKey(next))};return <section className="panel calendar"><div className="section-top"><h2>{current.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div className="task-actions"><IconButton label="Previous month" disabled={month===0} onClick={()=>shift(-1)}><ChevronLeft size={20}/></IconButton><IconButton label="Next month" disabled={month===11} onClick={()=>shift(1)}><ChevronRight size={20}/></IconButton></div></div><div className="calendar-grid">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=><small key={x}>{x}</small>)}{Array.from({length:start},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const key=dateKey(new Date(year,month,i+1));return <button className={date===key?'selected':''} onClick={()=>setDate(key)} key={key} aria-label={prettyDate(key)} aria-pressed={date===key}>{i+1}{(data.days[key]?.some(t=>t.done||t.assignment||t.wellnessActivity)||eventsFor(data,key).length>0)&&<i/>}</button>})}</div></section>}
 const daysTo=Math.ceil((new Date(data.milestoneDate+'T12:00:00')-new Date(date+'T12:00:00'))/86400000);
 const welcomeHour=new Date().getHours(),greeting=welcomeHour<12?'Good morning':welcomeHour<18?'Good afternoon':'Good evening';
 const descriptions={Academics:'Make this next chapter count.',Wellness:'Make space for movement, rest and feeling your best.',Career:'Build a future you are proud of.',Finances:'Plan your priorities and save with intention.',Personal:'Make time for what matters to you.'};
 return <><header className="site-header"><div className="header-inner"><button className="brand" onClick={()=>changePage('Overview')}><span>becoming.</span><small>THE 2027 LIFE PLANNER</small></button><div className="header-right"><span className="save-status"><Check size={14}/>{status}</span><IconButton label="Backup and settings" onClick={()=>setModal({type:'settings'})}><Settings size={20}/></IconButton><button className="avatar" aria-label="Edit profile" onClick={()=>setModal({type:'profile'})}>{data.name.trim().charAt(0).toUpperCase()||'A'}</button><button className="mobile-menu icon-button" aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></div><nav className={menu?'nav open':'nav'} aria-label="Planner navigation">{NAV.map(([p,Icon])=><button key={p} onClick={()=>changePage(p)} className={page===p?'active':''} aria-current={page===p?'page':undefined}><Icon size={16} strokeWidth={1.6}/>{p}</button>)}</nav></header>
 <main>
 {notice&&<div className="notice" role="status">{notice}<IconButton label="Dismiss message" onClick={()=>setNotice('')}><X size={16}/></IconButton></div>}
 {page==='Overview'?<><section className="hero"><div className="hero-copy"><div className="hero-greeting">{greeting}, {data.name}.</div><h1>A beautiful life,<br/><em>by intention.</em></h1><div className="hero-bottom"><span>YOUR PERSONAL PLANNER · 2027</span><span className="hero-date"><CalendarDays size={15}/>{prettyDate(date)}</span></div></div><div className="hero-image"><img src={import.meta.env.BASE_URL+'sailboat.png'} alt="Vintage white sailboat on calm coastal waters"/></div></section>
 <div className="dashboard-grid"><section className="tile blue"><div className="tile-top"><small>THE YEAR AHEAD</small><IconButton label="Edit annual intention" onClick={()=>setModal({type:'intention'})}><Pencil size={17}/></IconButton></div><h2>{data.intention}</h2><button className="text-button" onClick={()=>changePage('Planner')}>My intentions for 2027 <ChevronRight size={15}/></button></section><section className="tile cream"><div className="tile-top"><small>THE NEXT CHAPTER</small><IconButton label="Edit milestone" onClick={()=>setModal({type:'milestone'})}><Pencil size={17}/></IconButton></div><h2>{new Date(data.milestoneDate+'T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><em className="milestone-name">{data.milestone}</em><p>{daysTo>0?daysTo+' days from selected date':daysTo===0?'Today is the day!':'Milestone date passed'}</p></section><section className="tile pink"><div className="tile-top"><small>DAILY TASKS</small><Heart size={17} strokeWidth={1.4}/></div><h2>{done} <span className="denominator">/ {tasks.length}</span></h2><Progress value={pct}/><p>{pct}% of today's tasks complete</p></section><section className="tile stripe"><div className="stripe-inner"><em>Quiérete<br/>mucho.</em></div></section></div>
 <div className="overview-lower overview-day"><div className="planner-stack">{Tasks({})}<Priorities {...priorityProps}/></div><div className="planner-stack"><Schedule {...scheduleProps} compact/>{Calendar()}</div></div><DailyNotes {...notesProps}/><div className="spanish-footer">Vive a tu manera.</div></>:page==='Planner'?<><div className="page-title"><h1>Your <em>planner.</em></h1><p>{prettyDate(date)} · Make room for what matters.</p></div><WeekStrip date={date} setDate={setDate} data={data}/><div className="planner-columns"><div className="planner-stack"><Schedule {...scheduleProps}/><DailyNotes {...notesProps}/><VerseCard date={date}/></div><div className="planner-stack"><Priorities {...priorityProps}/>{Tasks({})}{Calendar()}</div></div>{Goals({})}</>:page==='Academics'?<><AcademicPage {...academicProps}/>{Goals({category:'Academics'})}</>:page==='Wellness'?<><WellnessPage {...wellnessProps}/><FoodJournal {...foodProps}/>{Goals({category:'Wellness'})}</>:page==='Career'?<><CareerPage {...careerProps}/>{Goals({category:'Career'})}{data.notes.Career&&<section className="panel"><h2>Saved career notes.</h2><label className="field"><span className="sr-only">Career notes</span><textarea rows={5} value={data.notes.Career} onChange={e=>{const value=e.target.value;setData(d=>({...d,notes:{...d.notes,Career:value}}))}}/></label></section>}</>:page==='Finances'?<><FinancePage {...financeProps}/>{data.notes.Finances&&<section className="panel"><h2>Saved finance notes.</h2><label className="field"><span className="sr-only">Finance notes</span><textarea rows={5} value={data.notes.Finances} onChange={e=>{const value=e.target.value;setData(d=>({...d,notes:{...d.notes,Finances:value}}))}}/></label></section>}{data.goals.some(g=>g.category==='Finances')&&Goals({category:'Finances'})}</>:page==='Personal'?<><PersonalPage {...personalProps}/>{Goals({category:'Personal'})}</>:page==='Journal'?<JournalPage {...journalProps}/>:<><div className="page-title"><h1>Your <em>{page.toLowerCase()}.</em></h1><p>{descriptions[page]}</p></div><div className="overview-lower">{Tasks({category:page})}{Calendar()}</div>{Goals({category:page})}<section className="panel"><h2>Notes</h2><label className="field"><span className="sr-only">{page} notes</span><textarea rows={6} placeholder="Add plans, ideas and reminders…" value={data.notes[page]??''} onChange={e=>{const value=e.target.value;setData(d=>({...d,notes:{...d.notes,[page]:value}}))}}/></label></section></>}
 </main><footer>becoming. <span>·</span> 2027</footer><input type="file" accept=".json,application/json" ref={file} onChange={importData} hidden/>
 {modal&&<Modal title={{task:modal.task?'Edit task':'New task',goal:modal.goal?'Edit goal':'New goal',event:modal.event?'Edit event':'New event',course:modal.course?'Edit class':'Add class',assignment:modal.assignment?'Edit assignment':'Add assignment',academicSettings:'Academic settings',wellnessActivity:modal.activity?'Edit activity':'Add activity',routine:modal.routine?'Edit routine':'Add routine',food:modal.entry?'Edit food':'Add food',career:(modal.item?'Edit ':'Add ')+careerKindLabel(modal.kind),personal:(modal.item?'Edit ':'Add ')+personalKindLabel(modal.kind),finance:modal.kind==='budget'?'Edit monthly budget':modal.context?.bill?'Record bill payment':(modal.item?'Edit ':'Add ')+financeKindLabel(modal.kind),profile:'Your profile',intention:'Your yearly intention',milestone:'Your next chapter',settings:'Planner settings'}[modal.type]} onClose={()=>setModal(null)}>
 {modal.type==='personal'?<PersonalForm kind={modal.kind} item={modal.item} context={modal.context} date={date} onSave={savePersonal} onClose={()=>setModal(null)}/>:modal.type==='finance'?<FinanceForm kind={modal.kind} item={modal.item} context={modal.context} finance={data.finance} date={date} onSave={saveFinance} onClose={()=>setModal(null)}/>:modal.type==='career'?<CareerForm kind={modal.kind} item={modal.item} onSave={saveCareer} onClose={()=>setModal(null)}/>:modal.type==='food'?<FoodForm entry={modal.entry} meal={modal.meal} showCalories={data.food.showCalories} onSave={saveFood} onClose={()=>setModal(null)}/>:modal.type==='wellnessActivity'?<ActivityForm activity={modal.activity} date={date} onSave={saveActivity} onClose={()=>setModal(null)}/>:modal.type==='routine'?<RoutineForm routine={modal.routine} onSave={saveRoutine} onClose={()=>setModal(null)}/>:modal.type==='course'?<CourseForm course={modal.course} onSave={saveCourse} onClose={()=>setModal(null)}/>:modal.type==='assignment'?<AssignmentForm assignment={modal.assignment} courseId={modal.courseId} courses={data.academic.courses} date={date} onSave={saveAssignment} onClose={()=>setModal(null)}/>:modal.type==='academicSettings'?<AcademicSettingsForm academic={data.academic} onSave={saveAcademicSettings} onClose={()=>setModal(null)}/>:modal.type==='event'?<EventForm key={modal.event?.id??'new'} event={modal.event} date={date} onSave={saveEvent} onClose={()=>setModal(null)}/>:modal.type==='settings'?<div className="settings"><p>Your planner information stays in this browser. Export a backup to transfer it to another device or protect your data.</p><button className="primary" onClick={exportData}><Download size={17}/> Export JSON backup</button><button className="outline" onClick={()=>file.current.click()}><Upload size={17}/> Restore JSON backup</button><button className="outline" onClick={()=>setModal({type:'profile'})}><UserRound size={17}/> Edit profile</button></div>:<form onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget),title=String(fd.get('title')??'').trim(),category=String(fd.get('category')??'Personal');
 if(modal.type==='task'&&title){const t={id:modal.task?.id??uid(),title,category,done:modal.task?.done??false,priority:modal.task?.priority??(!!modal.priority&&tasks.filter(t=>t.priority).length<3)};setTasks(list=>modal.task?list.map(x=>x.id===t.id?t:x):[...list,t])}
 if(modal.type==='goal'&&title){const g={id:modal.goal?.id??uid(),title,category,progress:Number(fd.get('progress'))};setData(d=>({...d,goals:modal.goal?d.goals.map(x=>x.id===g.id?g:x):[...d.goals,g]}))}
 if(modal.type==='profile'&&title)setData(d=>({...d,name:title}));
 if(modal.type==='intention'&&title)setData(d=>({...d,intention:title}));
 if(modal.type==='milestone'&&title)setData(d=>({...d,milestone:title,milestoneDate:String(fd.get('date'))}));
 if(!title)return;setModal(null)}}>
 <label className="field">{modal.type==='profile'?'Your name':modal.type==='intention'?'Intention':modal.type==='milestone'?'Milestone':'Title'}<input name="title" required maxLength={modal.type==='intention'?80:160} defaultValue={modal.task?.title??modal.goal?.title??(modal.type==='profile'?data.name:modal.type==='intention'?data.intention:modal.type==='milestone'?data.milestone:'')} autoFocus/></label>
 {['task','goal'].includes(modal.type)&&<label className="field">Category<select name="category" defaultValue={modal.task?.category??modal.goal?.category??modal.category}>{SECTIONS.map(c=><option key={c}>{c}</option>)}</select></label>}
 {modal.type==='goal'&&<label className="field">Progress (%)<input type="number" name="progress" min="0" max="100" required defaultValue={modal.goal?.progress??0}/></label>}
 {modal.type==='milestone'&&<label className="field">Date<input type="date" name="date" min="2027-01-01" max="2027-12-31" required defaultValue={data.milestoneDate}/></label>}
 <div className="modal-actions"><button type="button" className="outline" onClick={()=>setModal(null)}>Cancel</button><button className="primary" type="submit">Save</button></div></form>}
 </Modal>}</>
}
createRoot(document.getElementById('root')).render(<App/>);
