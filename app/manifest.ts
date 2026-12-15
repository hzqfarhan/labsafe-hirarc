import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LabSafe HIRARC: IT Workplace Risk Assessment',
    short_name: 'LabSafe',
    description: 'Identify, rate, control and track IT lab hazards with DOSH HIRARC, and check each assessment against legal and ethical rules.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#eef5f9',
    theme_color: '#2a7fa8',
    orientation: 'any',
    categories: ['productivity', 'education', 'utilities'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Report a hazard', url: '/report', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'New assessment', url: '/assess', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
