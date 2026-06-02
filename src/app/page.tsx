import React from 'react';
import type { Metadata } from 'next';
import AppLayout from '@/components/AppLayout';
import HomeDashboardContent from './components/HomeDashboardContent';
import WebsiteJsonLd from '@/components/seo/WebsiteJsonLd';
import { PAGE_SEO } from '@/lib/seo/gateSeoConfig';

export const metadata: Metadata = PAGE_SEO.home;

export default function HomePage() {
  return (
    <AppLayout>
      <WebsiteJsonLd />
      <HomeDashboardContent />
    </AppLayout>
  );
}