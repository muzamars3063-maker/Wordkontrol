import { useI18n } from '../i18n/index.jsx';

export default function HistoryPanel({ items, onRestore, onDelete, onClearAll }) {
  const { t } = useI18n();

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t('history.title')}</h2>
        {items.length > 0 ? (
          <button type="button" className="ghost-button" onClick={onClearAll}>
            {t('history.clearAll')}
          </button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="empty-state">{t('history.empty')}</p>
      ) : (
        <ul className="history-list">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className="history-open" onClick={() => onRestore(item)}>
                <span className="history-title">{item.title}</span>
                <span className="history-meta">
                  {t('history.meta', { words: item.words, date: item.date })}
                </span>
              </button>
              <button
                type="button"
                className="ghost-button danger"
                onClick={() => onDelete(item.id)}
                aria-label={t('history.delete')}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
