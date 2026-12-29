import type { APIRoute } from 'astro';
import { renderHomeMd } from '../lib/markdown';

export const GET: APIRoute = () => {
  return new Response(renderHomeMd(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
