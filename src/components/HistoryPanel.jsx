export default function HistoryPanel({ items, onRestore, onDelete, onClearAll }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Tarix</h2>
        {items.length > 0 ? (
          <button type="button" className="ghost-button" onClick={onClearAll}>
            Hammasini o\u2019chirish
          </button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="empty-state">Hali saqlangan matn yo\u2019q.</p>
      ) : (
        <ul className="history-list">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className="history-open" onClick={() => onRestore(item)}>
                <span className="history-title">{item.title}</span>
                <span className="history-meta">
                  {item.words} so\u2019z · {item.date}
                </span>
              </button>
              <button
                type="button"
                className="ghost-button danger"
                onClick={() => onDelete(item.id)}
                aria-label="O\u2019chirish"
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
