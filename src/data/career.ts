import type { Award, Experience, SkillGroup } from '../types';

export const experience: Experience[] = [
  {
    year: '2020',
    when: '2020 – 2024',
    where: 'Dharmsinh Desai University, Nadiad',
    what: 'B.Tech, Computer Engineering · CGPA 8.33 / 10',
    points: ['Data structures and algorithms, DBMS and OOP foundations'],
  },
  {
    year: '2024',
    when: 'Jan 2024 – Present',
    where: 'Knackroot Technolabs LLP',
    what: 'Software Developer',
    points: [
      'Ship features across an AI chatbot platform, an NFT marketplace and client web apps',
      'Built reusable React / Next.js component libraries',
    ],
  },
  {
    year: '2025',
    when: 'Nov 2025 – Jul 2026',
    where: 'NENS Informatics Pvt. Ltd.',
    what: 'Frontend Developer (Freelance)',
    points: [
      'Delivered a jewellery e-commerce frontend end to end',
      'Worked directly with the client through final delivery',
    ],
  },
  {
    year: '2026',
    when: '2026 · project by project',
    where: 'Freelance · Direct clients',
    what: 'Web Developer',
    points: [
      'Turned Figma designs into 8 pixel-perfect, responsive client websites, all live',
      'Asia Spa Resort, LV Woods, PlusCash, GOOSH, PlusCapital, Finark, NENS Informatics and Axis Jeweltech',
      'Working directly with clients, taking on projects as they come in',
    ],
    current: {
      name: 'ShaktiMind',
      points: [
        'Web app: sports vision training for athletes',
        'Website: sports mind training, in development',
      ],
      links: [
        { label: 'See the work', href: '#/web' },
      ],
    },
  },
];

export const skills: SkillGroup[] = [
  { group: 'Frontend', items: ['JavaScript', 'TypeScript', 'React.js', 'Next.js', 'Zustand', 'Tailwind CSS', 'Shadcn UI', 'Styled-components', 'HTML5', 'CSS3'] },
  { group: 'Backend & data', items: ['Node.js', 'Express.js', 'NestJS', 'REST', 'GraphQL', 'WebSockets', 'PostgreSQL', 'MySQL', 'MongoDB'] },
  { group: 'AI & integrations', items: ['AI image / video generation', 'LoRA training', 'Voice cloning', 'Yoti verification', 'Web3 wallets'] },
  { group: 'Craft', items: ['Figma to pixel-perfect', 'Performance', 'SSR / SSG', 'Git', 'CI/CD', 'Claude Code'] },
];

export const awards: Award[] = [
  { title: 'Appreciation Award', note: 'Knackroot Technolabs · outstanding performance and impact, 2024–2025' },
  { title: 'Pat on the Back', note: 'Knackroot Technolabs · ownership and initiative during internship' },
];
