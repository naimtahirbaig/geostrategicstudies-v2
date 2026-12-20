export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: 'https://www.geostrategicstudies.org/sitemap.xml',
    host: 'https://www.geostrategicstudies.org',
  };
}
