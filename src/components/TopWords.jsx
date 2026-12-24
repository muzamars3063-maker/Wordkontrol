export default function TopWords({ words }) {
  if (words.length === 0) {
    return (
      <section className="panel">
        <h2>Takror so\u2019zlar</h2>
        <p className="empty-state">Takrorlangan so\u2019z yo\u2019q.</p>
      </section>
    );
  }

  const max = words[0].count;

  return (
    <section className="panel">
      <h2>Takror so\u2019zlar</h2>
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
