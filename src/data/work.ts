import type { Project, Site } from '../types';

export const projects: Project[] = [
  {
    id: 'chatbot',
    art: 'chat',
    title: 'AI Chatbot Creator Platform',
    role: 'Frontend / Full-stack · Knackroot Technolabs',
    summary: 'Creators publish chatbots, people chat with them in real time, and switch personas mid-conversation.',
    points: [
      'AI Clone Character flow: Yoti identity check, photo upload for LoRA training, voice recording for cloning',
      'Gem-based virtual currency: purchase flow, balances and history',
      'Memberships, tipping, referrals, fan pages and admin approval',
    ],
    tech: ['Next.js', 'TypeScript', 'Zustand', 'WebSockets', 'NestJS', 'PostgreSQL'],
  },
  {
    id: 'nft',
    art: 'nft',
    title: 'NFT Marketplace',
    role: 'Frontend developer · Knackroot Technolabs',
    summary: '~120K NFT owners, 47 collections and 693,563+ NFTs.',
    points: [
      'Collection creation and minting',
      'Single and bulk listings, cart-based buying, offers',
      'Wallet actions for on-chain interactions',
    ],
    tech: ['Next.js', 'React', 'Styled-components', 'Web3', 'Express', 'MySQL'],
  },
  {
    id: 'jewel',
    art: 'gem',
    title: 'Axis Jeweltech',
    role: 'Frontend developer · NENS Informatics (freelance)',
    summary: 'A jewellery store frontend owned end to end.',
    points: [
      'Product listings, cart, checkout and order tracking',
      'Admin dashboards on a reusable component system',
      'OTP authentication and REST API integration',
    ],
    tech: ['Next.js', 'Tailwind CSS', 'Shadcn UI', 'Clean Architecture'],
    url: 'https://axisjeweltech.com',
  },
];

export const sites: Site[] = [
  { id: 'asiaspa', name: 'Asia Spa Resort', url: 'https://asiasparesort.com', domain: 'asiasparesort.com', tag: 'Hospitality' },
  { id: 'lvwoods', name: 'LV Woods', url: 'https://lvwoods.in', domain: 'lvwoods.in', tag: 'Furniture & interiors' },
  { id: 'pluscapital', name: 'PlusCapital', url: 'https://pcglobal.com', domain: 'pcglobal.com', tag: 'Wealth planning' },
  { id: 'nens', name: 'NENS Informatics', url: 'https://nensinformatics.com', domain: 'nensinformatics.com', tag: 'Software studio' },
  { id: 'pluscash', name: 'PlusCash', url: 'https://pluscash.club', domain: 'pluscash.club', tag: 'Fintech' },
  { id: 'goosh', name: 'GOOSH', url: 'https://goosh.pluscash.club/', domain: 'goosh.pluscash.club', tag: 'Teen financial literacy' },
  { id: 'finark', name: 'Finark', url: 'https://finark.com', domain: 'finark.com', tag: 'Fintech for advisors' },
  { id: 'axis', name: 'Axis Jeweltech', url: 'https://axisjeweltech.com', domain: 'axisjeweltech.com', tag: 'Jewellery commerce' },
];
