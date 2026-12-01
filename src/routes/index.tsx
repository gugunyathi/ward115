import { createFileRoute } from '@tanstack/react-router';
import Experience from '@/components/ward/Experience';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Ward 115 — One community. Connected. | Signal Desk' },
      { name: 'description', content: 'Explore Ward 115 in Johannesburg, report municipal faults, connect with your neighbourhood and Councillor Mark van der Merwe. Powered by Signal Desk.' },
      { property: 'og:title', content: 'Ward 115 — One community. Connected.' },
      { property: 'og:description', content: 'Connected people. Intelligent infrastructure. Explore your ward, find official reporting channels and join your neighbourhood community.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Experience,
});
