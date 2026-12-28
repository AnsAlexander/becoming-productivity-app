import React,{useState} from 'react';
import {BookOpen,Heart,ChevronLeft,ChevronRight,Search,RefreshCw,CalendarDays,Download} from 'lucide-react';
import {dateKey,prettyDate,shiftDate,isPlannerDate} from './data.js';
import {JOURNAL_MOODS,JOURNAL_PROMPTS,journalDetailFor,journalHasEntry,journalEntries} from './personal.js';

function JournalCalendar({data,date,setDate}){
 const d=new Date(date+'T12:00:00'),y=d.getFullYear(),m=d.getMonth(),start=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
 function change(n){if(m+n>=0&&m+n<=11)setDate(dateKey(new Date(y,m+n,1)))}
 return <section className="panel journal-calendar"><div className="section-top"><h2>{d.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div className="task-actions"><button className="icon-button" aria-label="Previous journal month" disabled={m===0} onClick={()=>change(-1)}><ChevronLeft size={20}/></button><button className="icon-button" aria-label="Next journal month" disabled={m===11} onClick={()=>change(1)}><ChevronRight size={20}/></button></div></div>
 <div className="calendar-grid">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=><small key={x}>{x}</small>)}{Array.from({length:start},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const key=dateKey(new Date(y,m,i+1)),entry=journalHasEntry(data,key);return <button key={key} className={key===date?'selected':''} aria-label={prettyDate(key)+(entry?', journal entry':'')} aria-pressed={key===date} onClick={()=>setDate(key)}>{i+1}{entry&&<i/>}</button>})}</div><p className="journal-calendar-legend"><span/> Days with entries</p></section>
}
function PromptCard({date,detail,onDetails}){
 const initial=(Math.floor((Date.parse(date)-Date.parse('2027-01-01'))/86400000))%JOURNAL_PROMPTS.length;
 const [index,setIndex]=useState(initial);
 const prompt=JOURNAL_PROMPTS[index];
 return <section className="panel journal-prompt"><div className="section-top"><div><h2>A little <em>reflection.</em></h2><p>Optional writing prompt</p></div><button className="icon-button" title="Next prompt" aria-label="Next writing prompt" onClick={()=>setIndex(i=>(i+1)%JOURNAL_PROMPTS.length)}><RefreshCw size={17}/></button></div><blockquote>{prompt}</blockquote><button className="outline" disabled={detail.prompt===prompt} onClick={()=>onDetails({prompt})}>{detail.prompt===prompt?'Prompt selected':'Use this prompt'}</button></section>
}
export function JournalPage({data,date,setDate,onBody,onDetails,onExport}){
 const detail=journalDetailFor(data,date),body=data.journal[date]??'';
 const [query,setQuery]=useState(''),[favorites,setFavorites]=useState(false);
 const all=journalEntries(data),entries=journalEntries(data,query,favorites);
 const wordCount=body.trim()?body.trim().split(/\s+/).length:0;
 const monthly=all.filter(x=>x.date.slice(0,7)===date.slice(0,7)).length;
 return <>
 <div className="journal-hero"><div><p className="academic-kicker">A space for yourself · 2027</p><h1>Dear <em>journal.</em></h1><p>Write freely. Remember gently. Make this space yours.</p></div><button className="outline" onClick={onExport}><Download size={16}/> Export journal</button></div>
 <div className="journal-topline"><div><span><BookOpen size={17}/> {all.length} {all.length===1?'entry':'entries'} this year</span><span><CalendarDays size={17}/> {monthly} this month</span><span><Heart size={17}/> {all.filter(x=>x.favorite).length} favorites</span></div><p>Saved on this device</p></div>
 <div className="journal-columns">
 <div className="planner-stack">
 <section className="panel journal-paper"><div className="journal-date-header"><button className="icon-button" aria-label="Previous journal day" disabled={!isPlannerDate(shiftDate(date,-1))} onClick={()=>setDate(shiftDate(date,-1))}><ChevronLeft size={20}/></button><h2>{prettyDate(date)}</h2><button className="icon-button" aria-label="Next journal day" disabled={!isPlannerDate(shiftDate(date,1))} onClick={()=>setDate(shiftDate(date,1))}><ChevronRight size={20}/></button><button className={'icon-button journal-favorite '+(detail.favorite?'selected':'')} aria-label={detail.favorite?'Remove favorite':'Favorite entry'} aria-pressed={detail.favorite} onClick={()=>onDetails({favorite:!detail.favorite})}><Heart size={22} fill={detail.favorite?'currentColor':'none'}/></button></div>
 <label className="journal-title-label"><span className="sr-only">Entry title</span><input value={detail.title} onChange={e=>onDetails({title:e.target.value})} placeholder="Give today a title…" maxLength={180}/></label>
 <div className="journal-mood"><span>How did today feel?</span><div>{JOURNAL_MOODS.map(m=><button key={m} aria-pressed={detail.mood===m} className={detail.mood===m?'selected':''} onClick={()=>onDetails({mood:detail.mood===m?'':m})}>{m}</button>)}</div></div>
 {detail.prompt&&<div className="journal-selected-prompt"><div><small>YOUR PROMPT</small><p>{detail.prompt}</p></div><button className="text-button" onClick={()=>onDetails({prompt:''})}>Remove</button></div>}
 <label className="journal-write"><span>Your thoughts</span><textarea rows={13} value={body} placeholder="Start wherever you are…" onChange={e=>onBody(e.target.value)}/></label><p className="journal-wordcount">{wordCount} {wordCount===1?'word':'words'}</p>
 </section>
 <section className="panel journal-reflection"><div className="section-top"><div><h2>Today's <em>little reflections.</em></h2><p>Optional moments to pause and remember.</p></div></div><label className="field">What I'm grateful for<textarea rows={3} value={detail.gratitude} onChange={e=>onDetails({gratitude:e.target.value})} placeholder="Little things, big things, anything…"/></label><label className="field">A small win or favorite moment<textarea rows={3} value={detail.highlight} onChange={e=>onDetails({highlight:e.target.value})} placeholder="Something I want to remember…"/></label><label className="field">Something to carry into tomorrow<textarea rows={3} value={detail.tomorrow} onChange={e=>onDetails({tomorrow:e.target.value})} placeholder="A thought, intention or hope…"/></label></section>
 </div>
 <div className="planner-stack"><JournalCalendar data={data} date={date} setDate={setDate}/><PromptCard key={date} date={date} detail={detail} onDetails={onDetails}/>
 <section className="panel journal-archive"><div className="section-top"><div><h2>Past <em>entries.</em></h2><p>Find a day or browse your reflections.</p></div></div><label className="journal-search"><Search size={17}/><input aria-label="Search journal entries" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search entries…"/></label><label className="personal-toggle journal-favorites-filter"><input type="checkbox" checked={favorites} onChange={e=>setFavorites(e.target.checked)}/> Favorites only</label>{entries.length?<div className="journal-entry-list">{entries.map(x=><button className={'journal-entry-link '+(x.date===date?'selected':'')} key={x.date} onClick={()=>{setDate(x.date);window.scrollTo({top:0,behavior:'smooth'})}}><div><small>{prettyDate(x.date)}</small><strong>{x.title||'Untitled entry'}</strong><p>{x.body.trim()||x.gratitude||x.highlight||x.tomorrow||x.mood||'Saved entry'}</p></div>{x.favorite&&<Heart size={16} fill="currentColor"/>}</button>)}</div>:<p className="career-empty">{all.length?'No matching entries.':'Your written entries will appear here.'}</p>}</section>
 </div></div>
 </>;
}
