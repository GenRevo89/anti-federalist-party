import { Metadata } from 'next';
import GovernmentMapClient from './GovernmentMapClient';

export const metadata: Metadata = {
  title: 'US Government Expansion Matrix (1789-2026) | Temporal Bureaucracy Index',
  description: 'Explore the interactive, time-traveling database mapping the size, budget, personnel, and audit record of 470+ US government agencies and sub-departments from 1789 to 2026. Track visual data of the growth of the state.',
  keywords: [
    'US government mapping',
    'federal bureaucracy timeline',
    'government spending tracker',
    'civilian workforce size',
    'GAO audit failures',
    'US government layout',
    'department of defense audit',
    'budget burn rate',
    'historical government expansion matrix',
    'independent regulatory agencies list',
    'administrative state expansion'
  ],
  alternates: {
    canonical: '/transparency/government',
  },
  openGraph: {
    title: 'The US Government Expansion Matrix (1789-2026) | Temporal Bureaucracy Index',
    description: 'Travel through the timeline of the US federal government. Exposing the multiplication of 470+ active and historical agencies, rising budgets, personnel counts, and GAO audit results.',
    url: 'https://anti-federalists.com/transparency/government',
    type: 'website',
    images: [
      {
        url: '/images/seo/government_matrix_og.png',
        width: 1200,
        height: 630,
        alt: 'The Government Expansion Matrix - Temporal Bureaucracy Index'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'US Government Expansion Matrix (1789-2026)',
    description: 'Interactive timeline mapping the growth of 470+ federal agencies, civilian personnel counts, budgets, and public audit outcomes from 1789 to 2026.',
    images: ['/images/seo/government_matrix_og.png']
  }
};

export default function GovernmentMapPage() {
  return <GovernmentMapClient />;
}
