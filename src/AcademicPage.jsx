import React, {useState} from 'react';
import { Plus, Pencil, Trash2, GraduationCap, BookOpen, CalendarDays, Calculator, CheckCircle2 } from 'lucide-react';
import { GRADES, COURSE_COLORS, ASSIGNMENT_TYPES, academicSummary, academicAssignments, coursePoints, formatGpa, shortDate } from './academic.js';

function Action({label,children,onClick,disabled=false}) {
  return <button type="button" className="icon-button" title={label} aria-label={label} onClick={onClick} disabled={disabled}>{children}</button>;
}
function Bar({value,label}) {return <div className="progress academic-progress" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><span style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div>}

export function AcademicPage({data,date,onCourse,onAssignment,onAcademicSettings,onDeleteCourse,onDeleteAssignment,onComplete,onPickDate}) {
  const [filter,setFilter]=useState('Open');
  const [courseFilter,setCourseFilter]=useState('');
  const a=data.academic;
  const all=academicAssignments(data);
  const summary=academicSummary(a);
  const open=all.filter(t=>!t.done);
  const visible=all.filter(t=>(!courseFilter||t.assignment.courseId===courseFilter)&&
    (filter==='All'||filter==='Open'&&!t.done||filter==='Complete'&&t.done||filter==='Graded'&&t.assignment.earned!==null));
  const completed=a.earnedHours;
  const progress=completed===null?0:completed/a.targetHours*100;
  return <>
    <div className="academic-hero">
      <div><p className="academic-kicker">Spring semester · 2027</p><h1>Your academic <em>chapter.</em></h1><p>Organize the work, track your progress and finish strong.</p></div>
      <div className="academic-hero-icon"><GraduationCap size={56} strokeWidth={1}/></div>
    </div>
    <div className="academic-stat-grid">
      <section className="academic-stat blue"><div><small>CUMULATIVE GPA</small><Action label="Edit GPA and credits" onClick={onAcademicSettings}><Pencil size={16}/></Action></div><strong>{formatGpa(a.priorGpa)}</strong><p>Current transcript GPA · editable</p></section>
      <section className="academic-stat cream"><div><small>PROJECTED SEMESTER GPA</small><Calculator size={17}/></div><strong>{formatGpa(summary.semesterGpa)}</strong><p>{summary.projectedCount} graded course estimates · {summary.gradedCredits} GPA credits</p></section>
      <section className="academic-stat pink"><div><small>ASSIGNMENTS OPEN</small><CalendarDays size={17}/></div><strong>{open.length}<span> / {all.length}</span></strong><p>{all.filter(t=>t.done).length} completed · synced to Planner</p></section>
      <section className="academic-stat pale"><div><small>PLANNED CREDIT HOURS</small><BookOpen size={17}/></div><strong>{summary.plannedCredits}</strong><p>{a.courses.length} courses this semester</p></section>
    </div>
    <section className="panel academic-courses">
      <div className="section-top"><div><h2>My <em>classes.</em></h2><p>Spring 2027 · {a.courses.length} courses</p></div><button className="outline" onClick={()=>onCourse(null)}><Plus size={16}/> Add class</button></div>
      {a.courses.length===0?<div className="academic-empty"><BookOpen size={29} strokeWidth={1.3}/><h3>Your semester starts here.</h3><p>Add your actual courses, credits and professors to create your personal gradebook.</p></div>:
      <div className="academic-course-grid">{a.courses.map(c=>{
        const points=coursePoints(all,c.id);
        const pending=open.filter(t=>t.assignment.courseId===c.id).length;
        return <article className={'academic-course course-'+c.color} key={c.id}>
          <div className="course-header"><span>{c.code||'COURSE'}</span><div className="task-actions"><Action label={'Edit '+c.name} onClick={()=>onCourse(c)}><Pencil size={15}/></Action><Action label={'Delete '+c.name} onClick={()=>onDeleteCourse(c)}><Trash2 size={15}/></Action></div></div>
          <h3>{c.name}</h3><p>{c.professor||'Professor not entered'} · {c.credits} credit{c.credits===1?'':'s'}</p>
          <div className="course-metrics"><div><small>POINTS AVERAGE</small><strong>{points.percent===null?'—':points.percent.toFixed(1)+'%'}</strong></div><div><small>PROJECTED GRADE</small><strong>{c.grade||'—'}</strong></div></div>
          {points.percent!==null&&<Bar value={Math.min(100,points.percent)} label="Points average"/>}
          <div className="course-footer"><span>{pending} open assignment{pending===1?'':'s'}</span><button className="text-button" onClick={()=>onAssignment(null,c.id)}><Plus size={14}/> Assignment</button></div>
        </article>;
      })}</div>}
      <p className="academic-hint">Points average uses graded assignments entered here, not syllabus category weights. Enter projected letter grades separately for GPA estimates.</p>
    </section>
    <div className="academic-columns">
      <section className="panel assignment-panel">
        <div className="section-top"><div><h2>Assignments <em>&amp; exams.</em></h2><p>Due dates, grades and completion in one place.</p></div><button className="outline" onClick={()=>onAssignment(null)}><Plus size={16}/> Add assignment</button></div>
        <div className="assignment-toolbar"><div className="assignment-filters">{['Open','All','Complete','Graded'].map(f=><button key={f} className={filter===f?'active':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><select aria-label="Filter assignments by course" value={courseFilter} onChange={e=>setCourseFilter(e.target.value)}><option value="">All classes</option>{a.courses.map(c=><option key={c.id} value={c.id}>{c.code||c.name}</option>)}</select></div>
        {visible.length===0?<div className="academic-empty"><CheckCircle2 size={26} strokeWidth={1.3}/><h3>{all.length?'No matching assignments.':'Nothing due yet.'}</h3><p>{all.length?'Try another filter.':'Add homework, exams, projects or papers with a due date.'}</p></div>:
        <div className="assignment-list">{visible.map(t=>{
          const course=a.courses.find(c=>c.id===t.assignment.courseId);
          const late=!t.done&&t.date<date;
          const score=t.assignment.earned!==null&&t.assignment.possible!==null?(100*t.assignment.earned/t.assignment.possible).toFixed(1)+'%':null;
          return <article className="assignment-row" key={t.id}>
            <label className={'assignment-check '+(t.done?'checked':'')}><input type="checkbox" checked={t.done} aria-label={'Complete '+t.title} onChange={()=>onComplete(t)}/></label>
            <div className="assignment-content"><div className="assignment-meta"><span className={'course-chip course-'+(course?.color||'cream')}>{course?.code||course?.name||'Academics'}</span><span>{t.assignment.type}</span></div><h3 className={t.done?'completed-title':''}>{t.title}</h3><button className={'assignment-date '+(late?'overdue':'')} onClick={()=>onPickDate(t.date)} title="Open this date in Planner">{late?'Overdue · ': 'Due '}{shortDate(t.date)}</button></div>
            <div className="assignment-score">{score!==null?<><strong>{score}</strong><span>{t.assignment.earned}/{t.assignment.possible} pts</span></>:<span>Ungraded</span>}</div>
            <div className="task-actions"><Action label={'Edit '+t.title} onClick={()=>onAssignment(t)}><Pencil size={15}/></Action><Action label={'Delete '+t.title} onClick={()=>onDeleteAssignment(t)}><Trash2 size={15}/></Action></div>
          </article>;
        })}</div>}
      </section>
      <div className="planner-stack">
        <section className="panel graduation-panel"><div className="section-top"><div><h2>Graduation <em>progress.</em></h2><p>{data.milestone} · {shortDate(data.milestoneDate)}, 2027</p></div><Action label="Edit academic settings" onClick={onAcademicSettings}><Pencil size={16}/></Action></div><div className="credit-total">{completed===null?'—':completed}<span> / {a.targetHours}</span></div><p>Earned credit hours</p><Bar value={Math.min(100,progress)} label="Earned credit progress"/><div className="credit-detail"><span>Credits remaining</span><strong>{completed===null?'—':Math.max(0,a.targetHours-completed)}</strong></div><div className="credit-detail"><span>Planned this semester</span><strong>{summary.plannedCredits}</strong></div><p className="academic-hint">Credit count only; confirm all major and degree requirements in your official audit.</p></section>
        <section className="panel gpa-panel"><div className="section-top"><div><h2>GPA <em>calculator.</em></h2><p>Credit-weighted estimate · 4.00 scale</p></div><Action label="Edit GPA inputs" onClick={onAcademicSettings}><Pencil size={16}/></Action></div><div className="credit-detail"><span>Current GPA</span><strong>{formatGpa(a.priorGpa)}</strong></div><div className="credit-detail"><span>Prior GPA hours</span><strong>{a.gpaHours??'—'}</strong></div><div className="credit-detail"><span>Semester estimate</span><strong>{formatGpa(summary.semesterGpa)}</strong></div><div className="projected-gpa"><small>PROJECTED CUMULATIVE GPA</small><strong>{formatGpa(summary.cumulativeGpa)}</strong></div><p className="academic-hint">Enter prior graded GPA hours from your transcript, not all earned/transfer credits. Only classes with projected letter grades count.</p><button className="outline" onClick={onAcademicSettings}>Edit GPA inputs</button></section>
      </div>
    </div>
  </>;
}

export function CourseForm({course,onSave,onClose}) {
  const [color,setColor]=useState(course?.color??'blue');
  return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const name=String(f.get('name')).trim();if(!name)return;onSave({name,code:String(f.get('code')).trim(),professor:String(f.get('professor')).trim(),credits:Number(f.get('credits')),grade:String(f.get('grade')),color})}}>
    <label className="field">Course name<input name="name" maxLength={120} required defaultValue={course?.name??''} placeholder="e.g. Data Mining" autoFocus/></label>
    <div className="time-fields"><label className="field">Course code<input name="code" maxLength={24} defaultValue={course?.code??''} placeholder="CS 201"/></label><label className="field">Credit hours<input name="credits" type="number" min="0" max="30" step="0.5" required defaultValue={course?.credits??4}/></label></div>
    <label className="field">Professor<input name="professor" maxLength={100} defaultValue={course?.professor??''}/></label>
    <label className="field">Projected letter grade<select name="grade" defaultValue={course?.grade??''}>{GRADES.map(g=><option value={g} key={g}>{g||'Not estimated yet'}</option>)}</select></label>
    <div className="field"><span>Course color</span><div className="course-color-options">{COURSE_COLORS.map(c=><button key={c} type="button" aria-label={c+' course color'} aria-pressed={color===c} className={'course-color course-'+c+(color===c?' selected':'')} onClick={()=>setColor(c)} />)}</div></div>
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save class</button></div>
  </form>
}

export function AssignmentForm({assignment,courseId,courses,date,onSave,onClose}) {
  const [error,setError]=useState('');
  return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const title=String(f.get('title')).trim();const earned=f.get('earned')===''?null:Number(f.get('earned'));const possible=f.get('possible')===''?null:Number(f.get('possible'));if(!title||earned!==null&&possible===null){setError('Enter a title and total possible points when recording an earned grade.');return}onSave({title,date:String(f.get('date')),courseId:String(f.get('courseId')),type:String(f.get('type')),earned,possible})}}>
    <label className="field">Assignment title<input name="title" maxLength={160} defaultValue={assignment?.title??''} required autoFocus placeholder="e.g. Project 1"/></label>
    <label className="field">Class<select name="courseId" defaultValue={assignment?.assignment.courseId??courseId??''}><option value="">No class selected</option>{courses.map(c=><option value={c.id} key={c.id}>{c.code} {c.name}</option>)}</select></label>
    <div className="time-fields"><label className="field">Type<select name="type" defaultValue={assignment?.assignment.type??'Homework'}>{ASSIGNMENT_TYPES.map(t=><option key={t}>{t}</option>)}</select></label><label className="field">Due date<input name="date" type="date" min="2027-01-01" max="2027-12-31" required defaultValue={assignment?.date??date}/></label></div>
    <label className="field">Grade (optional)</label><div className="time-fields"><label className="field">Points earned<input name="earned" type="number" min="0" step="any" defaultValue={assignment?.assignment.earned??''} placeholder="—"/></label><label className="field">Points possible<input name="possible" type="number" min="0.01" step="any" defaultValue={assignment?.assignment.possible??''} placeholder="—"/></label></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button type="submit" className="primary">Save assignment</button></div>
  </form>
}

export function AcademicSettingsForm({academic,onSave,onClose}) {
  const readNumber=(f,key)=>f.get(key)===''?null:Number(f.get(key));
  return <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);onSave({priorGpa:readNumber(f,'priorGpa'),gpaHours:readNumber(f,'gpaHours'),earnedHours:readNumber(f,'earnedHours'),targetHours:Number(f.get('targetHours'))})}}>
    <p>Use the numbers on your latest transcript and degree audit.</p>
    <label className="field">Current cumulative GPA<input name="priorGpa" type="number" min="0" max="4" step="0.001" defaultValue={academic.priorGpa??''}/></label>
    <label className="field">Prior graded GPA credit hours<input name="gpaHours" type="number" min="0" step="0.5" defaultValue={academic.gpaHours??''} placeholder="Enter transcript GPA hours"/></label>
    <label className="field">Total earned degree credits (including applicable transfer credits)<input name="earnedHours" type="number" min="0" step="0.5" defaultValue={academic.earnedHours??''} placeholder="Enter degree audit credits"/></label>
    <label className="field">Degree credit target<input name="targetHours" type="number" min="1" step="0.5" required defaultValue={academic.targetHours}/></label>
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button type="submit" className="primary">Save settings</button></div>
  </form>
}
