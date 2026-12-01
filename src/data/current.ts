// Work in progress, shown on the Web tab. Descriptions come from what the app and the video show.
export interface CurrentProject {
  id: string;
  kind: string;
  title: string;
  summary: string;
  points: string[];
  /** A screen recording and the picture shown before it plays. */
  video: string;
  poster: string;
}

export const currentIntro =
  'ShaktiMind is a sports training project I’m working on as a freelancer: a web app for athletes and a website to go with it.';

export const currentProjects: CurrentProject[] = [
  {
    id: 'app',
    kind: 'Web app',
    title: 'Sports vision training',
    summary: 'Interactive exercises that train the eyes athletes rely on, from tracking a ball in flight to spotting movement at the edge of vision. The video tours the dashboard, five of the exercises and progress tracking.',
    points: [
      '12 training categories, from tracking and depth to reaction and fixation',
      'Each session is scored, saved and charted over time',
      'Coaches choose exercises, set difficulty and review results',
    ],
    video: '/videos/shaktimind-app.mp4',
    poster: '/work/shaktimind-app.jpg',
  },
  {
    id: 'website',
    kind: 'Website · in development',
    title: 'ShaktiMind website',
    summary: 'The new website for ShaktiMind’s sports mind training. I’m still building it, so here is a screen recording of the work so far.',
    points: [
      'Animated home page and mind training programmes',
      'Athlete stories and testimonials',
      'Blog, about, services and contact pages',
    ],
    video: '/videos/shaktimind-website.mp4',
    poster: '/work/shaktimind-website.jpg',
  },
];
