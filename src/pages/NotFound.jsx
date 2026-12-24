import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/index.jsx';

export default function NotFound() {
  const { t } = useI18n();

  return (
    <section className="panel flex flex-col items-start gap-3">
      <h2>{t('notFound.title')}</h2>
      <p className="text-sm text-[var(--muted)]">{t('notFound.text')}</p>
      <Link to="/" className="primary-button">
        {t('notFound.back')}
      </Link>
    </section>
  );
}
