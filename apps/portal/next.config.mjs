/** API calls go to /v1 on the same origin, so the session cookie and CSRF
 * work without cross-site rules. In development they are proxied to Django. */
// On Render the API is reached over the private network as host:port (render.yaml), so http:// is added.
const RAW = process.env.TENMINA_API_URL || 'http://localhost:8000';
const API = /^https?:\/\//.test(RAW) ? RAW : `http://${RAW}`;

export default {
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ['@tenmina/web-ui', '@tenmina/api-client', '@tenmina/shared'],
  async rewrites() {
    return [{ source: '/v1/:path*', destination: `${API}/v1/:path*` }];
  },
};
