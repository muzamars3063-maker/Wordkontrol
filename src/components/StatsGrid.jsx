import { useI18n } from '../i18n/index.jsx';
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
  const { t } = useI18n();

  return (
    <section className="stats-grid" aria-label={t('stats.words')}>
      <Card
        label={t('stats.words')}
        value={stats.words}
        hint={t('stats.unique', { count: stats.uniqueWords })}
      />
      <Card
        label={t('stats.chars')}
        value={stats.chars}
        hint={t('stats.charsNoSpace', { count: stats.charsNoSpace })}
      />
      <Card
        label={t('stats.sentences')}
        value={stats.sentences}
        hint={t('stats.paragraphs', { count: stats.paragraphs })}
      />
      <Card
        label={t('stats.reading')}
        value={formatMinutes(stats.readingMinutes, t)}
        hint={t('stats.speaking', { value: formatMinutes(stats.speakingMinutes, t) })}
      />
      <Card label={t('stats.avgWord')} value={stats.avgWord} hint={t('stats.avgWordHint')} />
    </section>
  );
}
