import React from 'react';
import { Heart, Moon, Droplets, Flower2, Footprints, Check, Plus, Minus, Pencil, Trash2, CalendarDays, Activity } from 'lucide-react';
import { WeekStrip } from './PlannerParts.jsx';
import { weekDates, isPlannerDate, prettyDate, eventsFor, formatTime } from './data.js';
import { ACTIVITY_TYPES, ROUTINE_TIMES, MOODS, ENERGY_LEVELS, checkinFor, wellnessSummary } from './wellness.js';

function Action({label,children,onClick,disabled=false}) {
  return <button type="button" className="icon-button" title={label} aria-label={label} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function WellnessPage({data,date,setDate,onCheckin,onActivity,onComplete,onDeleteActivity,onRoutine,onToggleRoutine,onArchiveRoutine,onOpenPlanner}) {
  const daily=checkinFor(data,date);
  const summary=wellnessSummary(data,date);
  const week=weekDates(date).filter(isPlannerDate);
  const weekStats=week.map(d=>({date:d,...wellnessSummary(data,d),checkin:checkinFor(data,d)}));
  const weekMinutes=weekStats.reduce((sum,d)=>sum+d.minutes,0);
  const maxMinutes=Math.max(1,...weekStats.map(d=>d.minutes));
  const weekCompleted=weekStats.reduce((sum,d)=>sum+d.completed.length,0);
  const weekCheckins=weekStats.filter(d=>d.checkin.mood||d.checkin.energy||d.checkin.sleep!==null||d.checkin.water!==null||d.checkin.notes).length;
  const wellnessEvents=eventsFor(data,date).filter(e=>e.category==='Wellness');
  const checked=data.wellness.routineDays[date]??[];
  const statCards=[
    {label:'ACTIVITY LOGGED',value:summary.minutes,suffix:' min',detail:summary.completed.length+' completed activities',icon:Footprints,color:'blue'},
    {label:'REST & SLEEP',value:daily.sleep??'—',suffix:daily.sleep!==null?' hr':'',detail:'Last night’s sleep',icon:Moon,color:'cream'},
    {label:'SELF-CARE',value:summary.routineCount,suffix:' / '+summary.routines.length,detail:'Routines completed',icon:Flower2,color:'pink'},
    {label:'DAILY CHECK-IN',value:daily.mood||'—',suffix:'',detail:daily.energy?daily.energy+' energy':'How are you feeling?',icon:Heart,color:'pale'},
  ];
  return <>
    <div className="wellness-hero">
      <div><p className="academic-kicker">Your wellbeing · 2027</p><h1>Health &amp; <em>wellness.</em></h1><p>{prettyDate(date)} · Care for yourself at your own pace.</p></div>
      <div className="wellness-hero-icon"><Flower2 size={54} strokeWidth={1}/></div>
    </div>
    <WeekStrip date={date} setDate={setDate} data={data}/>
    <div className="academic-stat-grid">
      {statCards.map(({label,value,suffix,detail,icon:Icon,color})=><section className={'academic-stat '+color} key={label}><div><small>{label}</small><Icon size={18} strokeWidth={1.4}/></div><strong>{value}<span>{suffix}</span></strong><p>{detail}</p></section>)}
    </div>
    <div className="wellness-columns">
      <div className="planner-stack">
        <section className="panel wellness-movement">
          <div className="section-top"><div><h2>Movement &amp; <em>recovery.</em></h2><p>Plan and log activity, including your own PT plan.</p></div><button className="outline" onClick={()=>onActivity(null)}><Plus size={16}/> Add activity</button></div>
          {summary.activities.length===0?<div className="academic-empty"><Activity size={28} strokeWidth={1.3}/><h3>Make movement your own.</h3><p>Add an activity you actually plan to do, or record one you've completed.</p></div>:
            <div className="movement-list">{summary.activities.map(t=><article className="movement-row" key={t.id}><label className="assignment-check"><input type="checkbox" checked={t.done} onChange={()=>onComplete(t)} aria-label={'Complete '+t.title}/></label><div className="movement-copy"><small>{t.wellnessActivity.type}</small><h3 className={t.done?'completed-title':''}>{t.title}</h3><p>{t.done?'Completed':'Planned'}{t.wellnessActivity.minutes!==null?' · '+t.wellnessActivity.minutes+' min':''}</p></div><div className="task-actions"><Action label={'Edit '+t.title} onClick={()=>onActivity({...t,date})}><Pencil size={15}/></Action><Action label={'Delete '+t.title} onClick={()=>onDeleteActivity({...t,date})}><Trash2 size={15}/></Action></div></article>)}</div>}
          {wellnessEvents.length>0&&<div className="wellness-appointments"><h3>Wellness appointments</h3>{wellnessEvents.map(e=><div className="credit-detail" key={e.id}><span>{e.title}</span><strong>{formatTime(e.start)}</strong></div>)}<button className="text-button" onClick={()=>onOpenPlanner(date)}>Open in Planner</button></div>}
        </section>
        <section className="panel wellness-week">
          <div className="section-top"><div><h2>Your weekly <em>rhythm.</em></h2><p>Completed activity minutes · {weekCompleted} logged activities</p></div><strong className="wellness-week-total">{weekMinutes}<small> min</small></strong></div>
          <div className="wellness-chart" aria-label="Completed activity minutes by date">
            {weekStats.map(d=><button key={d.date} className={'wellness-chart-day '+(d.date===date?'selected':'')} onClick={()=>setDate(d.date)} aria-label={prettyDate(d.date)+', '+d.minutes+' completed minutes'}><span className="wellness-bar-value">{d.minutes}</span><div className="wellness-bar-track"><span style={{height:(d.minutes/maxMinutes*100)+'%'}}/></div><strong>{new Date(d.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'})}</strong><small>{Number(d.date.slice(-2))}</small></button>)}
          </div>
          <div className="wellness-week-bottom"><span><Check size={15}/> {weekCheckins} check-in{weekCheckins===1?'':'s'}</span><span>{weekStats.reduce((sum,d)=>sum+d.routineCount,0)} self-care checkmarks</span></div>
          <p className="academic-hint">This is a record of your week, not an exercise or recovery target.</p>
        </section>
      </div>
      <div className="planner-stack">
        <section className="panel wellness-checkin">
          <div className="section-top"><div><h2>Daily <em>check-in.</em></h2><p>Notice how you feel, without judging it.</p></div><Heart size={19} strokeWidth={1.4}/></div>
          <div className="wellness-control"><label>How are you feeling?</label><div className="mood-options">{MOODS.map(m=><button key={m} type="button" className={daily.mood===m?'selected':''} aria-pressed={daily.mood===m} onClick={()=>onCheckin({mood:daily.mood===m?'':m})}>{m}</button>)}</div></div>
          <div className="wellness-control"><label>Energy</label><div className="mood-options energy-options">{ENERGY_LEVELS.map(m=><button key={m} type="button" className={daily.energy===m?'selected':''} aria-pressed={daily.energy===m} onClick={()=>onCheckin({energy:daily.energy===m?'':m})}>{m}</button>)}</div></div>
          <div className="wellness-input-row"><label className="field"><span><Moon size={15}/> Sleep (hours)</span><input type="number" min="0" max="24" step="0.25" placeholder="—" value={daily.sleep??''} onChange={e=>{const v=e.target.value===''?null:Number(e.target.value);if(v===null||v>=0&&v<=24)onCheckin({sleep:v})}}/></label><div className="field"><span><Droplets size={15}/> Water (glasses)</span><div className="water-counter"><Action label="Log one fewer glass" disabled={!daily.water} onClick={()=>onCheckin({water:Math.max(0,(daily.water??0)-1)})}><Minus size={17}/></Action><strong>{daily.water??0}</strong><Action label="Log one glass" disabled={(daily.water??0)>=10000} onClick={()=>onCheckin({water:Math.min(10000,(daily.water??0)+1)})}><Plus size={17}/></Action></div></div></div>
          <label className="field">Notes<textarea rows={3} placeholder="How did today feel? Anything to remember?" value={daily.notes} onChange={e=>onCheckin({notes:e.target.value})}/></label>
        </section>
        <section className="panel wellness-routines">
          <div className="section-top"><div><h2>Self-care <em>routines.</em></h2><p>{summary.routineCount} of {summary.routines.length} complete</p></div><button className="outline" onClick={()=>onRoutine(null)}><Plus size={16}/> Add routine</button></div>
          {summary.routines.length===0?<p className="empty">Add your own morning, evening or anytime routines.</p>:ROUTINE_TIMES.map(time=>{
            const routines=summary.routines.filter(r=>r.time===time);
            if(!routines.length)return null;
            return <div className="routine-group" key={time}><small>{time}</small>{routines.map(r=><div className="task" key={r.id}><label className={checked.includes(r.id)?'checked':''}><input type="checkbox" checked={checked.includes(r.id)} onChange={()=>onToggleRoutine(r.id)}/><span>{r.title}</span></label><div className="task-actions"><Action label={'Edit '+r.title} onClick={()=>onRoutine(r)}><Pencil size={15}/></Action><Action label={'Archive '+r.title} onClick={()=>onArchiveRoutine(r)}><Trash2 size={15}/></Action></div></div>)}</div>
          })}
          <p className="academic-hint">Routines repeat each day. Checkmarks belong to the selected date.</p>
        </section>
      </div>
    </div>
  </>;
}

export function ActivityForm({activity,date,onSave,onClose}) {
  return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),title=String(f.get('title')).trim();if(!title)return;onSave({title,date:String(f.get('date')),type:String(f.get('type')),minutes:f.get('minutes')===''?null:Number(f.get('minutes')),done:f.get('done')==='on'})}}>
    <label className="field">Activity<input name="title" required maxLength={160} autoFocus placeholder="e.g. PT session" defaultValue={activity?.title??''}/></label>
    <label className="field">Type<select name="type" defaultValue={activity?.wellnessActivity.type??'Physical therapy'}>{ACTIVITY_TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
    <div className="time-fields"><label className="field">Date<input name="date" type="date" min="2027-01-01" max="2027-12-31" required defaultValue={activity?.date??date}/></label><label className="field">Minutes (optional)<input type="number" name="minutes" min="0" max="1440" step="1" defaultValue={activity?.wellnessActivity.minutes??''} placeholder="—"/></label></div>
    <label className="wellness-done"><input name="done" type="checkbox" defaultChecked={activity?.done??false}/> Already completed</label>
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save activity</button></div>
  </form>
}

export function RoutineForm({routine,onSave,onClose}) {
  return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),title=String(f.get('title')).trim();if(!title)return;onSave({title,time:String(f.get('time'))})}}>
    <label className="field">Routine<input name="title" required maxLength={120} autoFocus placeholder="e.g. Evening skincare" defaultValue={routine?.title??''}/></label>
    <label className="field">Time of day<select name="time" defaultValue={routine?.time??'Morning'}>{ROUTINE_TIMES.map(t=><option key={t}>{t}</option>)}</select></label>
    <p>This routine appears on each day until you archive it.</p>
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save routine</button></div>
  </form>
}
