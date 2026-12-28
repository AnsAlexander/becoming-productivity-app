import React from 'react';
import { BookOpen } from 'lucide-react';

const reflections = [
  'Make room for what matters today.',
  'Choose one small step you can finish.',
  'Let your priorities guide your plans.',
  'Leave space for rest and reflection.',
  'Notice the progress you have made.',
  'Start where you are, with what you have.',
  'Make tomorrow a little easier for yourself.'
];

export default function VerseCard({date}) {
  const index = Math.floor((Date.parse(date) - Date.UTC(2027, 0, 1)) / 86400000);
  const reflection = reflections[((index % reflections.length) + reflections.length) % reflections.length] ?? reflections[0];
  return <section className="verse-card" aria-labelledby="verse-title">
    <BookOpen size={19} strokeWidth={1.4} aria-hidden="true" />
    <h2 id="verse-title">Daily reflection</h2>
    <blockquote>{reflection}</blockquote>
  </section>;
}
