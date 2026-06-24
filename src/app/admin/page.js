'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useAuth } from '../AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';

function AdminDashboardContent() {
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') === 'questions' ? 'questions' : 'stats';
  const [questions, setQuestions] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [settings, setSettings] = useState({
    activeAIProvider: 'expert',
    apiKeys: { openai: '', gemini: '', claude: '' },
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3'
  });
  
  // New Question Form state
  const [newQuestion, setNewQuestion] = useState({
    id: '',
    area: 'Requirements',
    subArea: '',
    practice: '',
    type: 'extent',
    questionText: ''
  });

  const [loading, setLoading] = useState(true);

  const [savingQuestion, setSavingQuestion] = useState(false);
  const [auditPage, setAuditPage] = useState(1);
  const AUDIT_PER_PAGE = 10;
  const [saveSuccess, setSaveSuccess] = useState(''); // inline success msg for question form
  const router = useRouter();

  // Search & Filter state for Questions tab
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAreaTab, setActiveAreaTab] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [submitMode, setSubmitMode] = useState('close'); // 'close' or 'continue'

  // Search & Filter state for Maturity Audits & Reports Log
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [logLevelFilter, setLogLevelFilter] = useState([]);
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);
  const [showLatestOnly, setShowLatestOnly] = useState(false);

  const handleLogSearchChange = (val) => {
    setLogSearchQuery(val);
    setAuditPage(1);
  };

  const handleLogLevelFilterChange = (valArr) => {
    setLogLevelFilter(valArr);
    setAuditPage(1);
  };



  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const areas = ['Requirements', 'Architecture', 'Development', 'Testing', 'Deployment'];
  const AREA_COLORS = { Requirements: '#2ea043', Architecture: '#1f6feb', Development: '#8957e5', Testing: '#d29922', Deployment: '#da3633' };
  const AREA_ICONS = {
    Requirements: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
    Architecture: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <line x1="6.5" y1="10" x2="6.5" y2="14" />
        <line x1="17.5" y1="10" x2="17.5" y2="14" />
        <line x1="10" y1="6.5" x2="14" y2="6.5" />
      </svg>
    ),
    Development: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 19c-4.5-2.5-4.5-11.5 0-14M16 19c4.5-2.5 4.5-11.5 0-14" />
      </svg>
    ),
    Testing: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    Deployment: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
      </svg>
    )
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.email !== 'admin@sdlc.com' && user.role !== 'admin') {
        alert('Access denied: Admin accounts only.');
        router.push('/dashboard');
      } else {
        fetchAdminData();
      }
    }
  }, [user, authLoading, router]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      // Fetch questions
      const qRes = await fetch('/api/questions');
      const qData = await qRes.json();
      setQuestions(qData.questions || []);

      // Fetch assessments
      const aRes = await fetch('/api/assessments');
      const aData = await aRes.json();
      setAssessments(aData.assessments || []);

      // Fetch settings
      const sRes = await fetch('/api/settings');
      const sData = await sRes.json();
      setSettings(sData.settings || settings);

      // Fetch users list
      const uRes = await fetch('/api/users');
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsersList(uData.users || []);
      }

    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };



  const handleQuestionSave = async (e) => {
    e.preventDefault();
    setSavingQuestion(true);
    setSaveSuccess('');
    const isEditing = !!newQuestion.id;
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuestion)
      });

      if (res.ok) {
        // Reload questions list
        const qRes = await fetch('/api/questions');
        const qData = await qRes.json();
        setQuestions(qData.questions || []);

        if (isEditing || submitMode === 'close') {
          // Reset and close
          setNewQuestion({ id: '', area: 'Requirements', subArea: '', practice: '', type: 'extent', questionText: '' });
          setShowForm(false);
          alert(isEditing ? 'Question updated successfully!' : 'New question added!');
        } else {
          // Keep form open, clear only text inputs (keep selected Area)
          setNewQuestion(prev => ({ ...prev, subArea: '', practice: '', questionText: '' }));
          alert('New question added! The form has been cleared to let you add another.');
          setTimeout(() => {
            document.getElementById('subArea')?.focus();
          }, 50);
        }
      } else {
        throw new Error('Failed to save question');
      }
    } catch (err) {
      alert(err.message || 'Error saving question');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleQuestionDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this questionnaire item?')) return;
    try {
      const res = await fetch(`/api/questions/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setQuestions(prev => prev.filter(q => q.id !== parseInt(id)));
        alert('Question deleted.');
      } else {
        throw new Error('Failed to delete question');
      }
    } catch (err) {
      alert(err.message || 'Error deleting question');
    }
  };

  const handleQuestionEdit = (q) => {
    setNewQuestion({
      id: q.id,
      area: q.area,
      subArea: q.subArea,
      practice: q.practice || '',
      type: q.type || 'extent',
      questionText: q.questionText
    });
    setShowForm(true);
    // Scroll to form
    setTimeout(() => {
      document.getElementById('questionForm')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };


  if (authLoading || loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Admin Dashboard...</span>
        </div>
      </div>
    );
  }


  // Calculate statistics metrics
  const averageMaturityScore = assessments.length > 0 ? (assessments.reduce((sum, a) => sum + a.overallScore, 0) / assessments.length).toFixed(0) : 'N/A';
  const averageAuditsPerUser = usersList.length > 0 ? (assessments.length / usersList.length).toFixed(1) : '0';

  // ─── Unit-Level Calculations ───
  const latestAssessmentsMap = {};
  const baselineAssessmentsMap = {};

  // Sort assessments chronologically (oldest first) so baseline is captured first
  const chronologicalAssessments = [...assessments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  chronologicalAssessments.forEach(asm => {
    // Group by username (email prefix) rather than project name for testing
    const email = asm.userEmail || 'default@aiassess.com';
    const uName = email.split('@')[0].trim();
    if (!baselineAssessmentsMap[uName]) {
      baselineAssessmentsMap[uName] = asm;
    }
    latestAssessmentsMap[uName] = asm; // last one wins as the latest
  });

  const latestAssessments = Object.values(latestAssessmentsMap);
  const totalUniqueProjects = latestAssessments.length;

  // 1. Unit AI Maturity Index (Weighted)
  const unitMaturityScore = totalUniqueProjects > 0
    ? Math.round(latestAssessments.reduce((sum, a) => sum + (a.overallScore || 0), 0) / totalUniqueProjects)
    : 0;

  const getMaturityLevelTextShort = (score) => {
    const avg = (score / 100) * 5;
    if (avg >= 4.5) return 'Agentic';
    if (avg >= 3.5) return 'Autonomous';
    if (avg >= 2.5) return 'Supervised';
    if (avg >= 1.5) return 'Delegated';
    if (avg >= 0.5) return 'Assisted';
    return 'Traditional';
  };

  const unitMaturityLevel = getMaturityLevelTextShort(unitMaturityScore);

  // 2. Average Domain Scores (0 to 5 scale)
  const domainTotals = { Requirements: 0, Architecture: 0, Development: 0, Testing: 0, Deployment: 0 };
  latestAssessments.forEach(asm => {
    const s = asm.scores || {};
    Object.keys(domainTotals).forEach(domain => {
      domainTotals[domain] += s[domain] != null ? parseFloat(s[domain]) : 0;
    });
  });

  const domainAverages = {};
  Object.keys(domainTotals).forEach(domain => {
    domainAverages[domain] = totalUniqueProjects > 0
      ? (domainTotals[domain] / totalUniqueProjects)
      : 0;
  });

  // 3. Portfolio AI Tool Coverage (%)
  let totalCoverageSum = 0;
  latestAssessments.forEach(asm => {
    const ans = asm.answers || {};
    const answeredQ = Object.values(ans);
    if (answeredQ.length > 0) {
      const covered = answeredQ.filter(a => {
        if (!a) return false;
        if (Array.isArray(a.toolsUsed)) {
          return a.toolsUsed.filter(t => t && t.trim()).length > 0;
        }
        if (typeof a.toolsUsed === 'string') {
          return a.toolsUsed.trim().length > 0;
        }
        return false;
      }).length;
      totalCoverageSum += (covered / answeredQ.length) * 100;
    }
  });

  const unitToolCoverage = totalUniqueProjects > 0
    ? Math.round(totalCoverageSum / totalUniqueProjects)
    : 0;

  // 4. Standardised Tool Adoption (Tool Diversity Counts)
  const toolCounts = {};
  latestAssessments.forEach(asm => {
    const uniqueTools = new Set();
    Object.values(asm.answers || {}).forEach(ans => {
      if (ans && ans.toolsUsed) {
        let toolsArray = [];
        if (Array.isArray(ans.toolsUsed)) {
          toolsArray = ans.toolsUsed;
        } else if (typeof ans.toolsUsed === 'string') {
          toolsArray = ans.toolsUsed.split(',').map(x => x.trim()).filter(Boolean);
        }
        toolsArray.forEach(t => {
          const clean = t.trim();
          if (clean && clean.toLowerCase() !== 'n/a' && clean.toLowerCase() !== 'none') {
            const capitalized = clean.replace(/\b\w/g, c => c.toUpperCase());
            uniqueTools.add(capitalized);
          }
        });
      }
    });
    uniqueTools.forEach(tool => {
      toolCounts[tool] = (toolCounts[tool] || 0) + 1;
    });
  });

  const sortedTools = Object.entries(toolCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([toolName, count]) => ({
      name: toolName,
      count,
      percent: totalUniqueProjects > 0 ? Math.round((count / totalUniqueProjects) * 100) : 0
    }));

  // 5. Unit Improvement Velocity
  let velocitySum = 0;
  let projectsWithVelocity = 0;
  Object.keys(latestAssessmentsMap).forEach(uName => {
    const latest = latestAssessmentsMap[uName];
    const baseline = baselineAssessmentsMap[uName];
    if (latest && baseline && latest.id !== baseline.id) {
      velocitySum += (latest.overallScore || 0) - (baseline.overallScore || 0);
      projectsWithVelocity++;
    }
  });

  const unitVelocity = projectsWithVelocity > 0
    ? (velocitySum / projectsWithVelocity).toFixed(1)
    : null;

  // 6. Compliance & Governance Gate Rate (%)
  let compliantProjects = 0;
  latestAssessments.forEach(asm => {
    const ans = asm.answers || {};
    const q9Ans = ans['9'] || ans[9];
    const q14Ans = ans['14'] || ans[14];
    
    const q9Level = q9Ans ? parseInt(q9Ans.level) : 0;
    const q14Level = q14Ans ? parseInt(q14Ans.level) : 0;
    
    if ((!isNaN(q9Level) && q9Level >= 3) && (!isNaN(q14Level) && q14Level >= 3)) {
      compliantProjects++;
    }
  });

  const complianceRate = totalUniqueProjects > 0
    ? Math.round((compliantProjects / totalUniqueProjects) * 100)
    : 0;

  const scoreBadgeClass = (score) => {
    if (!score && score !== 0) return 'tuf-badge tuf-badge-gray';
    if (score >= 70) return 'tuf-badge tuf-badge-green';
    if (score >= 40) return 'tuf-badge tuf-badge-yellow';
    return 'tuf-badge tuf-badge-red';
  };

  return (
    <div className="fade-in" style={{ paddingTop: '8px' }}>
      {/* Tab controls have been moved to the top navbar. Content below is determined by the URL tab parameter. */}

      {/* TAB CONTENT: STATS & REPORTS */}
      {activeTab === 'stats' && (
        <div>
          {/* Unit Portfolio Governance Header */}
          <div className="d-flex align-items-center justify-content-between mb-4 mt-2 flex-wrap gap-2">
            <h2 className="h4 mb-0" style={{ fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Unit Portfolio Governance
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Averages based on latest audit of each project ({totalUniqueProjects} active projects)
            </span>
          </div>

          {/* Unit Portfolio Governance Cards */}
          <div className="row g-4 mb-4">
            {/* Card 1: Unit AI Maturity Index */}
            <div className="col-lg-3 col-sm-6 col-12">
              <div className="metric-card-premium" style={{ borderLeft: '4px solid var(--green-primary)' }}>
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">Unit AI Maturity Index</div>
                    <div className="metric-number" style={{ fontSize: '1.75rem', marginTop: '4px' }}>
                      L{Math.round(unitMaturityScore / 20)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {unitMaturityLevel} ({unitMaturityScore}%)
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle" style={{ background: 'var(--green-glow)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green-bright)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Card 2: Portfolio AI Tool Coverage */}
            <div className="col-lg-3 col-sm-6 col-12">
              <div className="metric-card-premium" style={{ borderLeft: '4px solid #1f6feb' }}>
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">Portfolio Tool Coverage</div>
                    <div className="metric-number" style={{ fontSize: '1.75rem', marginTop: '4px' }}>
                      {unitToolCoverage}%
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Tasks assisted by AI tools
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle" style={{ background: 'rgba(31,111,235,0.15)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1f6feb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Card 3: AI Security Adoption */}
            <div className="col-lg-3 col-sm-6 col-12">
              <div className="metric-card-premium" style={{ borderLeft: '4px solid #8957e5' }}>
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">AI Security Adoption</div>
                    <div className="metric-number" style={{ fontSize: '1.75rem', marginTop: '4px' }}>
                      {complianceRate}%
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Projects at L3+ in AI Security
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle" style={{ background: 'rgba(137,87,229,0.15)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8957e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Card 4: Unit Improvement Velocity */}
            <div className="col-lg-3 col-sm-6 col-12">
              <div className="metric-card-premium" style={{ borderLeft: '4px solid #d29922' }}>
                <div className="d-flex flex-column justify-content-between h-100">
                  <div>
                    <div className="metric-title">Improvement Velocity</div>
                    <div className="metric-number" style={{ fontSize: '1.75rem', marginTop: '4px' }}>
                      {unitVelocity !== null ? `+${unitVelocity}%` : 'N/A'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Avg growth since baseline
                    </div>
                  </div>
                </div>
                <div className="metric-icon-circle" style={{ background: 'rgba(210,153,34,0.15)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d29922" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Panels Row */}
          <div className="row g-4 mb-5">
            {/* Domain Maturity Panel */}
            <div className="col-lg-6 col-12">
              <div className="glass-panel p-4 h-100">
                <h3 className="h5 mb-4" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>SDLC Domain Maturity</h3>
                <div className="d-flex flex-column gap-4">
                  {Object.keys(domainAverages).map(domain => {
                    const avg = domainAverages[domain];
                    const percent = Math.round((avg / 5) * 100);
                    const domainColor = AREA_COLORS[domain] || 'var(--green-primary)';
                    return (
                      <div key={domain}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                            {AREA_ICONS[domain]} {domain}
                          </span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: domainColor }}>
                            L{Math.round(avg)} · {getMaturityLevelTextShort(percent)}
                          </span>
                        </div>
                        <div className="progress" style={{ height: '8px', background: 'var(--border-subtle)' }}>
                          <div className="progress-bar" style={{ width: `${percent}%`, background: domainColor }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tool Adoption Panel */}
            <div className="col-lg-6 col-12">
              <div className="glass-panel p-4 h-100">
                <h3 className="h5 mb-4" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Standardised Tool Adoption</h3>
                {sortedTools.length === 0 ? (
                  <div className="text-center py-5 text-muted" style={{ fontSize: '0.9rem' }}>
                    No AI tools logged in latest assessments.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3" style={{ maxHeight: '315px', overflowY: 'auto', paddingRight: '8px' }}>
                    {sortedTools.map(tool => (
                      <div key={tool.name}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {tool.name}
                          </span>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                            {tool.count} {tool.count === 1 ? 'project' : 'projects'} ({tool.percent}%)
                          </span>
                        </div>
                        <div className="progress" style={{ height: '6px', background: 'var(--border-subtle)' }}>
                          <div className="progress-bar" style={{ width: `${tool.percent}%`, background: 'var(--green-primary)' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Maturity Audits & Reports Log — paginated, 10 per page */}
          {(() => {
            let baseAudits = assessments;
            
            if (showLatestOnly) {
              const latestByUser = new Map();
              assessments.forEach(asm => {
                const existing = latestByUser.get(asm.userId);
                if (!existing || new Date(asm.createdAt) > new Date(existing.createdAt)) {
                  latestByUser.set(asm.userId, asm);
                }
              });
              // Sort by date descending after filtering to keep latest audits at top
              baseAudits = Array.from(latestByUser.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }

            const filteredAudits = baseAudits.filter(asm => {
              const u = usersList.find(usr => usr.id === asm.userId);
              const displayName = (u && u.name ? `${u.name} (${u.email})` : asm.userEmail || asm.userId || '').toLowerCase();
              const pName = (asm.projectName || '').toLowerCase();
              const uName = (asm.userEmail ? asm.userEmail.split('@')[0] : '').toLowerCase();
              
              // 1. Search: matches user name, email, email prefix, or project name
              const matchesSearch = displayName.includes(logSearchQuery.toLowerCase()) || 
                                    pName.includes(logSearchQuery.toLowerCase()) ||
                                    uName.includes(logSearchQuery.toLowerCase());
              
              // 2. Level Filter: matches maturity level L0 - L5
              let matchesLevel = true;
              if (logLevelFilter.length > 0) {
                const lvl = Math.round((asm.overallScore / 100) * 5);
                matchesLevel = logLevelFilter.includes(lvl.toString());
              }
              
              return matchesSearch && matchesLevel;
            });

            const totalAuditPages = Math.ceil(filteredAudits.length / AUDIT_PER_PAGE);
            const pagedAudits = filteredAudits.slice(
              (auditPage - 1) * AUDIT_PER_PAGE,
              auditPage * AUDIT_PER_PAGE
            );

            return (
              <div className="glass-panel p-4 mt-4">
                {/* Header */}
                <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
                  <h3 className="h5 mb-0" style={{ color: 'var(--text-primary)' }}>Maturity Audits &amp; Reports Log</h3>
                  {filteredAudits.length > 0 ? (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      Showing {filteredAudits.length} of {assessments.length} audits &nbsp;·&nbsp; Page {auditPage} of {totalAuditPages}
                    </span>
                  ) : assessments.length > 0 ? (
                    <span style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 600 }}>
                      No matching audits found
                    </span>
                  ) : null}
                </div>

                {assessments.length === 0 ? (
                  <div className="text-center py-5" style={{ color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📋</div>
                    No audits logged yet.
                  </div>
                ) : (
                  <>
                    {/* Log Filters Toolbar */}
                    <div className="d-flex flex-wrap gap-2 mb-4 align-items-center">
                      <div className="flex-grow-1" style={{ minWidth: '240px', maxWidth: '380px' }}>
                        <input
                          type="text"
                          className="form-control form-control-premium w-100"
                          style={{ fontSize: '0.82rem', padding: '8px 12px' }}
                          placeholder="Search by name, email or project..."
                          value={logSearchQuery}
                          onChange={(e) => handleLogSearchChange(e.target.value)}
                        />
                      </div>
                      <div className="position-relative">
                        <button
                          type="button"
                          className="btn form-control-premium d-flex align-items-center justify-content-between"
                          onClick={() => setIsLevelDropdownOpen(!isLevelDropdownOpen)}
                          style={{ fontSize: '0.82rem', padding: '8px 12px', height: '100%', minWidth: '160px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', textAlign: 'left' }}
                        >
                          <span>{logLevelFilter.length === 0 ? 'All Levels' : `${logLevelFilter.length} Level(s) Selected`}</span>
                          <span className="ms-2" style={{ fontSize: '0.6rem' }}>▼</span>
                        </button>
                        {isLevelDropdownOpen && (
                          <div className="dropdown-menu show p-2 shadow-sm" style={{ position: 'absolute', top: '100%', left: 0, marginTop: '4px', zIndex: 1000, minWidth: '200px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
                            {[0, 1, 2, 3, 4, 5].map(lvl => {
                              const labels = ['L0 (Traditional)', 'L1 (Assisted)', 'L2 (Delegated)', 'L3 (Supervised)', 'L4 (Autonomous)', 'L5 (Agentic)'];
                              const isChecked = logLevelFilter.includes(lvl.toString());
                              return (
                                <div key={lvl} className="form-check mb-2 d-flex align-items-center">
                                  <input 
                                    className="form-check-input mt-0 me-2" 
                                    type="checkbox" 
                                    id={`levelFilter-${lvl}`} 
                                    checked={isChecked}
                                    onChange={() => {
                                      const strLvl = lvl.toString();
                                      let newArr;
                                      if (isChecked) {
                                        newArr = logLevelFilter.filter(l => l !== strLvl);
                                      } else {
                                        newArr = [...logLevelFilter, strLvl];
                                      }
                                      handleLogLevelFilterChange(newArr);
                                    }}
                                    style={{ cursor: 'pointer' }}
                                  />
                                  <label className="form-check-label mb-0" htmlFor={`levelFilter-${lvl}`} style={{ fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                                    {labels[lvl]}
                                  </label>
                                </div>
                              );
                            })}
                            {logLevelFilter.length > 0 && (
                              <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                <button
                                  className="btn btn-sm w-100"
                                  onClick={() => { handleLogLevelFilterChange([]); setIsLevelDropdownOpen(false); }}
                                  style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                                >
                                  Clear Selection
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="form-check form-switch ms-2 d-flex align-items-center mb-0" style={{ minHeight: 'auto' }}>
                        <input 
                          className="form-check-input mt-0 me-2" 
                          type="checkbox" 
                          id="latestOnlySwitch" 
                          checked={showLatestOnly}
                          onChange={(e) => {
                            setShowLatestOnly(e.target.checked);
                            setAuditPage(1);
                          }}
                          style={{ cursor: 'pointer' }}
                        />
                        <label className="form-check-label mb-0" htmlFor="latestOnlySwitch" style={{ fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                          Latest by User
                        </label>
                      </div>
                      {(logSearchQuery || logLevelFilter.length > 0 || showLatestOnly) && (
                        <button
                          onClick={() => {
                            setLogSearchQuery('');
                            setLogLevelFilter([]);
                            setShowLatestOnly(false);
                            setAuditPage(1);
                          }}
                          className="btn btn-sm btn-outline-danger"
                          style={{ fontSize: '0.78rem', height: '36px', padding: '0 14px', borderRadius: 'var(--radius-md)' }}
                        >
                          ✕ Clear Log Filters
                        </button>
                      )}
                    </div>

                    {filteredAudits.length === 0 ? (
                      <div className="text-center py-5" style={{ color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
                        No audits match your search and filters.
                      </div>
                    ) : (
                      <>
                        <div className="table-responsive">
                          <table className="table table-hover align-middle mb-0" style={{ color: 'var(--text-primary)' }}>
                            <thead>
                              <tr style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1.5px solid var(--border-glass)', color: 'var(--text-muted)' }}>
                                <th scope="col" style={{ width: '50px', paddingBottom: '12px' }}>#</th>
                                <th scope="col" style={{ paddingBottom: '12px' }}>User</th>
                                <th scope="col" style={{ paddingBottom: '12px' }}>Audit Date</th>
                                <th scope="col" style={{ width: '110px', paddingBottom: '12px', textAlign: 'center' }}>Level</th>
                                <th scope="col" style={{ width: '80px', paddingBottom: '12px', textAlign: 'right' }}>Link</th>
                              </tr>
                            </thead>
                            <tbody>
                              {pagedAudits.map((a, idx) => {
                                const u = usersList.find(usr => usr.id === a.userId);
                                const displayName = u && u.name ? `${u.name} (${u.email})` : a.userEmail || a.userId;
                                return (
                                  <tr key={a.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                                    {/* Row number */}
                                    <td className="py-3" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                                      #{(auditPage - 1) * AUDIT_PER_PAGE + idx + 1}
                                    </td>
                                    <td className="py-3">
                                      <strong style={{ fontSize: '0.9rem' }}>{displayName}</strong>
                                    </td>
                                    <td className="py-3" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                      {new Date(a.createdAt).toLocaleString(undefined, {
                                        year: 'numeric', month: 'short', day: 'numeric',
                                        hour: '2-digit', minute: '2-digit'
                                      })}
                                    </td>
                                    <td className="py-3" style={{ textAlign: 'center' }}>
                                      <span className={scoreBadgeClass(a.overallScore)}>
                                        {a.overallScore != null ? `L${Math.round((a.overallScore / 100) * 5)}.0` : 'N/A'}
                                      </span>
                                    </td>
                                    <td className="py-3" style={{ textAlign: 'right' }}>
                                      <Link
                                        href={`/report/${a.id}`}
                                        style={{
                                          fontSize: '0.78rem', fontWeight: 600, color: 'var(--green-bright)',
                                          textDecoration: 'none', padding: '4px 10px',
                                          border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
                                          background: 'var(--bg-elevated)', display: 'inline-block',
                                          transition: 'all 0.15s'
                                        }}
                                      >
                                        View →
                                      </Link>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        {/* Pagination controls */}
                        {totalAuditPages > 1 && (
                          <div className="d-flex align-items-center justify-content-center gap-1 mt-4 pt-3" style={{ borderTop: '1px solid var(--border-glass)' }}>
                            {/* Prev */}
                            <button
                              onClick={() => setAuditPage(p => Math.max(1, p - 1))}
                              disabled={auditPage === 1}
                              style={{
                                padding: '6px 14px', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', fontWeight: 600,
                                border: '1px solid var(--border-subtle)',
                                background: auditPage === 1 ? 'transparent' : 'var(--bg-elevated)',
                                color: auditPage === 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                                cursor: auditPage === 1 ? 'not-allowed' : 'pointer',
                                opacity: auditPage === 1 ? 0.4 : 1, transition: 'all 0.15s'
                              }}
                            >
                              ← Prev
                            </button>

                            {/* Page number pills */}
                            {Array.from({ length: totalAuditPages }, (_, i) => i + 1).map(page => {
                              const show = page === 1 || page === totalAuditPages || Math.abs(page - auditPage) <= 1;
                              const showEllipsisBefore = page === auditPage - 2 && auditPage - 2 > 1;
                              const showEllipsisAfter  = page === auditPage + 2 && auditPage + 2 < totalAuditPages;
                              if (showEllipsisBefore || showEllipsisAfter) {
                                return <span key={page} style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0 2px' }}>…</span>;
                              }
                              if (!show) return null;
                              const isActive = page === auditPage;
                              return (
                                <button
                                  key={page}
                                  onClick={() => setAuditPage(page)}
                                  style={{
                                    width: '34px', height: '34px', borderRadius: 'var(--radius-md)',
                                    border: isActive ? '1.5px solid var(--green-primary)' : '1px solid var(--border-subtle)',
                                    background: isActive ? 'var(--green-glow)' : 'var(--bg-elevated)',
                                    color: isActive ? 'var(--green-bright)' : 'var(--text-secondary)',
                                    fontWeight: isActive ? 700 : 500, fontSize: '0.85rem',
                                    cursor: 'pointer', transition: 'all 0.15s'
                                  }}
                                >
                                  {page}
                                </button>
                              );
                            })}

                            {/* Next */}
                            <button
                              onClick={() => setAuditPage(p => Math.min(totalAuditPages, p + 1))}
                              disabled={auditPage === totalAuditPages}
                              style={{
                                padding: '6px 14px', borderRadius: 'var(--radius-md)', fontSize: '0.82rem', fontWeight: 600,
                                border: '1px solid var(--border-subtle)',
                                background: auditPage === totalAuditPages ? 'transparent' : 'var(--bg-elevated)',
                                color: auditPage === totalAuditPages ? 'var(--text-muted)' : 'var(--text-primary)',
                                cursor: auditPage === totalAuditPages ? 'not-allowed' : 'pointer',
                                opacity: auditPage === totalAuditPages ? 0.4 : 1, transition: 'all 0.15s'
                              }}
                            >
                              Next →
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB CONTENT: QUESTION MANAGER */}
      {activeTab === 'questions' && (() => {
        const totalQuestionsCount = questions.length;
        const isSearchActive = searchQuery.trim() !== '';

        const filteredQuestions = questions.filter(q => {
          if (searchQuery.trim() !== '') {
            const query = searchQuery.toLowerCase();
            const qText = (q.questionText || '').toLowerCase();
            const qSubArea = (q.subArea || '').toLowerCase();
            const qPractice = (q.practice || '').toLowerCase();
            const qIdStr = String(q.id);
            
            return qText.includes(query) || 
                   qSubArea.includes(query) || 
                   qPractice.includes(query) ||
                   qIdStr.includes(query);
          }
          return true;
        });

        const getTabCount = (area) => {
          if (area === 'all') return filteredQuestions.length;
          return filteredQuestions.filter(q => q.area === area).length;
        };

        const displayedQuestions = filteredQuestions.filter(q => {
          if (activeAreaTab === 'all') return true;
          return q.area === activeAreaTab;
        });

        return (
          <>

            {/* Custom Tabbed Area Navigation */}
            <div className="mb-4" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '4px' }}>
              <div 
                className="d-flex gap-2" 
                style={{ 
                  overflowX: 'auto', 
                  paddingBottom: '8px', 
                  scrollbarWidth: 'none', 
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch'
                }}
              >
                <style>{`
                  .d-flex::-webkit-scrollbar {
                    display: none;
                  }
                `}</style>

                {/* 'All' Tab */}
                <button
                  onClick={() => setActiveAreaTab('all')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '30px',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    border: '1px solid ' + (activeAreaTab === 'all' ? 'var(--green-primary)' : 'var(--border-subtle)'),
                    background: activeAreaTab === 'all' ? 'var(--green-primary)' : 'var(--bg-surface)',
                    color: activeAreaTab === 'all' ? '#ffffff' : 'var(--text-secondary)',
                    boxShadow: activeAreaTab === 'all' ? 'var(--shadow-green)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                  All Sections
                  <span style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    background: activeAreaTab === 'all' ? 'rgba(255,255,255,0.25)' : 'var(--bg-elevated)',
                    color: activeAreaTab === 'all' ? '#ffffff' : 'var(--text-muted)',
                    fontWeight: 700
                  }}>
                    {getTabCount('all')}
                  </span>
                </button>

                {/* Category Area Tabs */}
                {areas.map(area => {
                  const isActive = activeAreaTab === area;
                  const count = getTabCount(area);
                  return (
                    <button
                      key={area}
                      onClick={() => setActiveAreaTab(area)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '30px',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        border: '1px solid ' + (isActive ? 'var(--green-primary)' : 'var(--border-subtle)'),
                        background: isActive ? 'var(--green-primary)' : 'var(--bg-surface)',
                        color: isActive ? '#ffffff' : 'var(--text-secondary)',
                        boxShadow: isActive ? 'var(--shadow-green)' : 'none',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {AREA_ICONS[area]} {area}
                      <span style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: isActive ? 'rgba(255,255,255,0.25)' : 'var(--bg-elevated)',
                        color: isActive ? '#ffffff' : 'var(--text-muted)',
                        fontWeight: 700
                      }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toolbar */}
            <div className="glass-panel p-3 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="position-relative flex-grow-1" style={{ maxWidth: '450px' }}>
                <input
                  type="text"
                  className="form-control form-control-premium"
                  style={{ paddingLeft: '12px', fontSize: '0.88rem', borderRadius: 'var(--radius-md)' }}
                  placeholder="Search questions by ID, sub-area, focus, or text..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="d-flex align-items-center gap-2">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="btn btn-sm btn-outline-danger"
                    style={{ height: '36px', fontSize: '0.82rem', padding: '0 12px', borderRadius: 'var(--radius-md)' }}
                  >
                    ✕ Clear Search
                  </button>
                )}

                <button
                  onClick={() => {
                    const defaultArea = activeAreaTab === 'all' ? 'Requirements' : activeAreaTab;
                    setNewQuestion({ id: '', area: defaultArea, subArea: '', practice: '', type: 'extent', questionText: '' });
                    setShowForm(true);
                    setTimeout(() => {
                      document.getElementById('questionForm')?.scrollIntoView({ behavior: 'smooth' });
                      document.getElementById('subArea')?.focus();
                    }, 50);
                  }}
                  className="btn-premium"
                  style={{
                    height: '36px',
                    fontSize: '0.85rem',
                    padding: '0 16px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: 'var(--shadow-green)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>＋</span> Add Question
                </button>
              </div>
            </div>


            {/* List and Form Container */}
            {/* List and Form Container */}
            <div className="row g-4 justify-content-center">
              {showForm ? (
                /* Add/Edit Question Form replacing list area, styled to look premium and centered */
                <div className="col-12" id="questionForm">
                  <div className="glass-panel p-4 mx-auto" style={{ maxWidth: '650px' }}>

                    <div className="d-flex align-items-center justify-content-between mb-4">
                      {newQuestion.id ? (
                        <div style={{
                          background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.3)',
                          borderRadius: 'var(--radius-md)', padding: '10px 14px',
                          display: 'flex', alignItems: 'center', gap: '8px', flexGrow: 1
                        }}>
                          <span style={{ fontSize: '1rem' }}>✏️</span>
                          <div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#d29922' }}>EDITING QUESTION</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>#{newQuestion.id}</div>
                          </div>
                        </div>
                      ) : (
                        <h3 className="h5 mb-0" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Create New Question</h3>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setNewQuestion({ id: '', area: 'Requirements', subArea: '', practice: '', type: 'extent', questionText: '' });
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          fontSize: '1.2rem',
                          cursor: 'pointer',
                          lineHeight: 1,
                          padding: '4px 8px',
                          marginLeft: '8px'
                        }}
                        title="Close Form"
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleQuestionSave}>
                      <div className="mb-3">
                        <label htmlFor="area" className="form-label text-muted small fw-bold">SDLC Area</label>
                        <select
                          id="area"
                          className="form-control form-control-premium"
                          value={newQuestion.area}
                          onChange={(e) => setNewQuestion({ ...newQuestion, area: e.target.value })}
                        >
                          {areas.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="subArea" className="form-label text-muted small fw-bold">Process / Sub-Area Name</label>
                        <input
                          type="text"
                          id="subArea"
                          className="form-control form-control-premium py-2"
                          placeholder="e.g., Requirement Prioritization"
                          value={newQuestion.subArea}
                          onChange={(e) => setNewQuestion({ ...newQuestion, subArea: e.target.value })}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label htmlFor="practice" className="form-label text-muted small fw-bold">Capability Practice Focus</label>
                        <input
                          type="text"
                          id="practice"
                          className="form-control form-control-premium py-2"
                          placeholder="e.g., Roadmap planning"
                          value={newQuestion.practice}
                          onChange={(e) => setNewQuestion({ ...newQuestion, practice: e.target.value })}
                          required
                        />
                      </div>

                      <div className="mb-4">
                        <label htmlFor="questionText" className="form-label text-muted small fw-bold">Question Text Prompt</label>
                        <textarea
                          id="questionText"
                          rows="4"
                          className="form-control form-control-premium"
                          placeholder="Type the full questionnaire prompt text here..."
                          value={newQuestion.questionText}
                          onChange={(e) => setNewQuestion({ ...newQuestion, questionText: e.target.value })}
                          required
                        ></textarea>
                      </div>

                      {/* Save / Update buttons */}
                      {newQuestion.id ? (
                        <button
                          type="submit"
                          className="btn-premium"
                          style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: '0.92rem' }}
                          disabled={savingQuestion}
                        >
                          {savingQuestion
                            ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Saving…</>
                            : '💾 Save Changes'}
                        </button>
                      ) : (
                        <div className="d-flex gap-2">
                          <button
                            type="submit"
                            onClick={() => setSubmitMode('continue')}
                            className="btn-premium-outline"
                            style={{ flex: 1, justifyContent: 'center', padding: '11px', fontSize: '0.85rem' }}
                            disabled={savingQuestion}
                          >
                            {savingQuestion && submitMode === 'continue'
                              ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Adding…</>
                              : '＋ Add & Add Another'}
                          </button>
                          <button
                            type="submit"
                            onClick={() => setSubmitMode('close')}
                            className="btn-premium"
                            style={{ flex: 1, justifyContent: 'center', padding: '11px', fontSize: '0.85rem', border: 'none', cursor: 'pointer' }}
                            disabled={savingQuestion}
                          >
                            {savingQuestion && submitMode === 'close'
                              ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Adding…</>
                              : '💾 Add & Close'}
                          </button>
                        </div>
                      )}

                      {/* Cancel edit button */}
                      {newQuestion.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewQuestion({ id: '', area: 'Requirements', subArea: '', practice: '', type: 'extent', questionText: '' });
                            setShowForm(false);
                          }}
                          className="btn-premium-outline"
                          style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '0.88rem', marginTop: '8px' }}
                        >
                          ✕ Cancel Edit
                        </button>
                      )}

                      {/* Inline success message */}
                      {saveSuccess && (
                        <div style={{
                          marginTop: '12px', padding: '10px 14px',
                          background: 'rgba(26,127,55,0.08)', border: '1px solid rgba(26,127,55,0.25)',
                          borderRadius: 'var(--radius-md)', color: 'var(--green-bright)',
                          fontSize: '0.85rem', fontWeight: 600,
                          display: 'flex', alignItems: 'center', gap: '8px'
                        }}>
                          ✓ {saveSuccess}
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              ) : (
                /* Questions List occupies the full area when form is not invoked */
                <div className="col-12">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h3 className="h5 mb-0" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                      {activeAreaTab === 'all' ? 'All Questions' : activeAreaTab + ' Questions'}
                      {isSearchActive && <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: '8px' }}>(filtered)</span>}
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Showing {displayedQuestions.length} of {totalQuestionsCount}
                    </span>
                  </div>

                  {displayedQuestions.length === 0 ? (
                    <div className="glass-panel text-center py-5" style={{ background: 'transparent', border: '1px dashed var(--border-subtle)' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                      <h4 className="h5 mb-2" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>No matching questions found</h4>
                      <p className="mb-0" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '360px', margin: '0 auto' }}>
                        We couldn't find any questions matching your search query.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setActiveAreaTab('all');
                        }}
                        className="btn-premium mt-3"
                        style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                      >
                        Reset Search & Filters
                      </button>
                    </div>
                  ) : (
                    <div>
                      {displayedQuestions.map(q => (
                        <div
                          key={q.id}
                          className="glass-panel p-3 mb-3 position-relative"
                          style={{
                            borderLeft: `4px solid ${AREA_COLORS[q.area] || 'var(--green-primary)'}`,
                            transition: 'all 0.2s ease',
                            background: 'var(--bg-surface)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'none';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-3">
                            <div style={{ flex: 1 }}>
                              {/* Title & Badges */}
                              <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                                <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                                  {q.subArea}
                                </span>
                                {activeAreaTab === 'all' && (
                                  <span style={{ fontSize: '0.62rem', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>
                                    {q.area}
                                  </span>
                                )}
                              </div>

                              {/* Focus Area */}
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ opacity: 0.6 }}>Focus Practice:</span>
                                <code style={{ fontSize: '0.75rem', color: 'var(--green-bright)', background: 'var(--green-glow)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                                  {q.practice}
                                </code>
                              </div>

                              {/* Question Text */}
                              <p style={{ margin: '12px 0 0 0', fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: '1.5', fontWeight: 500 }}>
                                {q.questionText}
                              </p>
                            </div>

                            {/* Actions Section */}
                            <div className="d-flex flex-column align-items-end gap-3" style={{ minWidth: '80px' }}>
                              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontWeight: 600 }}>
                                #{q.id}
                              </span>
                              <div className="d-flex gap-2">
                                {/* Edit Button */}
                                <button
                                  onClick={() => handleQuestionEdit(q)}
                                  style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)',
                                    color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.15s'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--green-primary)';
                                    e.currentTarget.style.background = 'var(--green-glow)';
                                    e.currentTarget.style.color = 'var(--green-bright)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                                    e.currentTarget.style.background = 'var(--bg-surface)';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                  }}
                                  title="Edit question"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                  </svg>
                                </button>

                                {/* Delete Button */}
                                <button
                                  onClick={() => handleQuestionDelete(q.id)}
                                  style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)',
                                    color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.15s'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--danger)';
                                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)';
                                    e.currentTarget.style.color = 'var(--danger)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                                    e.currentTarget.style.background = 'var(--bg-surface)';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                  }}
                                  title="Delete question"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    <line x1="10" y1="11" x2="10" y2="17" />
                                    <line x1="14" y1="11" x2="14" y2="17" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        );
      })()}


    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-border mb-3" role="status"><span className="visually-hidden">Loading...</span></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading Admin Console…</p>
        </div>
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
