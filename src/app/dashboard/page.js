'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useAuth } from '../AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';

function getLevelName(score) {
  if (score >= 4.5) return 'L5 · Agentic';
  if (score >= 3.5) return 'L4 · Autonomous';
  if (score >= 2.5) return 'L3 · Supervised';
  if (score >= 1.5) return 'L2 · Delegated';
  if (score >= 0.5) return 'L1 · Assisted';
  return 'L0 · Traditional';
}

function getLevelNumber(score) {
  if (score >= 4.5) return 5;
  if (score >= 3.5) return 4;
  if (score >= 2.5) return 3;
  if (score >= 1.5) return 2;
  if (score >= 0.5) return 1;
  return 0;
}

function DashboardContent() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [assessments, setAssessments] = useState([]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'profile'
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');

  // Profile Form States
  const [profileName, setProfileName] = useState('');
  const [profileProjectName, setProfileProjectName] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  useEffect(() => {
    if (tab === 'profile') {
      setActiveTab('profile');
    } else {
      setActiveTab('dashboard');
    }
  }, [tab]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    else if (user) {
      if (user.role === 'admin' || user.email === 'admin@sdlc.com') {
        router.push('/admin');
      } else {
        fetchDashboardData();
        setProfileName(user.name || '');
        setProfileProjectName(user.projectName || '');
      }
    }
  }, [user, authLoading, router]);

  const fetchDashboardData = async () => {
    try {
      if (!hasLoaded) setLoading(true);
      const res = await fetch('/api/assessments');
      if (res.ok) {
        const data = await res.json();
        setAssessments(data.assessments || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);
    setProfileError(null);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profileName, projectName: profileProjectName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save profile');
      setProfileSuccess(true);
      await refreshUser();
      setTimeout(() => {
        setProfileSuccess(false);
        setActiveTab('dashboard');
        window.history.pushState(null, '', '/dashboard');
      }, 1200);
    } catch (err) {
      setProfileError(err.message || 'Error updating profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    setPasswordSaving(true);
    setPasswordSuccess(false);
    setPasswordError(null);
    try {
      const res = await fetch('/api/users/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update password');
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setPasswordSuccess(false);
        setActiveTab('dashboard');
        window.history.pushState(null, '', '/dashboard');
      }, 1200);
    } catch (err) {
      setPasswordError(err.message || 'Error updating password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const scoreBadgeClass = (score) => {
    if (!score && score !== 0) return 'tuf-badge tuf-badge-gray';
    if (score >= 70) return 'tuf-badge tuf-badge-green';
    if (score >= 40) return 'tuf-badge tuf-badge-yellow';
    return 'tuf-badge tuf-badge-red';
  };

  if (authLoading || loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-border mb-3" role="status"><span className="visually-hidden">Loading...</span></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading dashboard…</p>
        </div>
      </div>
    );
  }

  // Sort assessments chronologically (oldest to newest) to determine baseline and progress
  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(a.createdAt || a.created_at) - new Date(b.createdAt || b.created_at)
  );

  const currentScore = sortedAssessments.length > 0
    ? sortedAssessments[sortedAssessments.length - 1].overallScore
    : 0;

  const baselineScore = sortedAssessments.length > 0
    ? sortedAssessments[0].overallScore
    : 0;

  const growthDelta = sortedAssessments.length > 1
    ? currentScore - baselineScore
    : 0;

  const growthDeltaLevels = growthDelta / 20;

  return (
    <div className="fade-in" style={{ paddingTop: '8px' }}>

      {/* ─── Header ─── */}
      <div className="dashboard-header-premium d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4 mb-5">
        <div>
          <h1 className="dashboard-greeting">
            {getGreeting()}, {user?.name || user?.email?.split('@')[0]}
          </h1>
          <p className="dashboard-subtitle">
            SDLC AI Maturity Assessment Dashboard
          </p>
        </div>
        <div>
          <Link href="/assessment" className="btn-premium" style={{ padding: '10px 22px' }}>
            ＋ New Assessment
          </Link>
        </div>
      </div>



      {activeTab === 'dashboard' ? (
        <>
          {/* ─── Stats Row ─── */}
          <div className="row g-4 mb-5">
            {/* Current Maturity Card */}
            <div className="col-md-6 col-12">
              <div className="metric-card-premium">
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">Current Maturity</div>
                    <div className="metric-number">
                      L{getLevelNumber(currentScore / 20)}.0
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginLeft: '6px' }}>
                        · {getLevelName(currentScore / 20).split(' · ')[1]}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                    <path d="M9 14v-2M12 14V10M15 14V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            {/* Maturity Progress Card */}
            <div className="col-md-6 col-12">
              <div className="metric-card-premium">
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">Maturity Progress</div>
                    <div className="metric-number">
                      {growthDelta > 0 ? `+${growthDelta}` : growthDelta}%
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 7L13.5 15.5L8.5 10.5L2 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 7H22V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Assessment History ─── */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Assessment Reports</h2>
              {assessments.length > 0 && (
                <Link href="/assessment" className="btn-premium-outline" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
                  + New
                </Link>
              )}
            </div>

            {assessments.length === 0 ? (
              <div className="onboarding-premium-card fade-in">
                {/* Left side: Illustration */}
                <div className="onboarding-illustration-container">
                  <img src="/onboarding_illustration.png" alt="Onboarding Illustration" />
                </div>

                {/* Right side: Onboarding Content */}
                <div className="onboarding-content-container">
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '6px' }}>
                    Get Started: Run Your First Audit
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px', lineHeight: '1.4' }}>
                    Learn how to analyze and optimize software development workflows with AI guidance.
                  </p>

                  <div className="w-100 mb-4">
                    {/* Step 1 */}
                    <div className="onboarding-step-row">
                      <div className="onboarding-step-badge">1.</div>
                      <div className="onboarding-step-text">
                        <span className="onboarding-step-title">Evaluate SDLC stages</span>
                        <span className="onboarding-step-desc">
                          Assess current processes: Planning, Coding, Testing, Deployment
                        </span>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="onboarding-step-row">
                      <div className="onboarding-step-badge">2.</div>
                      <div className="onboarding-step-text">
                        <span className="onboarding-step-title">Get L0-L5 rating</span>
                        <span className="onboarding-step-desc">
                          Determine AI maturity level for each SDLC stage
                        </span>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="onboarding-step-row">
                      <div className="onboarding-step-badge">3.</div>
                      <div className="onboarding-step-text">
                        <span className="onboarding-step-title">Get AI Review</span>
                        <span className="onboarding-step-desc">
                          Receive personalized AI recommendations
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link href="/assessment" className="btn-premium py-2 px-4" style={{ fontSize: '0.92rem' }}>
                    Run First Audit &nbsp;→
                  </Link>
                </div>
              </div>
            ) : (
              <div className="table-responsive" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <table className="table" style={{ marginBottom: 0 }}>
                  <thead>
                    <tr>
                      <th>Audit Date</th>
                      <th className="text-center">Maturity Level</th>
                      <th className="text-end">Report Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assessments.map((a) => (
                      <tr key={a.id} className="align-middle">
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600, padding: '16px 12px' }}>
                          <div>
                            <span>
                              {new Date(a.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'short', day: 'numeric'
                              })}
                            </span>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: '8px', fontWeight: 400 }}>
                              {new Date(a.createdAt).toLocaleTimeString(undefined, {
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </td>
                        <td className="text-center" style={{ padding: '16px 12px' }}>
                          <span className={scoreBadgeClass(a.overallScore)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '12px' }}>
                            <span style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: a.overallScore >= 70 ? 'var(--green-primary)' : a.overallScore >= 40 ? '#d29922' : '#da3633'
                            }}></span>
                             {a.overallScore != null ? `L${getLevelNumber(a.overallScore / 20)}.0` : 'N/A'}
                          </span>
                        </td>
                        <td className="text-end" style={{ padding: '16px 12px' }}>
                          <Link href={`/report/${a.id}`} className="btn-premium-outline" style={{ padding: '6px 14px', fontSize: '0.8rem', gap: '4px' }}>
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View Report
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* ─── Profile Settings Form ─── */
        <div className="row g-4">
          {/* Profile Card */}
          <div className="col-lg-4 col-12">
            <div className="glass-panel text-center" style={{ padding: '32px 24px' }}>
              <div className="d-flex justify-content-center mb-3">
                <div className="avatar-circle" style={{ width: '72px', height: '72px', fontSize: '1.8rem' }}>
                  {(user?.name || user?.email)?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-primary)' }}>
                {user?.name || user?.email?.split('@')[0]}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 16px' }}>
                {user?.email}
              </p>
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill" style={{ background: 'var(--green-glow)', color: 'var(--green-bright)', fontSize: '0.78rem', fontWeight: 600 }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--green-primary)' }}></span>
                Member Level: L0
              </div>
            </div>
          </div>

          {/* Settings Form */}
          <div className="col-lg-8 col-12">
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-primary)' }}>User Profile Settings</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 24px' }}>
                Update your personal information and profile settings below.
              </p>
              
              {profileSuccess && (
                <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
                  <span>✓</span> Profile updated successfully!
                </div>
              )}

              {profileError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
                  <span>⚠️</span> {profileError}
                </div>
              )}

              <form onSubmit={handleProfileSave}>
                <div className="row g-3">
                  <div className="col-md-6 col-12">
                    <div className="mb-3">
                      <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        value={user?.email || ''}
                        disabled
                        style={{ opacity: 0.6 }}
                      />
                    </div>
                  </div>
                  <div className="col-md-6 col-12">
                    <div className="mb-3">
                      <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profileName}
                        onChange={e => setProfileName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="mb-4">
                      <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Default Project Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={profileProjectName}
                        onChange={e => setProfileProjectName(e.target.value)}
                        placeholder="e.g. Billing Service"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-end">
                  <button
                    type="submit"
                    className="btn-premium justify-content-center"
                    disabled={profileSaving}
                    style={{ minWidth: '150px' }}
                  >
                    {profileSaving ? 'Saving Changes...' : 'Save Profile'}
                  </button>
                </div>
              </form>

              {/* Change Password Form */}
              <div style={{ marginTop: '48px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-primary)' }}>Change Password</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 24px' }}>
                  Update your account password below.
                </p>

                {passwordSuccess && (
                  <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
                    <span>✓</span> Password updated successfully!
                  </div>
                )}

                {passwordError && (
                  <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
                    <span>⚠️</span> {passwordError}
                  </div>
                )}

                <form onSubmit={handlePasswordSave}>
                  <div className="row g-3">
                    <div className="col-12">
                      <div className="mb-3">
                        <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Current Password</label>
                        <input
                          type="password"
                          className="form-control"
                          value={currentPassword}
                          onChange={e => setCurrentPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6 col-12">
                      <div className="mb-3">
                        <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>New Password</label>
                        <input
                          type="password"
                          className="form-control"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                    </div>
                    <div className="col-md-6 col-12">
                      <div className="mb-4">
                        <label className="form-label" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Confirm New Password</label>
                        <input
                          type="password"
                          className="form-control"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn-premium justify-content-center"
                      disabled={passwordSaving}
                      style={{ minWidth: '150px' }}
                    >
                      {passwordSaving ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-border mb-3" role="status"><span className="visually-hidden">Loading...</span></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading dashboard…</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
