export default function Header({ dark, onToggleTheme }) {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark">W</span>
        <div>
          <h1>Wordkontrol</h1>
          <p className="brand-sub">Matnni tekshirish va tartibga solish</p>
        </div>
      </div>
      <button type="button" className="ghost-button" onClick={onToggleTheme}>
        {dark ? 'Yorug\u2019 rejim' : 'Qorong\u2019i rejim'}
      </button>
    </header>
  );
}
