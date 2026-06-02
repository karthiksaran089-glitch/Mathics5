'use client';
import React, { useState } from 'react';
import AuthHeroPanel from './AuthHeroPanel';
import AuthForm from './AuthForm';
import GuestModal from './GuestModal';

export default function AuthPageClient() {
  const [showGuestModal, setShowGuestModal] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left hero panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%]">
        <AuthHeroPanel />
      </div>

      {/* Right auth form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <AuthForm onGuestClick={() => setShowGuestModal(true)} />
      </div>

      <GuestModal open={showGuestModal} onClose={() => setShowGuestModal(false)} />
    </div>
  );
}