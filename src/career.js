export const APPLICATION_TYPES = ['Graduate school', 'Full-time job', 'Internship', 'Other'];
export const APPLICATION_STAGES = ['Researching', 'Preparing', 'Submitted', 'Interview', 'Offer / Accepted', 'Closed'];
export const PROJECT_STAGES = ['Idea', 'In progress', 'Complete'];
export const defaultCareer = () => ({applications: [], projects: [], contacts: [], checklist: [
  {id:'resume',title:'Update résumé',done:false},
  {id:'linkedin',title:'Refresh LinkedIn profile',done:false},
  {id:'github',title:'Organize GitHub portfolio',done:false},
  {id:'references',title:'Prepare references and recommendations',done:false}
]});
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const str = x => typeof x === 'string';
const base = x => obj(x) && str(x.id) && str(x.title) && x.title.trim().length > 0;
export function validCareerDate(d) {
  return d === '' || (str(d) && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d);
}
export function validCareerLink(link) {
  if (link==='') return true;
  if (!str(link)) return false;
  try {return ['http:','https:'].includes(new URL(link).protocol)} catch {return false}
}
export function validateCareer(c) {
  return obj(c) &&
    Array.isArray(c.applications) && c.applications.every(x=>base(x)&&str(x.organization)&&APPLICATION_TYPES.includes(x.type)&&APPLICATION_STAGES.includes(x.stage)&&validCareerDate(x.date)&&validCareerLink(x.link)&&str(x.notes)) &&
    Array.isArray(c.projects) && c.projects.every(x=>base(x)&&PROJECT_STAGES.includes(x.stage)&&validCareerDate(x.date)&&validCareerLink(x.link)&&str(x.notes)) &&
    Array.isArray(c.contacts) && c.contacts.every(x=>base(x)&&str(x.organization)&&str(x.email)&&validCareerDate(x.date)&&str(x.notes)) &&
    Array.isArray(c.checklist) && c.checklist.every(x=>base(x)&&typeof x.done==='boolean');
}
export function careerSummary(c, date) {
  const active = c.applications.filter(a=>a.stage!=='Closed'&&a.stage!=='Offer / Accepted');
  const deadlines = [
    ...active.filter(a=>a.date&&['Researching','Preparing'].includes(a.stage)).map(a=>({...a,kind:'Application',label:a.organization})),
    ...c.projects.filter(p=>p.date&&p.stage!=='Complete').map(p=>({...p,kind:'Project',label:'Portfolio'})),
    ...c.contacts.filter(p=>p.date).map(p=>({...p,kind:'Follow-up',label:p.organization}))
  ].sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
  return {active:active.length,submitted:c.applications.filter(a=>['Submitted','Interview','Offer / Accepted'].includes(a.stage)).length,
    completedProjects:c.projects.filter(p=>p.stage==='Complete').length,deadlines,upcoming:deadlines.filter(d=>d.date>=date),overdue:deadlines.filter(d=>d.date<date)};
}
