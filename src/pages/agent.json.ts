import type { APIRoute } from 'astro';
import { renderAgentJson } from '../lib/markdown';

export const GET: APIRoute = () => {
  return new Response(`${JSON.stringify(renderAgentJson(), null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
