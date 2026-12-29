import type { APIRoute } from 'astro';
import { renderPublicationsMd } from '../lib/markdown';

export const GET: APIRoute = () => {
  return new Response(renderPublicationsMd(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
