import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

// Wraps every public page: header, main content and footer.
export default function PageShell({ children, variant = 'compact', announcement, tagline, address }) {
  return (
    <div className="min-h-screen bg-cream text-body">
      <SiteHeader variant={variant} announcement={announcement} tagline={tagline} />
      <main id="main">{children}</main>
      <SiteFooter address={address} />
    </div>
  );
}
