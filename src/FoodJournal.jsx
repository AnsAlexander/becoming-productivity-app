import React from 'react';
import { Plus, Pencil, Trash2, Utensils, Coffee, Soup, Apple, Eye, EyeOff } from 'lucide-react';
import { MEALS, foodSummary } from './food.js';
import { prettyDate } from './data.js';

const mealIcons={Breakfast:Coffee,Lunch:Soup,Dinner:Utensils,'Snacks & drinks':Apple};
const formatCalories=value=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(value);

export function FoodJournal({data,date,onAdd,onEdit,onDelete,onToggleCalories}) {
  const summary=foodSummary(data,date);
  const show=data.food.showCalories;
  return <section className="panel food-journal">
    <div className="section-top food-header">
      <div><h2>Food <em>journal.</em></h2><p>{prettyDate(date)} · Meals, snacks and drinks</p></div>
      <div className="food-header-actions">
        <button className="outline" onClick={onToggleCalories} aria-pressed={show}>{show?<EyeOff size={16}/>:<Eye size={16}/>} {show?'Hide calories':'Show calories'}</button>
        <button className="outline" onClick={()=>onAdd('Breakfast')}><Plus size={16}/> Add food</button>
      </div>
    </div>
    <div className="food-summary">
      <div><small>FOOD ENTRIES</small><strong>{summary.entries.length}</strong></div>
      {show&&<div><small>RECORDED CALORIES</small><strong>{summary.calorieCount?formatCalories(summary.recordedCalories):'—'}{summary.calorieCount>0&&<span> kcal</span>}</strong><p>{summary.calorieCount} of {summary.entries.length} entries have calorie information</p></div>}
    </div>
    <div className="meal-grid">
      {MEALS.map(meal=>{
        const Icon=mealIcons[meal],entries=summary.entries.filter(e=>e.meal===meal);
        return <section key={meal} className="meal-card">
          <div className="meal-card-head"><div><Icon size={19} strokeWidth={1.4}/><h3>{meal}</h3></div><button className="icon-button" aria-label={'Add '+meal.toLowerCase()} title={'Add '+meal.toLowerCase()} onClick={()=>onAdd(meal)}><Plus size={19}/></button></div>
          {entries.length?entries.map(entry=><article className="food-entry" key={entry.id}><div className="food-entry-copy"><h4>{entry.title}</h4>{entry.portion&&<p>{entry.portion}</p>}{entry.notes&&<p className="food-note">{entry.notes}</p>}</div>{show&&entry.calories!==null&&<span className="food-calories">{formatCalories(entry.calories)} kcal</span>}<div className="task-actions"><button className="icon-button" aria-label={'Edit '+entry.title} onClick={()=>onEdit(entry)}><Pencil size={15}/></button><button className="icon-button" aria-label={'Delete '+entry.title} onClick={()=>onDelete(entry)}><Trash2 size={15}/></button></div></article>):<p className="food-empty">No entries yet.</p>}
        </section>;
      })}
    </div>
    <p className="academic-hint">Add as much or as little as you want. Calorie information is optional and totals reflect only the amounts you record.</p>
  </section>;
}

export function FoodForm({entry,meal,showCalories,onSave,onClose}) {
  return <form onSubmit={e=>{
    e.preventDefault();const f=new FormData(e.currentTarget),title=String(f.get('title')).trim();
    if(!title)return;
    onSave({title,meal:String(f.get('meal')),portion:String(f.get('portion')).trim(),notes:String(f.get('notes')).trim(),calories:showCalories?(f.get('calories')===''?null:Number(f.get('calories'))):(entry?.calories??null)});
  }}>
    <label className="field">Food or drink<input name="title" required maxLength={160} defaultValue={entry?.title??''} placeholder="What did you have?" autoFocus/></label>
    <label className="field">Meal<select name="meal" defaultValue={entry?.meal??meal??'Breakfast'}>{MEALS.map(m=><option key={m}>{m}</option>)}</select></label>
    <label className="field">Portion or description (optional)<input name="portion" maxLength={160} defaultValue={entry?.portion??''} placeholder="e.g. one bowl or a sandwich"/></label>
    {showCalories&&<label className="field">Calories (optional)<input name="calories" type="number" min="0" max="100000" step="any" defaultValue={entry?.calories??''} placeholder="Leave blank if unknown"/></label>}
    <label className="field">Notes (optional)<textarea name="notes" rows={2} maxLength={500} defaultValue={entry?.notes??''} placeholder="Ingredients, recipe ideas, or how it felt"/></label>
    <div className="modal-actions"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary" type="submit">Save food</button></div>
  </form>;
}
