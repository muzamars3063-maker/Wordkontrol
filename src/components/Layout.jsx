import { useEffect } from 'react';
import Header from './Header.jsx';
import { useI18n } from '../i18n/index.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

export default function Layout({ children }) {
  const [dark, setDark] = useLocalStorage('wordkontrol:dark', true);
  const { t } = useI18n();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  return (
    <div className="app">
      <Header dark={dark} onToggleTheme={() => setDark((prev) => !prev)} />
      <main>{children}</main>
      <footer className="footer">
        <span>{t('footer.team')}</span>
        <span>{t('footer.storage')}</span>
      </footer>
    </div>
  );
}
