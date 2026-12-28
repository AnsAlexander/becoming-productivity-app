// User-defined wellbeing tracking. Nothing in this model prescribes exercise,
// recovery, hydration or sleep targets.
export const ACTIVITY_TYPES = ['Physical therapy','Pilates','Strength','Walking','Mobility','Rest & recovery','Other'];
export const ROUTINE_TIMES = ['Morning','Evening','Anytime'];
export const MOODS = ['Great','Good','Okay','Low','Rough'];
export const ENERGY_LEVELS = ['High','Steady','Low'];
export const defaultWellness = () => ({
  checkins: {},
  routines: [
    {id:'morning-skincare',title:'Morning skincare',time:'Morning',active:true},
    {id:'evening-skincare',title:'Evening skincare',time:'Evening',active:true},
    {id:'self-care',title:'Make time for myself',time:'Anytime',active:true},
  ],
  routineDays: {},
});
export const emptyCheckin = () => ({mood:'',energy:'',sleep:null,water:null,notes:''});
export function checkinFor(data,date) {return data.wellness?.checkins[date] ?? emptyCheckin()}
export function wellnessActivities(data,date) {
  return (data.days[date] ?? []).filter(t=>t.wellnessActivity);
}
export function wellnessSummary(data,date) {
  const activities=wellnessActivities(data,date);
  const completed=activities.filter(t=>t.done);
  const minutes=completed.reduce((sum,t)=>sum+(t.wellnessActivity.minutes??0),0);
  const routines=(data.wellness?.routines??[]).filter(r=>r.active);
  const checked=data.wellness?.routineDays[date]??[];
  return {activities,completed,minutes,routines,routineCount:routines.filter(r=>checked.includes(r.id)).length};
}
export function validateWellnessActivity(value) {
  return value!==null && typeof value==='object' && ACTIVITY_TYPES.includes(value.type) &&
    (value.minutes===null || Number.isFinite(value.minutes)&&value.minutes>=0&&value.minutes<=1440);
}
export function validateWellness(value,validDate) {
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const range=(v,max)=>v===null||Number.isFinite(v)&&v>=0&&v<=max;
  const check=v=>object(v)&&['',...MOODS].includes(v.mood)&&['',...ENERGY_LEVELS].includes(v.energy)&&
    range(v.sleep,24)&&range(v.water,10000)&&typeof v.notes==='string';
  return object(value)&&object(value.checkins)&&Object.entries(value.checkins).every(([d,v])=>validDate(d)&&check(v))&&
    Array.isArray(value.routines)&&value.routines.every(r=>object(r)&&typeof r.id==='string'&&typeof r.title==='string'&&ROUTINE_TIMES.includes(r.time)&&typeof r.active==='boolean')&&
    object(value.routineDays)&&Object.entries(value.routineDays).every(([d,ids])=>validDate(d)&&Array.isArray(ids)&&ids.every(id=>typeof id==='string'));
}
