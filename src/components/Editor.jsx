import { useI18n } from '../i18n/index.jsx';

export default function Editor({ text, onChange, onClear, onDownload }) {
  const { t } = useI18n();

  return (
    <section className="editor">
      <div className="editor-head">
        <h2>{t('editor.title')}</h2>
        <div className="editor-actions">
          <button type="button" className="ghost-button" onClick={onDownload} disabled={!text.trim()}>
            {t('editor.download')}
          </button>
          <button type="button" className="ghost-button" onClick={onClear} disabled={!text}>
            {t('editor.clear')}
          </button>
        </div>
      </div>
      <textarea
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t('editor.placeholder')}
        spellCheck="true"
        aria-label={t('editor.aria')}
      />
    </section>
  );
}
