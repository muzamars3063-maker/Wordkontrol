import { useI18n } from '../i18n/index.jsx';

export default function CaseToolbar({ onChangeCase, onCopy, copied }) {
  const { t } = useI18n();
  const actions = [
    { id: 'upper', label: t('toolbar.upper') },
    { id: 'lower', label: t('toolbar.lower') },
    { id: 'sentence', label: t('toolbar.sentence') },
    { id: 'title', label: t('toolbar.title') },
    { id: 'trim', label: t('toolbar.trim') },
  ];

  return (
    <div className="toolbar">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className="chip-button"
          onClick={() => onChangeCase(action.id)}
        >
          {action.label}
        </button>
      ))}
      <button type="button" className="chip-button accent" onClick={onCopy}>
        {copied ? t('toolbar.copied') : t('toolbar.copy')}
      </button>
    </div>
  );
}
