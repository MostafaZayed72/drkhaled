export default defineEventHandler((event) => {
  const baseUrl = 'https://www.drkhaledelshakankiry.com'
  const staticRoutes = [
    { loc: '/', priority: '1.0', changefreq: 'weekly' },
    { loc: '/en', priority: '0.9', changefreq: 'weekly' },
    { loc: '/blog', priority: '0.9', changefreq: 'daily' },
    { loc: '/en/blog', priority: '0.8', changefreq: 'daily' },
  ]

  const blogSlugs = [
    'daily-skincare-youthful-radiance-collagen-guide',
    'facial-palsy-aftermath-modern-aesthetic-treatment',
    'subdermal-face-neck-muscle-lift-local-anesthesia',
    'hydro-lift-and-collagen-biostimulators',
  ]

  const blogRoutes = blogSlugs.flatMap((slug) => [
    { loc: `/blog/${slug}`, priority: '0.8', changefreq: 'monthly' },
    { loc: `/en/blog/${slug}`, priority: '0.7', changefreq: 'monthly' },
  ])

  const allRoutes = [...staticRoutes, ...blogRoutes]
  const lastmod = new Date().toISOString().split('T')[0]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${baseUrl}${r.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})
