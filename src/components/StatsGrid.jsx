import { formatMinutes } from '../lib/text.js';

function Card({ label, value, hint }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint ? <span className="stat-hint">{hint}</span> : null}
    </div>
  );
}

export default function StatsGrid({ stats }) {
  return (
    <section className="stats-grid" aria-label="Matn statistikasi">
      <Card label="So\u2019z" value={stats.words} hint={`${stats.uniqueWords} xil`} />
      <Card label="Belgi" value={stats.chars} hint={`${stats.charsNoSpace} bo\u2019sh joysiz`} />
      <Card label="Gap" value={stats.sentences} hint={`${stats.paragraphs} abzats`} />
      <Card
        label="O\u2019qish"
        value={formatMinutes(stats.readingMinutes)}
        hint={`So\u2019zlash: ${formatMinutes(stats.speakingMinutes)}`}
      />
      <Card label="O\u2019rtacha so\u2019z" value={stats.avgWord} hint="belgi hisobida" />
    </section>
  );
}
