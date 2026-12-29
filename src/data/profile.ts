export interface ExternalLink {
  label: string;
  url: string;
  kind: 'email' | 'linkedin' | 'github';
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  cgpa: string;
  minor: string;
  minorCgpa: string;
}

export interface Theme {
  id: string;
  title: string;
  /** Technical category label for TokenMaxxer / Agent surfaces. */
  category: string;
  /** Plain-language explanation for Human mode. Mark jargon with [[Term]]. */
  plain: string;
  /** Denser technical explanation for TokenMaxxer / Agent surfaces. */
  technical: string;
  /** High-signal tools and methods segregated under this focus area. */
  tools: string[];
}

export interface SecondaryLink {
  label: string;
  url: string;
}

export interface ProudMoment {
  value: string;
  label: string;
  why: string;
  href: string;
  cta: string;
  extraLinks?: SecondaryLink[];
}

export interface CertificationItem {
  issuer: string;
  name: string;
  url: string;
}

export const SITE_URL = 'https://kalash1106.github.io';

export const LAST_UPDATED = '2026-12-29';

export const profile = {
  name: 'Kalash Shah',
  handle: 'kalash1106',
  title: 'Senior AI Research Engineer',
  employer: 'Fractal Analytics',
  location: 'India',
  focus: 'Open-Source LLM Post-Training, Synthetic Data, Self-Improving Agents & Evals',
  summary:
    'Senior AI Research Engineer at Fractal Analytics (India) training open-source LLMs for healthcare and enterprise, building self-improving AI agents, synthetic datasets, and reliable evals. Author of 4 peer-reviewed papers; World #1 on HealthBench Hard (50.15) and #3 on χ-Bench.',
  shortBio:
    'Senior AI Research Engineer at Fractal Analytics (India) training open-source LLMs for healthcare and enterprise, building self-improving AI agents, synthetic datasets, and evals.',
  email: 'kalashsshah@gmail.com',
  portraitAlt: 'Kalash Shah smiling, sitting on a grassy hill above a beach.',
  knowsAbout: [
    'LLM Post-Training',
    'Rubric-Based Reinforcement Learning',
    'Synthetic Data Generation',
    'Agentic Systems',
    'Automated Harness Optimization',
    'AI Evaluations',
    'Medical AI',
    'vLLM Inference Optimization',
  ],
  intro: {
    eyebrow: 'Hi, I’m',
    tagline: 'Senior AI Research Engineer at Fractal Analytics.',
    pedigree: "India · IIT Bombay '24 (CS & AI Minor)",
    paragraphs: [
      'I train open-source LLMs for healthcare and enterprise, generate [[synthetic datasets]], build [[AI agent]]s that refine their own setups, and design reliable evals.',
    ],
  },
  themes: [
    {
      id: 'adapting-models',
      title: 'Adapting open-source models',
      category: 'Post-Training & RL',
      plain:
        'I specialize open-weight models for clinical and financial tasks through [[post-training]], from supervised runs to [[rubric-based RL]].',
      technical:
        'Post-training open-weight Qwen models via SFT, on-policy self-distillation (OPSD), and rubric-graded GSPO across multi-GPU VERL and TRL pipelines.',
      tools: ['SFT', 'OPSD', 'GSPO', 'Rubric-Based RL', 'Distributed Training', 'TRL', 'VERL'],
    },
    {
      id: 'self-improving-agents',
      title: 'Self-improving agent harnesses',
      category: 'Agentic Systems',
      plain:
        'An [[AI agent]] pairs a model with prompts, tools, memory, and guardrails. I build [[agent harnesses]] that iteratively tune themselves against task evals.',
      technical:
        'Automated harness optimization loops that evolve prompts, tool schemas, routing policies, and test-time compute budgets against held-out multi-step evals.',
      tools: [
        'Automated Harness Optimization',
        'Agent Harnesses',
        'Multi-Agent Systems',
        'DeepAgents',
      ],
    },
    {
      id: 'measuring',
      title: 'Measuring what works',
      category: 'Evals & Synthetic Data',
      plain:
        'Models fail in quiet ways unless tested thoroughly. I build [[benchmark]]s, generate [[synthetic data]], and run [[LLM-as-a-Judge]] graders at scale.',
      technical:
        'Decontaminated agentic evals, doctor-grounded multi-dimensional rubrics, synthetic trajectory generation, and calibrated LLM-as-a-Judge grading pipelines.',
      tools: [
        'Agentic Benchmarks',
        'Rubric Evaluation',
        'Synthetic Data',
        'LLM-as-a-Judge',
        'Harbor (Eval)',
      ],
    },
    {
      id: 'speed',
      title: 'Making models fast',
      category: 'Inference & Systems',
      plain:
        'Slow answers break real workflows. I serve models with [[vLLM]] and optimize latency with [[MTP]] and GPU kernel tuning.',
      technical:
        'Production vLLM serving, multi-token prediction (MTP) heads, and GPU kernel profiling to reduce time-per-output-token (TPOT) under real concurrency.',
      tools: ['vLLM', 'MTP', 'GPU Kernels', 'TPOT Optimization'],
    },
  ] satisfies Theme[],
  proud: [
    {
      value: '#1',
      label: 'World rank on HealthBench Hard (Feb 2026)',
      why: 'Our 30B open-weight model Fathom-Vaidya (Vaidya 2.0) topped OpenAI’s doctor-graded medical reasoning benchmark, outperforming GPT-5 thinking (score 50.15). I co-authored the paper behind it.',
      href: '/publications/#fathom-vaidya',
      cta: 'Read the paper',
      extraLinks: [
        { label: 'Vaidya.ai', url: 'https://vaidya.ai/' },
        {
          label: 'Launch Press',
          url: 'https://fractal.ai/about-us/media/fractal-launches-vaidya-2.0/',
        },
      ],
    },
    {
      value: '#3',
      label: 'On the χ-Bench leaderboard',
      why: 'Our healthcare agent suite placed third on Actava’s public benchmark for end-to-end clinical and payer workflows.',
      href: 'https://www.actava.ai/benchmarks/leaderboards',
      cta: 'View leaderboard',
    },
    {
      value: '4',
      label: 'Peer-reviewed papers',
      why: 'Published at EMNLP, NeurIPS, ACL, AIME, IEEE ICIP, and ACM CIKM across medical reasoning, agents, and computer vision.',
      href: '/publications/',
      cta: 'See all 4 papers',
    },
  ] satisfies ProudMoment[],
  contact: {
    heading: 'Say Namaste.',
    technicalHeading: 'Contact',
    blurb: 'Always up for talking AI research, and practical agents.',
  },
  links: [
    {
      label: 'Email',
      url: 'mailto:kalashsshah@gmail.com',
      kind: 'email',
    },
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/kalash-shah-b4567a20b/',
      kind: 'linkedin',
    },
    {
      label: 'GitHub',
      url: 'https://github.com/Kalash1106',
      kind: 'github',
    },
  ] satisfies ExternalLink[],
  education: {
    institution: 'Indian Institute of Technology Bombay',
    degree: 'B.Tech., Mechanical Engineering',
    period: 'Nov 2020 – May 2024',
    cgpa: '9.28/10',
    minor: 'Minor in Computer Science and Artificial Intelligence',
    minorCgpa: '9.40/10',
  } satisfies EducationItem,
  certifications: [
    {
      issuer: 'Anthropic / Credly',
      name: 'Claude Certified Architect — Developer',
      url: 'https://www.credly.com/badges/1c74eacc-6911-4863-8048-8593d1fabdd6/public_url',
    },
    {
      issuer: 'Anthropic / Credly',
      name: 'Claude Certified Architect — Professional',
      url: 'https://www.credly.com/badges/3b6a1027-7a3b-4594-8570-58ae665d112c',
    },
  ] satisfies CertificationItem[],
};
