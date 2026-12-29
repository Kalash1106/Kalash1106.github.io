/**
 * Plain-language glossary.
 *
 * Copy in `src/data/*.ts` marks jargon with `[[Term]]`.
 * - Human pages emit `<span class="term" tabindex="0" data-def="...">Term</span>`
 *   with ZERO child text nodes so non-CSS HTML scrapers/agents read clean prose.
 * - Markdown / JSON endpoints drop the brackets (`stripTerms`).
 */

export const glossary: Record<string, string> = {
  'post-training':
    "Extra training after a model's first big training run, to make it better at specific jobs.",
  benchmark: 'A fixed test used to compare AI systems fairly.',
  vllm: 'Open-source software for serving language models quickly.',
  'healthbench hard':
    'The hardest slice of HealthBench, a test of medical conversations graded against doctor-written checklists.',
  'agent harnesses':
    'Everything around a model that makes it an agent: instructions, tools, memory, and the loop that runs them.',
  'ai agent':
    'An AI system that takes actions with tools to reach a goal, instead of only answering a question.',
  'rubric-based rl':
    'Reinforcement learning where answers are scored against a checklist (a rubric) instead of one right answer.',
  'synthetic data':
    'Training examples made by software or AI instead of collected from real people.',
  'synthetic datasets':
    'Training datasets made by software or AI instead of collected from real people.',
  'llm-as-a-judge': 'Using a language model to grade another model’s answers.',
  'tpot optimization':
    'Reducing time per output token (TPOT): how long the model takes to write each piece of its answer.',
  mtp: 'Multi-token prediction: training a model to guess several next tokens at once, which speeds up answers.',
  sft: 'Supervised fine-tuning: training a model on examples of good answers.',
  opsd: 'On-policy self-distillation: a model learns from feedback on its own attempts.',
  gspo: 'Group Sequence Policy Optimization: a reinforcement-learning method for training language models.',
  trl: 'Transformer Reinforcement Learning: Hugging Face library for SFT and RL post-training.',
  verl: 'Volcano Engine Reinforcement Learning: distributed RL post-training framework for LLMs.',
  'harbor (eval)': 'Containerized agent evaluation harness for running reproducible multi-step tasks.',
  deepagents: 'Framework for building planning- and tool-driven multi-step AI agents.',
  'automated harness optimization':
    'Iteratively tuning an agent’s prompts, tools, and orchestration loop against held-out evals.',
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TERM_RE = /\[\[([^\]]+)\]\]/g;

/** Plain text with the `[[ ]]` markers removed. */
export function stripTerms(text: string): string {
  return text.replace(TERM_RE, '$1');
}

/** All terms used in a string (display form). */
export function termsIn(text: string): string[] {
  return [...text.matchAll(TERM_RE)].map((m) => m[1]);
}

export function defineTerm(term: string): string | undefined {
  return glossary[term.toLowerCase()];
}

/** Wraps `text` as a term only when the glossary knows it (used for skill chips). */
export function maybeTerm(text: string): string {
  return defineTerm(text) ? termify(`[[${text}]]`) : escapeHtml(text);
}

/**
 * HTML-safe string where each known term carries its definition in `data-def`
 * (zero nested text nodes, so non-CSS scrapers never see mangled mid-sentence definitions).
 */
export function termify(text: string): string {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(TERM_RE)) {
    const idx = m.index ?? 0;
    out += escapeHtml(text.slice(last, idx));
    const display = m[1];
    const def = defineTerm(display);
    out += def
      ? `<span class="term" tabindex="0" data-def="${escapeHtml(def)}">${escapeHtml(display)}</span>`
      : escapeHtml(display);
    last = idx + m[0].length;
  }
  out += escapeHtml(text.slice(last));
  return out;
}
