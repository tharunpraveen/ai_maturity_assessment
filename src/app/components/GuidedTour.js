'use client';
import React, { useState, useEffect } from 'react';
import { Joyride, STATUS } from 'react-joyride';
import { useAuth } from '../AuthContext';
import { usePathname } from 'next/navigation';

export default function GuidedTour() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [run, setRun] = useState(false);
  
  // We only run the tour on the home page or dashboard for regular users
  const isEligiblePage = pathname === '/' || pathname === '/dashboard';
  
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('hasSeenTour');
    const isNewUser = localStorage.getItem('isNewUser');
    // Only show tour to non-admin users who are newly created, haven't seen it, on an eligible page
    if (user && !hasSeenTour && isNewUser === 'true' && user.role !== 'admin' && user.email !== 'admin@sdlc.com' && isEligiblePage) {
      // Small delay to ensure Navbar is rendered
      const timer = setTimeout(() => setRun(true), 800);
      return () => clearTimeout(timer);
    }
  }, [user, pathname, isEligiblePage]);

  const steps = [
    {
      target: '#tour-dashboard',
      content: 'Here you can view your dashboard with previous assessment scores and insights.',
      disableBeacon: true,
    },
    {
      target: '#tour-start-assessment',
      content: 'Ready to start? Click here to begin a new AI Maturity Assessment!',
    },
    {
      target: '.navbar-user-trigger',
      content: 'Click your profile icon here to access Profile Settings or log out.',
    }
  ];

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    const finishedStatuses = [STATUS.FINISHED, STATUS.SKIPPED];
    
    if (finishedStatuses.includes(status)) {
      setRun(false);
      localStorage.setItem('hasSeenTour', 'true');
      localStorage.removeItem('isNewUser');
    }
  };

  if (!run) return null;

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous={true}
      showProgress={true}
      showSkipButton={true}
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#2ea043',
          zIndex: 10000,
        },
      }}
    />
  );
}
