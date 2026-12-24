import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import TextChecker from './pages/TextChecker.jsx';
import Tariffs from './pages/Tariffs.jsx';
import Team from './pages/Team.jsx';
import NotFound from './pages/NotFound.jsx';
import './App.css';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<TextChecker />} />
        <Route path="/tariflar" element={<Tariffs />} />
        <Route path="/jamoa" element={<Team />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
