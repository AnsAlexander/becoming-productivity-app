import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Star, ChevronLeft, ChevronRight, Repeat, Clock } from 'lucide-react';
import { EVENT_CATEGORIES, eventsFor, formatTime, isPlannerDate, monthDates, prettyDate, shiftDate, weekDates } from './data.js';

const daysShort = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const categoryClass = category => 'event-' + category.toLowerCase();

export function WeekStrip({date, setDate, data}) {
  const days = weekDates(date);
  const previous = shiftDate(date, -7);
  const next = shiftDate(date, 7);
  return <section className="week-strip" aria-label="Choose a day">
    <button className="icon-button" aria-label="Previous week" disabled={days[0] <= '2027-01-01'} onClick={() => setDate(previous < '2027-01-01' ? '2027-01-01' : previous)}><ChevronLeft size={20}/></button>
    <div className="week-days">
      {days.map((day,i) => {
        const count = eventsFor(data, day).length + (data.days[day]??[]).filter(t=>t.assignment||t.wellnessActivity).length;
        return <button key={day} disabled={!isPlannerDate(day)} className={'week-day ' + (day===date ? 'selected' : '')} aria-pressed={day===date} aria-label={prettyDate(day)} onClick={() => setDate(day)}>
          <span>{daysShort[i]}</span><strong>{Number(day.slice(-2))}</strong><span className={'week-mark ' + (count?'has-event':'')} aria-hidden="true"/>
        </button>;
      })}
    </div>
    <button className="icon-button" aria-label="Next week" disabled={days[6] >= '2027-12-31'} onClick={() => setDate(next > '2027-12-31' ? '2027-12-31' : next)}><ChevronRight size={20}/></button>
  </section>;
}

export function Schedule({data, date, setDate, onEdit, onDelete, compact=false}) {
  const [view, setView] = useState('Day');
  const mode = compact ? 'Day' : view;
  const events = eventsFor(data, date);
  const dates = mode==='Week' ? weekDates(date).filter(isPlannerDate) : monthDates(date);
  return <section className="panel schedule-panel">
    <div className="section-top schedule-top">
      <div><h2>My <em>schedule.</em></h2><p>{mode==='Day' ? prettyDate(date) : mode==='Week' ? 'Your week at a glance' : new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric'})}</p></div>
      <button className="outline" onClick={() => onEdit(null)}><Plus size={16}/> Add event</button>
    </div>
    {!compact && <div className="schedule-views" aria-label="Schedule view">
      {['Day','Week','Month'].map(v => <button key={v} className={view===v?'active':''} aria-pressed={view===v} onClick={() => setView(v)}>{v}</button>)}
    </div>}
    {mode === 'Day' ? <div className="event-list">
      {events.length === 0 ? <div className="schedule-empty"><Clock size={27} strokeWidth={1.4}/><p>Your day is open.</p><p>Add a class, appointment or little moment for yourself.</p></div> :
        events.map(event => <article className="event-row" key={event.id}>
          <div className="event-time"><strong>{formatTime(event.start)}</strong><span>{formatTime(event.end)}</span></div>
          <div className={'event-card '+categoryClass(event.category)}>
            <div className="event-content"><span className="event-category">{event.category}{event.repeat!=='none' && <Repeat size={12} aria-label={'Repeats '+event.repeat}/>}</span><h3>{event.title}</h3></div>
            <div className="task-actions"><button className="icon-button" title="Edit event" aria-label={'Edit '+event.title} onClick={() => onEdit(event)}><Pencil size={15}/></button><button className="icon-button" title="Delete event" aria-label={'Delete '+event.title} onClick={() => onDelete(event)}><Trash2 size={15}/></button></div>
          </div>
        </article>)}
    </div> : <div className={mode==='Month'?'monthly-agenda':'weekly-agenda'}>
      {mode==='Month'&&<>{daysShort.map(d=><span className="month-weekday" key={d}>{d}</span>)}{Array.from({length:(new Date(dates[0]+'T12:00:00').getDay()+6)%7},(_,i)=><span key={'blank'+i}/>)}</>}
      {dates.map(day => {
        const list = eventsFor(data, day);
        return <button className={'agenda-day '+(date===day?'current':'')} key={day} onClick={() => {setDate(day);setView('Day')}}>
          <strong>{mode==='Month' ? Number(day.slice(-2)) : prettyDate(day)}</strong>
          {list.length ? list.slice(0, mode==='Month'?2:4).map(e => <span key={e.id} className={'agenda-event '+categoryClass(e.category)}>{mode==='Week'?formatTime(e.start)+' · ':''}{e.title}</span>) : <span className="agenda-empty">{mode==='Week'?'No events':'—'}</span>}
          {list.length>(mode==='Month'?2:4)&&<span className="agenda-empty">+{list.length-(mode==='Month'?2:4)} more</span>}
        </button>;
      })}
    </div>}
  </section>;
}

export function EventForm({event, date, onSave, onClose}) {
  const [repeat,setRepeat] = useState(event?.repeat ?? 'none');
  const [eventDate,setEventDate] = useState(event?.date ?? date);
  const [error,setError] = useState('');
  return <form onSubmit={e => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = String(fd.get('title')).trim(), start=String(fd.get('start')), end=String(fd.get('end')), until=repeat==='none'?eventDate:String(fd.get('until'));
    if (!title || !isPlannerDate(eventDate) || end<=start || (repeat!=='none' && until<eventDate)) {
      setError('Enter a title, valid date, and an end time after the start time.'); return;
    }
    onSave({title,date:eventDate,start,end,category:String(fd.get('category')),repeat,until});
  }}>
    {event?.repeat!=='none' && event && <p>This edits the entire recurring series.</p>}
    <label className="field">Activity<input name="title" required maxLength={160} defaultValue={event?.title??''} placeholder="e.g. Study session" autoFocus/></label>
    <label className="field">Date<input type="date" name="date" min="2027-01-01" max="2027-12-31" value={eventDate} onChange={e=>setEventDate(e.target.value)} required/></label>
    <div className="time-fields">
      <label className="field">Start time<input type="time" name="start" required defaultValue={event?.start??'09:00'}/></label>
      <label className="field">End time<input type="time" name="end" required defaultValue={event?.end??'10:00'}/></label>
    </div>
    <label className="field">Category<select name="category" defaultValue={event?.category??'Personal'}>{EVENT_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
    <label className="field">Repeat<select name="repeat" value={repeat} onChange={e=>setRepeat(e.target.value)}><option value="none">Does not repeat</option><option value="daily">Every day</option><option value="weekly">Every week</option></select></label>
    {repeat!=='none'&&<label className="field">Repeat through<input type="date" name="until" min={eventDate} max="2027-12-31" required defaultValue={event?.repeat!=='none'&&event?.until?event.until:'2027-12-31'}/></label>}
    {error&&<p role="alert" className="form-error">{error}</p>}
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button type="submit" className="primary">Save event</button></div>
  </form>;
}

export function Priorities({tasks,onToggle,onComplete,onAdd}) {
  const priorities=tasks.filter(t=>t.priority);
  return <section className="panel priorities-panel">
    <div className="section-top"><div><h2>Top <em>priorities.</em></h2><p>{priorities.filter(t=>t.done).length} of {priorities.length} complete · up to 3</p></div><Star size={19} strokeWidth={1.4}/></div>
    {priorities.length? priorities.map(t=><div className="task" key={t.id}><label className={t.done?'checked':''}><input type="checkbox" checked={t.done} onChange={()=>onComplete(t.id)}/><span>{t.title}</span></label><button className="icon-button priority-star starred" aria-label={'Remove priority '+t.title} onClick={()=>onRemove(t.id)}><Star size={17} fill="currentColor"/></button></div>):<p className="empty">Star up to three tasks to bring them here.</p>}
    {priorities.length<3&&<button className="text-button" onClick={onAdd}><Plus size={15}/> Add a priority</button>}
  </section>;
  function onRemove(id) {onToggle(id);}
}

export function DailyNotes({value,onChange,date}) {
  return <section className="panel daily-notes"><h2>Quick <em>notes.</em></h2><p>{prettyDate(date)}</p><label className="field"><span className="sr-only">Daily notes</span><textarea rows={4} value={value??''} onChange={e=>onChange(e.target.value)} placeholder="Reminders, thoughts and anything to remember…"/></label></section>;
}
