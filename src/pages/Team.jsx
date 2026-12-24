import { useI18n } from '../i18n/index.jsx';

export default function Team() {
  const { t, dict } = useI18n();
  const team = dict.team;

  return (
    <section className="panel">
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent)] text-xl font-bold text-white">
            M
          </span>
          <div>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
              {t('team.badge')}
            </span>
            <h2 className="mt-1 text-xl">{t('team.name')}</h2>
            <p className="text-sm text-[var(--muted)]">{t('team.role')}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed">{t('team.lead')}</p>

        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--panel-soft)] p-3">
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">
              {t('team.labels.name')}
            </dt>
            <dd className="text-sm font-semibold">{t('team.name')}</dd>
          </div>
          <div className="rounded-xl bg-[var(--panel-soft)] p-3">
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">
              {t('team.labels.position')}
            </dt>
            <dd className="text-sm font-semibold">{t('team.position')}</dd>
          </div>
          <div className="rounded-xl bg-[var(--panel-soft)] p-3">
            <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">
              {t('team.labels.project')}
            </dt>
            <dd className="text-sm font-semibold">{t('team.project')}</dd>
          </div>
        </dl>

        <div>
          <h3 className="mb-2 text-sm font-semibold">{t('team.responsibilitiesTitle')}</h3>
          <ul className="flex flex-col gap-1.5 text-sm">
            {team.responsibilities.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="text-[var(--accent)]">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold">{t('team.skillsTitle')}</h3>
          <div className="flex flex-wrap gap-2">
            {team.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[var(--border)] bg-[var(--panel-soft)] px-3 py-1 text-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <p className="border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
          {t('team.footer')}
        </p>
      </div>
    </section>
  );
}
