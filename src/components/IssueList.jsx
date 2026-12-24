import { useI18n } from '../i18n/index.jsx';

export default function IssueList({ issues, onFix }) {
  const { t } = useI18n();

  if (issues.length === 0) {
    return (
      <section className="panel">
        <h2>{t('issues.title')}</h2>
        <p className="empty-state">{t('issues.clean')}</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>{t('issues.title')}</h2>
      <ul className="issue-list">
        {issues.map((issue) => (
          <li key={issue.id} className={`issue issue-${issue.level}`}>
            <div>
              <span className="issue-title">{t(issue.titleKey)}</span>
              <p className="issue-detail">{t(issue.detailKey, issue.params)}</p>
            </div>
            {issue.fix ? (
              <button type="button" className="chip-button" onClick={() => onFix(issue.fix)}>
                {t('issues.fix')}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
