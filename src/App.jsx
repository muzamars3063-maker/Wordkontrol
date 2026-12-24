import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import StatsGrid from './components/StatsGrid.jsx';
import Editor from './components/Editor.jsx';
import CaseToolbar from './components/CaseToolbar.jsx';
import IssueList from './components/IssueList.jsx';
import TopWords from './components/TopWords.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { applyCase, applyFix, findIssues, getStats, getTopWords } from './lib/text.js';
import './App.css';

const HISTORY_LIMIT = 8;

function makeTitle(text) {
  const firstLine = text.trim().split('\n')[0] ?? '';
  return firstLine.length > 46 ? `${firstLine.slice(0, 46)}...` : firstLine || 'Sarlavhasiz matn';
}

export default function App() {
  const [text, setText, resetText] = useLocalStorage('wordkontrol:text', '');
  const [history, setHistory] = useLocalStorage('wordkontrol:history', []);
  const [dark, setDark] = useLocalStorage('wordkontrol:dark', true);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => getStats(text), [text]);
  const issues = useMemo(() => findIssues(text), [text]);
  const topWords = useMemo(() => getTopWords(text), [text]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  function saveToHistory() {
    if (!text.trim()) return;
    const entry = {
      id: Date.now(),
      title: makeTitle(text),
      text,
      words: stats.words,
      date: new Date().toLocaleString('uz-UZ', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHistory((prev) => [entry, ...prev].slice(0, HISTORY_LIMIT));
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (error) {
      setCopied(false);
    }
  }

  function downloadText() {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wordkontrol-matn.txt';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleFix(fix) {
    setText((prev) => applyFix(prev, fix));
  }

  function handleCase(action) {
    setText((prev) => applyCase(prev, action));
  }

  function handleRestore(item) {
    setText(item.text);
  }

  function handleDelete(id) {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }

  function handleClearAll() {
    setHistory([]);
    resetText();
  }

  return (
    <div className="app">
      <Header dark={dark} onToggleTheme={() => setDark((prev) => !prev)} />
      <main>
        <StatsGrid stats={stats} />
        <div className="workspace">
          <div className="column">
            <Editor
              text={text}
              onChange={setText}
              onClear={() => setText('')}
              onDownload={downloadText}
            />
            <CaseToolbar onChangeCase={handleCase} onCopy={copyText} copied={copied} />
            <button
              type="button"
              className="primary-button"
              onClick={saveToHistory}
              disabled={!text.trim()}
            >
              Versiyani saqlash
            </button>
          </div>
          <div className="column">
            <IssueList issues={issues} onFix={handleFix} />
            <TopWords words={topWords} />
            <HistoryPanel
              items={history}
              onRestore={handleRestore}
              onDelete={handleDelete}
              onClearAll={handleClearAll}
            />
          </div>
        </div>
      </main>
      <footer className="footer">
        <span>Wordkontrol · Muzaffar jamoasi</span>
        <span>Ma\u2019lumot brauzerda saqlanadi</span>
      </footer>
    </div>
  );
}
