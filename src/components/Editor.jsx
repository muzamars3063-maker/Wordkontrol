export default function Editor({ text, onChange, onClear, onDownload }) {
  return (
    <section className="editor">
      <div className="editor-head">
        <h2>Matn</h2>
        <div className="editor-actions">
          <button type="button" className="ghost-button" onClick={onDownload} disabled={!text.trim()}>
            Yuklab olish
          </button>
          <button type="button" className="ghost-button" onClick={onClear} disabled={!text}>
            Tozalash
          </button>
        </div>
      </div>
      <textarea
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Matnni shu yerga yozing yoki joylashtiring..."
        spellCheck="true"
        aria-label="Tekshiriladigan matn"
      />
    </section>
  );
}
