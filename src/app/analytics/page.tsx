import React from 'react';
import type { Metadata } from 'next';
import { PAGE_SEO } from '@/lib/seo/gateSeoConfig';
import AppLayout from '@/components/AppLayout';
import AnalyticsScreen from './components/AnalyticsScreen';

export const metadata: Metadata = PAGE_SEO.analytics;

export default function AnalyticsPage() {
  return (
    <AppLayout>
      <AnalyticsScreen />
    </AppLayout>
  );
}
