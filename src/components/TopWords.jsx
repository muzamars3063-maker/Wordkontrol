import { useI18n } from '../i18n/index.jsx';

export default function TopWords({ words }) {
  const { t } = useI18n();

  if (words.length === 0) {
    return (
      <section className="panel">
        <h2>{t('words.title')}</h2>
        <p className="empty-state">{t('words.empty')}</p>
      </section>
    );
  }

  const max = words[0].count;

  return (
    <section className="panel">
      <h2>{t('words.title')}</h2>
      <ul className="word-list">
        {words.map((item) => (
          <li key={item.word}>
            <span className="word-name">{item.word}</span>
            <span className="word-bar">
              <span style={{ width: `${(item.count / max) * 100}%` }} />
            </span>
            <span className="word-count">{item.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
