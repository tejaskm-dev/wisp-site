// Plain files out, so the site can live on any host.
const base = process.env.NEXT_PUBLIC_BASE || ''
export default { output: 'export', trailingSlash: true, basePath: base, images: { unoptimized: true }, reactStrictMode: true }
