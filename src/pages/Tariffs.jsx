import { useMemo, useState } from 'react';
import Progress from '../components/Progress.jsx';
import { useI18n } from '../i18n/index.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { splitWords } from '../lib/text.js';
import {
  DEFAULT_PLAN_ID,
  MAX_DAILY_WORDS,
  formatPrice,
  getPlan,
  tariffs,
} from '../data/tariff.js';

export default function Tariffs() {
  const { t, dict } = useI18n();
  const [billing, setBilling] = useState('monthly');
  const [planId, setPlanId] = useLocalStorage('wordkontrol:plan', DEFAULT_PLAN_ID);
  const [text] = useLocalStorage('wordkontrol:text', '');

  const currentPlan = getPlan(planId);
  const wordsUsed = useMemo(() => splitWords(text).length, [text]);

  return (
    <div className="flex flex-col gap-6">
      <section className="panel">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>{t('tariffs.title')}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{t('tariffs.subtitle')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`chip-button ${billing === 'monthly' ? 'accent' : ''}`}
              onClick={() => setBilling('monthly')}
            >
              {t('tariffs.monthly')}
            </button>
            <button
              type="button"
              className={`chip-button ${billing === 'yearly' ? 'accent' : ''}`}
              onClick={() => setBilling('yearly')}
            >
              {t('tariffs.yearly')}
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">{t('tariffs.yearlyNote')}</p>
        <div className="mt-4 max-w-md">
          <Progress
            value={wordsUsed}
            max={currentPlan.limits.wordsPerDay}
            label={t('tariffs.usageTitle')}
            hint={t('tariffs.usageValue', {
              used: wordsUsed,
              limit: formatPrice(currentPlan.limits.wordsPerDay),
            })}
          />
          <p className="mt-2 text-xs text-[var(--muted)]">
            {t('tariffs.currentPlan', { name: t(`plans.${currentPlan.id}.name`) })}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tariffs.map((plan) => {
          const active = plan.id === currentPlan.id;
          const price = plan.price[billing];
          const features = dict.plans[plan.id].features;
          return (
            <article
              key={plan.id}
              className={`relative flex flex-col gap-4 rounded-2xl border bg-[var(--panel)] p-5 shadow-[var(--shadow)] ${
                plan.highlight ? 'border-[var(--accent)]' : 'border-[var(--border)]'
              }`}
            >
              {plan.highlight ? (
                <span className="absolute right-4 top-4 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  {t('tariffs.popular')}
                </span>
              ) : null}
              <div>
                <h3 className="text-base font-semibold">{t(`plans.${plan.id}.name`)}</h3>
                <p className="mt-0.5 text-xs text-[var(--muted)]">{t(`plans.${plan.id}.desc`)}</p>
              </div>
              <p className="flex items-baseline gap-1">
                <strong className="text-2xl">{formatPrice(price)}</strong>
                <span className="text-xs text-[var(--muted)]">
                  {t('tariffs.currency')}
                  {billing === 'monthly' ? t('tariffs.perMonth') : t('tariffs.perYear')}
                </span>
              </p>
              <ul className="flex flex-col gap-1.5 text-sm">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-[var(--info)]">
                      ✓
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Progress
                value={plan.limits.wordsPerDay}
                max={MAX_DAILY_WORDS}
                label={t('tariffs.wordLimit')}
                hint={formatPrice(plan.limits.wordsPerDay)}
                tone={active ? 'info' : 'accent'}
              />
              <dl className="grid grid-cols-2 gap-2 text-xs text-[var(--muted)]">
                <div>
                  <dt>{t('tariffs.historySize')}</dt>
                  <dd className="font-semibold text-[var(--text)]">
                    {Number.isFinite(plan.limits.historyVersions)
                      ? plan.limits.historyVersions
                      : t('tariffs.unlimited')}
                  </dd>
                </div>
                <div>
                  <dt>{t('tariffs.teamMembers')}</dt>
                  <dd className="font-semibold text-[var(--text)]">
                    {Number.isFinite(plan.limits.teamMembers)
                      ? plan.limits.teamMembers
                      : t('tariffs.unlimited')}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                className={active ? 'chip-button accent mt-auto' : 'ghost-button mt-auto'}
                onClick={() => setPlanId(plan.id)}
                disabled={active}
              >
                {active ? t('tariffs.current') : t('tariffs.choose')}
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
