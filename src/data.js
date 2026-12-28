import {defaultPersonal,validatePersonal,validateJournalDetails} from './personal.js';
import {defaultFinance,validateFinance} from './finance.js';
import {defaultCareer,validateCareer} from './career.js';
import {defaultFood,validateFood} from './food.js';
import {defaultWellness,validateWellness,validateWellnessActivity} from './wellness.js';
import {defaultAcademic,validateAcademic,validateAssignment} from './academic.js';
export const YEAR = 2027;
export const STORAGE_KEY = 'becoming-portfolio-v1';
export const SECTIONS = ['Academics', 'Wellness', 'Career', 'Finances', 'Personal'];
export const EVENT_CATEGORIES = [...SECTIONS, 'Work'];
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export const defaultDate = () => {
  const d = dateKey();
  return d < '2027-01-01' ? '2027-01-01' : d > '2027-12-31' ? '2027-12-31' : d;
};
export const initialData = () => ({
  version: 1, name: 'Demo', intention: 'Less, but better.', milestone: 'Year-end review',
  milestoneDate: '2027-12-31', days: {}, goals: [], notes: {}, journal: {},
  events: [], dailyNotes: {}, academic: defaultAcademic(), wellness: defaultWellness(), food: defaultFood(), career: defaultCareer(), finance: defaultFinance(), personal: defaultPersonal(), journalDetails: {}
});
export const defaultTasks = () => ['Morning rituals', 'Movement & wellness', 'Invest in my future', 'Evening reset'].map((title, i) => ({
  id: 'ritual-' + i, title, done: false, category: 'Personal', priority: false
}));
export function tasksFor(data, date) {
  return data.days[date] ?? defaultTasks();
}
export function isPlannerDate(value) {
  return typeof value === 'string' && /^2027-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
}
export function shiftDate(date, days) {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return dateKey(d);
}
export function weekDates(date) {
  const d = new Date(date + 'T12:00:00');
  const monday = shiftDate(date, -((d.getDay() + 6) % 7));
  return Array.from({length: 7}, (_, i) => shiftDate(monday, i));
}
export function monthDates(date) {
  const d = new Date(date + 'T12:00:00');
  return Array.from({length: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()}, (_, i) =>
    dateKey(new Date(d.getFullYear(), d.getMonth(), i + 1)));
}
export function eventsFor(data, date) {
  return (data.events ?? []).filter(event => {
    if (date < event.date) return false;
    if (event.repeat === 'none') return date === event.date;
    if (date > event.until) return false;
    const days = (Date.parse(date) - Date.parse(event.date)) / 86400000;
    return event.repeat === 'daily' || (event.repeat === 'weekly' && days % 7 === 0);
  }).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
export function normalizeData(data) {
  return {...data, events: data.events ?? [], dailyNotes: data.dailyNotes ?? {}, academic: data.academic ?? defaultAcademic(), wellness: data.wellness ?? defaultWellness(), food: data.food ?? defaultFood(), career: data.career ?? defaultCareer(), finance: data.finance ?? defaultFinance(), personal: data.personal ?? defaultPersonal(), journalDetails: data.journalDetails ?? {}};
}
export function validateData(x) {
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const string = v => typeof v === 'string';
  const time = v => string(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const task = t => object(t) && string(t.id) && string(t.title) && typeof t.done === 'boolean' &&
    SECTIONS.includes(t.category) && (t.priority === undefined || typeof t.priority === 'boolean') && (t.assignment === undefined || (t.category==='Academics' && validateAssignment(t.assignment))) && (t.wellnessActivity===undefined||(t.category==='Wellness'&&validateWellnessActivity(t.wellnessActivity)));
  const goal = g => object(g) && string(g.id) && string(g.title) && SECTIONS.includes(g.category) &&
    Number.isFinite(g.progress) && g.progress >= 0 && g.progress <= 100;
  const event = e => object(e) && string(e.id) && string(e.title) && isPlannerDate(e.date) &&
    time(e.start) && time(e.end) && e.end > e.start && EVENT_CATEGORIES.includes(e.category) &&
    ['none','daily','weekly'].includes(e.repeat) &&
    (e.repeat === 'none' || (isPlannerDate(e.until) && e.until >= e.date));
  const datedText = v => object(v) && Object.entries(v).every(([key, value]) => isPlannerDate(key) && string(value));
  return object(x) && x.version === 1 && ['name','intention','milestone'].every(k => string(x[k])) &&
    isPlannerDate(x.milestoneDate) && object(x.days) &&
    Object.entries(x.days).every(([k,v]) => isPlannerDate(k) && Array.isArray(v) && v.every(task) && v.filter(t => t.priority).length <= 3) &&
    Array.isArray(x.goals) && x.goals.every(goal) && object(x.notes) && Object.values(x.notes).every(string) &&
    datedText(x.journal) && (x.events === undefined || (Array.isArray(x.events) && x.events.every(event))) &&
    (x.dailyNotes === undefined || datedText(x.dailyNotes)) && (x.academic === undefined || validateAcademic(x.academic)) && (x.wellness===undefined || validateWellness(x.wellness,isPlannerDate)) && (x.food===undefined || validateFood(x.food,isPlannerDate)) && (x.career===undefined || validateCareer(x.career)) && (x.finance===undefined || validateFinance(x.finance,isPlannerDate)) && (x.personal===undefined || validatePersonal(x.personal,isPlannerDate)) && (x.journalDetails===undefined || validateJournalDetails(x.journalDetails,isPlannerDate));
}
export function loadData(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return initialData();
    const parsed = JSON.parse(raw);
    return validateData(parsed) ? normalizeData(parsed) : initialData();
  } catch {
    return initialData();
  }
}
export function prettyDate(d) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'});
}
