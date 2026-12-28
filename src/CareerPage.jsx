import React, {useState} from 'react';
import {BriefcaseBusiness, Plus, Pencil, Trash2, GraduationCap, CalendarDays, FolderGit2, ExternalLink} from 'lucide-react';
import {APPLICATION_TYPES, APPLICATION_STAGES, PROJECT_STAGES, careerSummary, validCareerLink, validCareerDate} from './career.js';

const dateLabel = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
function Actions({item,kind,onEdit,onDelete}) {return <div className="task-actions"><button className="icon-button" aria-label={'Edit '+item.title} title={'Edit '+item.title} onClick={()=>onEdit(kind,item)}><Pencil size={15}/></button><button className="icon-button" aria-label={'Delete '+item.title} title={'Delete '+item.title} onClick={()=>onDelete(kind,item)}><Trash2 size={15}/></button></div>}
function Add({kind,children,onEdit}) {return <button className="outline" onClick={()=>onEdit(kind,null)}><Plus size={16}/>{children}</button>}
function Empty({children}) {return <p className="career-empty">{children}</p>}
function RecordLink({link,label}) {return link&&validCareerLink(link)?<a className="career-link" href={link} target="_blank" rel="noopener noreferrer"><ExternalLink size={13}/>{label}</a>:null}
function Notes({notes}) {return notes?<p className="career-notes">{notes}</p>:null}
export function CareerPage({data,date,onEdit,onDelete,onToggle,onPickDate}) {
  const c=data.career, s=careerSummary(c,date);
  const [filter,setFilter]=useState('All');
  const [stage,setStage]=useState('All stages');
  const applications=c.applications.filter(a=>(filter==='All'||a.type===filter)&&(stage==='All stages'||a.stage===stage));
  const actions={onEdit,onDelete};
  return <>
    <div className="academic-hero career-hero"><div><p className="academic-kicker">The next chapter · 2027</p><h1>Your career <em>journey.</em></h1><p>Build a future you are proud of.</p></div><div className="academic-hero-icon"><BriefcaseBusiness size={54} strokeWidth={1}/></div></div>
    <div className="academic-stat-grid">
      <section className="academic-stat blue"><div><small>ACTIVE APPLICATIONS</small><BriefcaseBusiness size={18}/></div><strong>{s.active}</strong><p>{c.applications.length} opportunities tracked</p></section>
      <section className="academic-stat cream"><div><small>SUBMITTED & BEYOND</small><GraduationCap size={18}/></div><strong>{s.submitted}</strong><p>Submitted, interview or offer</p></section>
      <section className="academic-stat pink"><div><small>PORTFOLIO PROJECTS</small><FolderGit2 size={18}/></div><strong>{s.completedProjects}<span> / {c.projects.length}</span></strong><p>Projects completed</p></section>
      <section className="academic-stat pale"><div><small>NEXT DEADLINE</small><CalendarDays size={18}/></div><strong className="career-next-date">{s.upcoming[0]?dateLabel(s.upcoming[0].date).replace(/, 2027$/,''):'—'}</strong><p>{s.upcoming[0]?.title??'No upcoming dates'}</p></section>
    </div>
    <div className="career-columns">
      <section className="panel career-applications"><div className="section-top"><div><h2>Applications <em>& opportunities.</em></h2><p>Graduate programs, jobs and internships</p></div><Add kind="applications" onEdit={onEdit}>Add application</Add></div>
        <div className="career-filters"><label>Type<select value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...APPLICATION_TYPES].map(t=><option key={t}>{t}</option>)}</select></label><label>Status<select value={stage} onChange={e=>setStage(e.target.value)}>{['All stages',...APPLICATION_STAGES].map(t=><option key={t}>{t}</option>)}</select></label></div>
        {!applications.length?<Empty>{c.applications.length?'No applications match these filters.':'Add a program, job or internship you’re interested in.'}</Empty>:<div className="career-records">{applications.map(a=><article key={a.id} className="career-record"><div className="career-record-top"><div><span className="career-chip">{a.type}</span><h3>{a.title}</h3><p>{a.organization}</p></div><Actions item={a} kind="applications" {...actions}/></div><div className="career-record-meta"><span className={'career-stage '+(a.stage==='Offer / Accepted'?'career-success':'')}>{a.stage}</span>{a.date&&<span>Deadline: {dateLabel(a.date)}</span>}<RecordLink link={a.link} label="Application link"/></div><Notes notes={a.notes}/></article>)}</div>}
      </section>
      <div className="planner-stack">
        <section className="panel career-deadlines"><div className="section-top"><div><h2>Upcoming <em>dates.</em></h2><p>Application deadlines, projects and follow-ups · as of {dateLabel(date)}</p></div><CalendarDays size={21} strokeWidth={1.4}/></div>
          {!s.deadlines.length?<Empty>No dates added yet.</Empty>:<div className="career-date-list">{s.deadlines.map(d=><article key={d.kind+d.id} className="career-date-row"><div className="career-date-block"><small>{new Date(d.date+'T12:00:00').toLocaleDateString('en-US',{month:'short'})}</small><strong>{Number(d.date.slice(-2))}</strong></div><div><h3>{d.title}</h3><p>{d.kind} · {dateLabel(d.date)}{d.date<date?' · Past due':''}</p>{d.date.startsWith('2027-')&&<button className="text-button" onClick={()=>onPickDate(d.date)}>View in Planner</button>}</div></article>)}</div>}
        </section>
        <section className="panel career-checklist"><div className="section-top"><div><h2>Career <em>essentials.</em></h2><p>{c.checklist.filter(x=>x.done).length} of {c.checklist.length} complete</p></div><Add kind="checklist" onEdit={onEdit}>Add item</Add></div>
          {c.checklist.map(item=><div className="task" key={item.id}><label className={item.done?'checked':''}><input type="checkbox" checked={item.done} onChange={()=>onToggle(item.id)}/><span>{item.title}</span></label><Actions item={item} kind="checklist" {...actions}/></div>)}
          {!c.checklist.length&&<Empty>Add your own career preparation steps.</Empty>}
        </section>
      </div>
    </div>
    <div className="career-lower">
      <section className="panel"><div className="section-top"><div><h2>My <em>portfolio.</em></h2><p>GitHub projects, skills and work to showcase</p></div><Add kind="projects" onEdit={onEdit}>Add project</Add></div>
        {!c.projects.length?<Empty>Keep track of the projects you want to build and share.</Empty>:<div className="career-records">{c.projects.map(p=><article key={p.id} className="career-record career-project"><div className="career-record-top"><div><h3>{p.title}</h3><span className={'career-stage '+(p.stage==='Complete'?'career-success':'')}>{p.stage}</span></div><Actions item={p} kind="projects" {...actions}/></div><div className="career-record-meta">{p.date&&<span>Target: {dateLabel(p.date)}</span>}<RecordLink link={p.link} label="Project link"/></div><Notes notes={p.notes}/></article>)}</div>}
      </section>
      <section className="panel"><div className="section-top"><div><h2>My <em>network.</em></h2><p>Contacts, conversations and follow-ups</p></div><Add kind="contacts" onEdit={onEdit}>Add contact</Add></div>
        {!c.contacts.length?<Empty>Save the people you want to stay in touch with.</Empty>:<div className="career-records">{c.contacts.map(p=><article key={p.id} className="career-record career-contact"><div className="career-record-top"><div><h3>{p.title}</h3><p>{p.organization}</p></div><Actions item={p} kind="contacts" {...actions}/></div><div className="career-record-meta">{p.email&&<span>{p.email}</span>}{p.date&&<span>Follow up: {dateLabel(p.date)}</span>}</div><Notes notes={p.notes}/></article>)}</div>}
      </section>
    </div>
  </>;
}
const labels={applications:'application',projects:'project',contacts:'contact',checklist:'item'};
export function careerKindLabel(kind){return labels[kind]}
export function CareerForm({kind,item,onSave,onClose}) {
  const [error,setError]=useState('');
  const isApplication=kind==='applications', isProject=kind==='projects', isContact=kind==='contacts', isCheck=kind==='checklist';
  return <form onSubmit={e=>{
    e.preventDefault();
    const fd=new FormData(e.currentTarget), get=k=>String(fd.get(k)??'').trim(), title=get('title');
    if(!title){setError('Enter a name.');return}
    const date=get('date'),link=get('link');
    if(!validCareerDate(date)||!validCareerLink(link)){setError('Enter a valid date and an HTTP or HTTPS link.');return}
    const common={title,date,notes:get('notes')};
    onSave(isCheck?{title,done:item?.done??false}:isApplication?{...common,organization:get('organization'),type:get('type'),stage:get('stage'),link}:isProject?{...common,stage:get('stage'),link}:{...common,organization:get('organization'),email:get('email')});
  }}>
    <label className="field">{isApplication?'Program or job title':isProject?'Project name':isContact?'Name':'Checklist item'}<input name="title" required maxLength={160} defaultValue={item?.title??''} autoFocus/></label>
    {(isApplication||isContact)&&<label className="field">{isApplication?'University or company':'Organization or role'}<input name="organization" maxLength={160} defaultValue={item?.organization??''}/></label>}
    {isApplication&&<label className="field">Application type<select name="type" defaultValue={item?.type??APPLICATION_TYPES[0]}>{APPLICATION_TYPES.map(t=><option key={t}>{t}</option>)}</select></label>}
    {(isApplication||isProject)&&<label className="field">Status<select name="stage" defaultValue={item?.stage??(isApplication?APPLICATION_STAGES[0]:PROJECT_STAGES[0])}>{(isApplication?APPLICATION_STAGES:PROJECT_STAGES).map(t=><option key={t}>{t}</option>)}</select></label>}
    {!isCheck&&<label className="field">{isApplication?'Application deadline':isProject?'Target completion date':'Follow-up date'} (optional)<input name="date" type="date" defaultValue={item?.date??''}/></label>}
    {(isApplication||isProject)&&<label className="field">{isApplication?'Application website':'GitHub or project link'} (optional)<input name="link" type="url" placeholder="https://" maxLength={1000} defaultValue={item?.link??''}/></label>}
    {isContact&&<label className="field">Email (optional)<input name="email" type="email" maxLength={180} defaultValue={item?.email??''}/></label>}
    {!isCheck&&<label className="field">Notes (optional)<textarea name="notes" rows={4} maxLength={4000} defaultValue={item?.notes??''}/></label>}
    {error&&<p role="alert">{error}</p>}
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save {labels[kind]}</button></div>
  </form>
}
