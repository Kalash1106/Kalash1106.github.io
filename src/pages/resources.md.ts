import type { APIRoute } from 'astro';
import { renderResourcesMd } from '../lib/markdown';

export const GET: APIRoute = () => {
  return new Response(renderResourcesMd(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
