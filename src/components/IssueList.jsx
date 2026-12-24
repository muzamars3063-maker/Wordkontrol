export default function IssueList({ issues, onFix }) {
  if (issues.length === 0) {
    return (
      <section className="panel">
        <h2>Tekshiruv</h2>
        <p className="empty-state">Muammo topilmadi. Matn toza.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Tekshiruv</h2>
      <ul className="issue-list">
        {issues.map((issue) => (
          <li key={issue.id} className={`issue issue-${issue.level}`}>
            <div>
              <span className="issue-title">{issue.title}</span>
              <p className="issue-detail">{issue.detail}</p>
            </div>
            {issue.fix ? (
              <button type="button" className="chip-button" onClick={() => onFix(issue.fix)}>
                Tuzatish
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
