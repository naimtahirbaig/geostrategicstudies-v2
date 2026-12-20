import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';

const SITE_TITLE = 'Geo-Strategic Studies Organisation — Policy · Research · Analysis';
const SITE_DESC = 'Independent think-tank and publisher of the GSSO Journal of International Security Studies, an open-access, peer-reviewed journal in international relations, strategic studies, nuclear deterrence, geopolitics, and peace.';

export const metadata = {
  metadataBase: new URL('https://www.geostrategicstudies.org'),
  title: SITE_TITLE,
  description: SITE_DESC,
  openGraph: {
    type: 'website',
    siteName: 'Geo-Strategic Studies Organisation',
    url: '/',
    title: SITE_TITLE,
    description: SITE_DESC,
    locale: 'en_GB',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'GSSO Journal of International Security Studies' }],
  },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESC, images: ['/og-image.png'] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans bg-[#faf9f6] text-gray-600">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
