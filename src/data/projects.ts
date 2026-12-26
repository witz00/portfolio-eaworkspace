import { dentalcare } from './cases/dentalcare';
import { triptap } from './cases/triptap';

export const projects = [
  {
    id: 'dentacare',
    name: 'DentaCare',
    image: '/images/dental-care.webp',
    href: '/dentalcare',
    content: dentalcare,
  },
  {
    id: 'triptap',
    name: 'TripTap',
    image: '/images/trip-tap.webp',
    href: '/triptap',
    content: triptap,
  },
];

export type Project = (typeof projects)[number];
