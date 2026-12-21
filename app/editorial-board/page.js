import PageShell from '@/components/site/PageShell';
import EditorialBoardContent from '@/components/EditorialBoardContent';

export const metadata = { title: 'Editorial Board — GSSO Journal of International Security Studies', description: 'Editorial board, open positions and the peer reviewer pool of the GSSO Journal of International Security Studies.' };

export default function Page() {
  return (
    <PageShell>
<EditorialBoardContent />
    </PageShell>
  );
}
