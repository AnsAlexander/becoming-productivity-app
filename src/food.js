// A neutral meal journal. Nutrition amounts are optional, user-entered
// label values, never calorie limits or estimates of what someone should eat.
export const MEALS = ['Breakfast','Lunch','Dinner','Snacks & drinks'];
export const defaultFood = () => ({days:{},showCalories:false});
export function foodFor(data,date) {return data.food?.days[date]??[]}
export function foodSummary(data,date) {
  const entries=foodFor(data,date);
  const withCalories=entries.filter(e=>e.calories!==null);
  return {entries,calorieCount:withCalories.length,recordedCalories:withCalories.reduce((sum,e)=>sum+e.calories,0)};
}
export function validateFood(food,validDate) {
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const entry=e=>object(e)&&typeof e.id==='string'&&typeof e.title==='string'&&MEALS.includes(e.meal)&&
    typeof e.portion==='string'&&typeof e.notes==='string'&&
    (e.calories===null||Number.isFinite(e.calories)&&e.calories>=0&&e.calories<=100000);
  return object(food)&&typeof food.showCalories==='boolean'&&object(food.days)&&
    Object.entries(food.days).every(([d,entries])=>validDate(d)&&Array.isArray(entries)&&entries.every(entry));
}
