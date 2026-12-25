import { Link } from 'react-router-dom';
import { Brand, buttonClass } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)] px-5 text-center">
      <div>
        <Brand />
        <p className="mt-4 text-6xl font-extrabold text-[var(--accent)]">404</p>
        <h1 className="mt-2 text-xl font-bold">Sahifa topilmadi</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Siz izlagan sahifa mavjud emas yoki ko'chirilgan.
        </p>
        <Link to="/" className={buttonClass('primary', 'mt-6')}>
          Bosh sahifaga
        </Link>
      </div>
    </div>
  );
}
