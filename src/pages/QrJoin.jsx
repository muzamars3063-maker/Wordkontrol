// Ibrohim: QR orqali parolsiz kirish. Tayyor funksiya: useAuth().joinByCode(kod, ism)
import AuthShell from '../components/AuthShell.jsx';
import { PageStub } from '../components/ui.jsx';

export default function QrJoin() {
  return (
    <AuthShell title="QR bilan kirish">
      <PageStub title="QR orqali kirish" owner="Ibrohim" />
    </AuthShell>
  );
}
