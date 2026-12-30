// What a phone reads when the app goes on its Home Screen. build-web.mjs writes it down as a file. The server sends the same one with an
// invite in it, so that the app on an iPhone opens with the invite that came in through Safari.
/** @param {string | null} [invite] */
export const manifest = (invite = null) => ({
  id: '/', name: 'Daily sail', short_name: 'Daily sail', description: 'A daily sailing game, alone or with a crew.', start_url: invite ? '/#join=' + invite : '/', scope: '/', display: 'standalone', orientation: 'any', background_color: '#0f3a58', theme_color: '#0f3a58',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
})
