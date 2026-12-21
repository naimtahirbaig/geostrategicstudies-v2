import JournalCover from './JournalCover';

// Kept for older imports: renders the new burgundy cover at a small size.
export default function IssueCover({ className = '' }) {
  return <div className={className}><JournalCover width={220} tilt={false} /></div>;
}
