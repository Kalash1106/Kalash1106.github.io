export interface PublicationVenue {
  name: string;
  type: 'Main Track' | 'Workshop';
}

export interface PublicationLink {
  label: string;
  url: string;
}

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venues: PublicationVenue[];
  /** Concise technical summary for TokenMaxxer, Agent, and structured endpoints. */
  summary: string;
  /** Crisp human-readable summary with concrete public facts. Mark jargon with [[Term]]. */
  plain: string;
  arxivId?: string;
  doi?: string;
  links: PublicationLink[];
}

export const publicationsMeta = {
  title: 'Publications',
  description:
    '4 peer-reviewed papers by Kalash Shah across EMNLP, NeurIPS GenAI4Health, ACL GEM, AIME, IEEE ICIP, and ACM CIKM.',
};

export const publications: Publication[] = [
  {
    id: 'fathom-vaidya',
    title: 'Fathom-Vaidya: Advancing Medical Reasoning via Rubric-Based Rewards',
    authors: ['Kalash Shah', 'Kunal Singh', 'Snehan J', 'Shreyas Singh'],
    year: 2026,
    venues: [
      { name: "EMNLP '26 Main", type: 'Main Track' },
      { name: "NeurIPS '26 GenAI4Health", type: 'Workshop' },
    ],
    summary:
      'Two-stage diagnostic and clinical rubric-RL framework on a 30B open-weight Qwen model (5.3k synthetic multi-turn scenarios); reaches 50.15 on HealthBench Hard (World #1, Feb 2026, ahead of GPT-5 thinking) and lifts MedXpertQA by >10%.',
    plain:
      'Two-stage [[rubric-based RL]] on a 30B open-weight Qwen model using 5.3k synthetic clinical scenarios, reaching 50.15 (World #1, Feb 2026) on [[HealthBench Hard]].',
    arxivId: '2609.24480',
    links: [
      {
        label: 'arXiv',
        url: 'https://arxiv.org/abs/2609.24480',
      },
      {
        label: 'Vaidya.ai',
        url: 'https://vaidya.ai/',
      },
      {
        label: 'Launch Press',
        url: 'https://fractal.ai/about-us/media/fractal-launches-vaidya-2.0/',
      },
    ],
  },
  {
    id: 'vaidya-agents',
    title: 'VAIDYA: Validated Agents for Intelligent Diagnosis & Yielded Analysis',
    authors: ['Kalash Shah', 'Gautam Bhutani', 'Rohitaswa Sarbhangia', 'J. Snehan'],
    year: 2026,
    venues: [
      { name: "AIME '26 (AI in Medicine)", type: 'Main Track' },
      { name: "GEM @ ACL '26", type: 'Workshop' },
    ],
    summary:
      'Multi-agent clinical diagnosis framework decomposing patient encounters into structured reasoning traces with step-level validation checks for reliable differential diagnosis.',
    plain:
      'Multi-agent clinical diagnosis system using structured reasoning traces and step-level validation checks.',
    doi: '10.1007/978-3-032-30813-9_6',
    links: [
      {
        label: 'ACL Anthology',
        url: 'https://aclanthology.org/2026.gem-main.3/',
      },
      {
        label: 'Springer (AIME)',
        url: 'https://doi.org/10.1007/978-3-032-30813-9_6',
      },
      {
        label: 'GitHub',
        url: 'https://github.com/FractalAIResearchLabs/VAIDYA',
      },
    ],
  },
  {
    id: 'visual-prompting-image-mines',
    title: 'Visual Prompting Through Image Mines',
    authors: ['Kalash Shah', 'J. Snehan', 'Gautam Bhutani', 'Kunal Singh', 'Shreyas Singh'],
    year: 2025,
    venues: [{ name: "IEEE ICIP '25", type: 'Main Track' }],
    summary:
      'Retrieves mined visual exemplars as in-context visual prompts to improve downstream computer vision tasks without full model retraining.',
    plain:
      'Automatically mines informative visual exemplars from training data to prompt vision models at inference time.',
    doi: '10.1109/ICIP55913.2025.11084631',
    links: [
      {
        label: 'IEEE',
        url: 'https://ieeexplore.ieee.org/document/11084631',
      },
      {
        label: 'GitHub',
        url: 'https://github.com/Kalash1106/Image-Mines',
      },
    ],
  },
  {
    id: 'm2iou-medical-imaging',
    title:
      'M2IoU: A Min-Max Distance-Based Loss Function for Bounding Box Regression in Medical Imaging',
    authors: [
      'Anurag Kumar Shandilya',
      'Kalash Shah',
      'Bhavik Kanekar',
      'Akshat Gautam',
      'Pavni Tandon',
      'Ganesh Ramakrishnan',
      'Kshitij S. Jadhav',
    ],
    year: 2024,
    venues: [{ name: "CIKM '24", type: 'Main Track' }],
    summary:
      'Min-max corner-distance IoU loss function designed to tighten bounding box regression and localization accuracy on medical imaging scans.',
    plain:
      'A min-max corner-distance IoU loss that helps detection models draw tighter boxes around regions in medical scans.',
    doi: '10.1145/3627673.3679958',
    links: [
      {
        label: 'ACM',
        url: 'https://dl.acm.org/doi/10.1145/3627673.3679958',
      },
    ],
  },
];
