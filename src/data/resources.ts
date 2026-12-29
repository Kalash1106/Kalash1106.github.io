export interface ResourceItem {
  step: number;
  stage: string;
  stageLabel: string;
  id: string;
  title: string;
  format: string;
  url: string;
  /** Single plain-English one-liner with zero technical jargon. */
  oneLiner: string;
}

export const resourcesIntro = {
  eyebrow: 'Resources',
  title: 'AI Learning Roadmap',
  audience: 'For students and early-career engineers getting into AI.',
  lede: 'Five resources I have actually used and loved ♥',
  description:
    'Chronological 5-step AI learning roadmap for students and early-career engineers getting into AI.',
};

export const resources: ResourceItem[] = [
  {
    step: 1,
    stage: 'Step 01 · Basics of Agents',
    stageLabel: 'Basics of Agents',
    id: 'databricks-ai-harness',
    title: 'What is an AI Agent Harness?',
    format: 'Blog Post',
    url: 'https://www.databricks.com/blog/ai-harness',
    oneLiner:
      'Clear breakdown of how an AI model hooks up to tools, memory, and rules to finish tasks.',
  },
  {
    step: 2,
    stage: 'Step 02 · Daily Coding',
    stageLabel: 'Daily Coding',
    id: 'modern-software-developer',
    title: 'CS146S: The Modern Software Developer',
    format: 'Course',
    url: 'https://themodernsoftware.dev/',
    oneLiner:
      'Teaches day-to-day coding, code review, and debugging with modern AI coding tools.',
  },
  {
    step: 3,
    stage: 'Step 03 · Becoming an Agents Pro',
    stageLabel: 'Becoming an Agents Pro',
    id: 'learn-harness-engineering',
    title: 'Learn Harness Engineering',
    format: 'Interactive Guide',
    url: 'https://walkinglabs.github.io/learn-harness-engineering/en/',
    oneLiner:
      'Interactive walkthrough of the engineering patterns that keep AI agents dependable.',
  },
  {
    step: 4,
    stage: 'Step 04 · Deployment',
    stageLabel: 'Deployment',
    id: 'vllm-serving',
    title: 'vLLM',
    format: 'Docs & Tool',
    url: 'https://vllm.ai/',
    oneLiner:
      'Open-source serving engine for running your own AI models fast and cheaply in production.',
  },
  {
    step: 5,
    stage: 'Step 05 · Training',
    stageLabel: 'Training',
    id: 'hf-training-agents-course',
    title: 'Training Agents Course',
    format: 'Hands-On Course',
    url: 'https://huggingface.co/learn/training-agents-course/unit0/introduction',
    oneLiner:
      'Hands-on guide to training open AI models as agents, even without your own GPU.',
  },
];
