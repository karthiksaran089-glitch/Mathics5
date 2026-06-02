import React from 'react';
import type { Metadata } from 'next';
import { PAGE_SEO } from '@/lib/seo/gateSeoConfig';
import AppLayout from '@/components/AppLayout';
import PracticeModeClient from './components/PracticeModeClient';

export const metadata: Metadata = PAGE_SEO.practice;

export default function PracticePage() {
  return (
    <AppLayout>
      <PracticeModeClient />
    </AppLayout>
  );
}
