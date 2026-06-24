'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useRouter } from 'next/navigation';

export default function Assessment() {
  const { user, loading: authLoading } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentArea, setCurrentArea] = useState('Requirements');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [customToolInput, setCustomToolInput] = useState('');
  const [showPartialConfirm, setShowPartialConfirm] = useState(false);

  const router = useRouter();
  const areas = ['Requirements', 'Architecture', 'Development', 'Testing', 'Deployment'];

  const AREA_SVGS = {
    Requirements: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
      </svg>
    ),
    Architecture: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
        <line x1="6.5" y1="10" x2="6.5" y2="14"></line>
        <line x1="17.5" y1="10" x2="17.5" y2="14"></line>
        <line x1="10" y1="6.5" x2="14" y2="6.5"></line>
      </svg>
    ),
    Development: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 19c-4.5-2.5-4.5-11.5 0-14M16 19c4.5-2.5 4.5-11.5 0-14"></path>
      </svg>
    ),
    Testing: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    ),
    Deployment: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
      </svg>
    )
  };

  const AREA_ICONS = AREA_SVGS;

  const levelOptions = [
    { level: 0, title: 'Traditional', desc: 'Developers do not use AI tools.' },
    { level: 1, title: 'Assisted / Tool', desc: 'Occasional individual use, no process.' },
    { level: 2, title: 'Delegated / Assistant', desc: 'Select teams testing AI coding assistants.' },
    { level: 3, title: 'Supervised Agent', desc: 'Guidelines and tools approved for use.' },
    { level: 4, title: 'Autonomous Workforce', desc: 'AI tools part of development processes.' },
    { level: 5, title: 'Agentic Enterprise', desc: 'AI optimizes architecture and testing.' },
  ];

  const getLevelIcon = (level, isSelected) => {
    const strokeColor = isSelected ? 'var(--green-bright)' : 'var(--text-secondary)';
    switch (level) {
      case 0:
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="8" x2="22" y2="8"></line>
            <polyline points="8 12 6 13 8 14"></polyline>
            <polyline points="12 12 14 13 12 14"></polyline>
          </svg>
        );
      case 1:
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6"></polyline>
            <polyline points="8 6 2 12 8 18"></polyline>
            <line x1="12" y1="4" x2="12" y2="20"></line>
          </svg>
        );
      case 2:
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        );
      case 3:
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="8" x2="22" y2="8"></line>
            <polyline points="8 12 6 13 8 14"></polyline>
            <polyline points="12 12 14 13 12 14"></polyline>
          </svg>
        );
      case 4:
        return (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        );
      case 5:
        return (
          <div style={{ position: 'relative' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="2" y1="8" x2="22" y2="8"></line>
            </svg>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', bottom: '2px', right: '2px' }}>
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </div>
        );
      default:
        return null;
    }
  };

  const defaultToolsPerLevel = {
    0: [],
    1: ['GitHub Copilot', 'ChatGPT', 'Claude', 'Gemini', 'Tabnine', 'Amazon Q'],
    2: ['Cursor', 'Cline', 'Continue.dev', 'Roo Code', 'Aider', 'Supermaven'],
    3: ['Devin', 'Antigravity IDE', 'SWE-agent', 'OpenDevin', 'MetaGPT', 'AutoGPT'],
    4: ['LangGraph Agents', 'CrewAI Workforce', 'Microsoft Autogen', 'Custom Multi-Agent Pipeline'],
    5: ['Cognitive Agent Networks', 'Autonomous Enterprise Engine', 'Dynamic Pipeline Agents'],
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.role === 'admin' || user.email === 'admin@sdlc.com') {
        router.push('/admin');
      } else {
        loadQuestions();
      }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const handleNavbarAreaChange = (e) => {
      if (e.detail && areas.includes(e.detail)) {
        setCurrentArea(e.detail);
        setCurrentQuestionIndex(0);
      }
    };
    window.addEventListener('navbar-area-change', handleNavbarAreaChange);
    return () => window.removeEventListener('navbar-area-change', handleNavbarAreaChange);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('assessment-area-change', { detail: currentArea }));
  }, [currentArea]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/questions');
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions || []);
      }
    } catch (err) {
      console.error('Error loading questionnaire:', err);
    } finally {
      setLoading(false);
    }
  };

  const areaQuestions = questions.filter(q => q.area === currentArea);
  
  // Safe bounded question index to avoid out-of-bounds indexing during area state transitions
  const safeQuestionIndex = currentQuestionIndex >= areaQuestions.length ? 0 : currentQuestionIndex;
  
  const currentQuestion = areaQuestions[safeQuestionIndex];
  const currentAnswer = currentQuestion
    ? (answers[currentQuestion.id] || { level: null, toolsUsed: [] })
    : { level: null, toolsUsed: [] };

  const handleLevelSelect = (level) => {
    if (!currentQuestion) return;
    const isCurrentlySelected = currentAnswer.level === level;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: {
        level: isCurrentlySelected ? null : level,
        toolsUsed: [], // clear tools if level is changed or deselected
      }
    }));
  };

  const handleToolToggle = (tool) => {
    if (!currentQuestion) return;
    const tools = [...currentAnswer.toolsUsed];
    const idx = tools.findIndex(t => t.toLowerCase() === tool.toLowerCase());
    if (idx > -1) {
      tools.splice(idx, 1);
    } else {
      tools.push(tool);
    }
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: { ...currentAnswer, toolsUsed: tools }
    }));
  };

  const handleAddCustomTool = (e) => {
    e.preventDefault();
    if (!currentQuestion) return;
    const tool = customToolInput.trim();
    if (!tool) return;

    const suggestions = defaultToolsPerLevel[currentAnswer.level] || [];
    const matchedSuggestion = suggestions.find(s => s.toLowerCase() === tool.toLowerCase());

    if (matchedSuggestion) {
      const existsIndex = currentAnswer.toolsUsed.findIndex(t => t.toLowerCase() === tool.toLowerCase());
      if (existsIndex === -1) {
        setAnswers(prev => ({
          ...prev,
          [currentQuestion.id]: {
            ...currentAnswer,
            toolsUsed: [...currentAnswer.toolsUsed, matchedSuggestion]
          }
        }));
      }
    } else {
      const existsIndex = currentAnswer.toolsUsed.findIndex(t => t.toLowerCase() === tool.toLowerCase());
      if (existsIndex === -1) {
        setAnswers(prev => ({
          ...prev,
          [currentQuestion.id]: {
            ...currentAnswer,
            toolsUsed: [...currentAnswer.toolsUsed, tool]
          }
        }));
      }
    }
    setCustomToolInput('');
  };

  const handleNext = () => {
    if (currentQuestion) {
      const currentAns = answers[currentQuestion.id];
      const desc = currentAns?.practiceDescription || '';
      const wordCount = desc.trim().split(/\s+/).filter(Boolean).length;
      if (wordCount > 100) {
        alert('Practice description must be below 100 words.');
        return;
      }
    }
    if (safeQuestionIndex < areaQuestions.length - 1) {
      setCurrentQuestionIndex(safeQuestionIndex + 1);
    } else {
      const nextIdx = areas.indexOf(currentArea) + 1;
      if (nextIdx < areas.length) {
        setCurrentArea(areas[nextIdx]);
        setCurrentQuestionIndex(0);
      }
    }
  };

  const handlePrev = () => {
    if (safeQuestionIndex > 0) {
      setCurrentQuestionIndex(safeQuestionIndex - 1);
    } else {
      const prevIdx = areas.indexOf(currentArea) - 1;
      if (prevIdx >= 0) {
        setCurrentArea(areas[prevIdx]);
        const prevAreaQs = questions.filter(q => q.area === areas[prevIdx]);
        setCurrentQuestionIndex(prevAreaQs.length - 1);
      }
    }
  };

  const totalQuestionsCount = questions.length;
  const answeredQuestionsCount = Object.keys(answers).filter(id => answers[id].level !== null).length;
  const overallProgressPercent = totalQuestionsCount > 0
    ? Math.round((answeredQuestionsCount / totalQuestionsCount) * 100) : 0;

  const getAreaProgress = (areaName) => {
    const areaQIds = questions.filter(q => q.area === areaName).map(q => q.id);
    const answered = Object.keys(answers).filter(
      id => areaQIds.includes(parseInt(id)) && answers[id].level !== null
    ).length;
    return { total: areaQIds.length, answered, percent: areaQIds.length > 0 ? Math.round((answered / areaQIds.length) * 100) : 0 };
  };

  // Save assessment FIRST → redirect immediately → remarks generated async on report page
  const doSubmitAssessment = async () => {
    setShowPartialConfirm(false);
    setSubmitting(true);
    try {
      console.log('[Assessment] Starting submission, answeredCount:', answeredQuestionsCount);

      // Calculate scores — divide by total questions in each area (unanswered default to L0)
      const scores = {};
      areas.forEach(area => {
        const areaQ = questions.filter(q => q.area === area);
        let areaSum = 0;
        areaQ.forEach(q => {
          const ans = answers[q.id];
          if (ans && ans.level !== null && ans.level !== undefined) {
            const levelVal = parseInt(ans.level);
            if (!isNaN(levelVal)) { areaSum += levelVal; }
          }
        });
        // Divide by the total number of questions in this area (unanswered default to L0)
        scores[area] = areaQ.length > 0 ? areaSum / areaQ.length : 0;
      });

      // Overall score — based on total questions (unanswered default to L0)
      let sumLevels = 0;
      questions.forEach(q => {
        const ans = answers[q.id];
        if (ans && ans.level !== null && ans.level !== undefined) {
          const levelVal = parseInt(ans.level);
          if (!isNaN(levelVal)) { sumLevels += levelVal; }
        }
      });
      const overallScore = questions.length > 0
        ? Math.round((sumLevels / (questions.length * 5)) * 100) : 0;

      console.log('[Assessment] Scores calculated:', scores, 'overall:', overallScore);

      // Save assessment WITHOUT waiting for AI remarks — redirect immediately
      const saveRes = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName: user?.projectName || 'SDLC Assessment', answers, scores, overallScore, remarks: null })
      });
      const saveData = await saveRes.json();
      console.log('[Assessment] Save response:', saveRes.status, saveData);
      if (!saveRes.ok) throw new Error(saveData.message || 'Failed to save report');

      // Redirect immediately — report page will generate remarks
      console.log('[Assessment] Navigating to report:', saveData.assessment.id);
      router.push(`/report/${saveData.assessment.id}?generating=1`);
    } catch (err) {
      console.error('[Assessment] Error submitting assessment:', err);
      setSubmitting(false);
      // Show error inline
      alert(err.message || 'Error saving assessment. Please try again.');
    }
  };

  const handleSubmitAssessment = () => {
    console.log('[Assessment] Generate Report clicked');
    // Validate descriptions
    const invalidDescriptions = Object.keys(answers).filter(id => {
      if (!answers[id]) return false;
      const desc = answers[id].practiceDescription || '';
      const count = desc.trim().split(/\s+/).filter(Boolean).length;
      return count > 100;
    });
    if (invalidDescriptions.length > 0) {
      alert('One or more practice descriptions exceed the 100-word limit. Please shorten them before submitting.');
      return;
    }
    if (answeredQuestionsCount === 0) {
      alert('Please answer at least one question before generating a report.');
      return;
    }
    // If not all questions answered, show inline confirmation
    if (answeredQuestionsCount < totalQuestionsCount) {
      setShowPartialConfirm(true);
      return;
    }
    doSubmitAssessment();
  };

  if (authLoading || loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-border mb-3" role="status"><span className="visually-hidden">Loading…</span></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading questionnaire…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Centered Modal Overlay for Partial Confirmation */}
      {showPartialConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 99999
        }}>
          <div className="fade-in" style={{
            background: '#ffffff',
            borderRadius: '16px', padding: '32px', maxWidth: '380px', width: '90%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '8px' }}>⚠️</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e293b', textAlign: 'center', marginBottom: '16px' }}>Incomplete<br/>Assessment</h3>
            <p style={{ fontSize: '0.95rem', color: '#475569', textAlign: 'center', marginBottom: '32px', lineHeight: '1.5' }}>
              You have answered <strong style={{ color: '#1e293b' }}>{answeredQuestionsCount}</strong> of <strong style={{ color: '#1e293b' }}>{totalQuestionsCount}</strong> questions. Unanswered ones will default to L0.
            </p>
            <div className="d-flex gap-3 justify-content-center">
              <button
                onClick={() => setShowPartialConfirm(false)}
                style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '8px', color: 'var(--green-primary)', fontWeight: 600, transition: 'all 0.2s' }}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={doSubmitAssessment}
                style={{ flex: 1, padding: '12px', background: 'var(--green-primary)', border: 'none', borderRadius: '8px', color: '#ffffff', fontWeight: 600, transition: 'all 0.2s' }}
                disabled={submitting}
              >
                {submitting ? <span className="spinner-border spinner-border-sm" /> : 'Yes, submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="assessment-bg-orbs" />
      <div className="row g-4 fade-in">
        {/* ─── Sidebar ─── */}
        {isSidebarOpen && (
        <div className="col-lg-3 col-12">
          <div className="glass-panel-translucent sticky-lg-top" style={{ top: '72px', padding: '20px', zIndex: 10 }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <p className="section-title mb-0">Assessment</p>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }}
                title="Close Menu"
              >
                ✕
              </button>
            </div>



            {/* Overall progress */}
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Overall Progress</span>
                <span style={{ color: 'var(--green-bright)', fontWeight: 700 }}>{overallProgressPercent}%</span>
              </div>
              <div className="progress mb-1"><div className="progress-bar" style={{ width: `${overallProgressPercent}%` }} /></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                {answeredQuestionsCount}/{totalQuestionsCount} answered
              </div>
            </div>

            {/* Question Navigation */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
              <p className="section-title mb-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>Questions</p>
              <div className="d-flex flex-wrap gap-2">
                {areaQuestions.map((q, idx) => {
                  const isActive = idx === safeQuestionIndex;
                  const ans = answers[q.id];
                  const isAnswered = ans && ans.level !== null;
                  
                  let bg = 'transparent';
                  let border = '1px solid var(--border-subtle)';
                  let color = 'var(--text-secondary)';
                  let fontWeight = '500';
                  
                  if (isActive) {
                    bg = 'var(--green-glow)';
                    border = '2px solid var(--green-primary)';
                    color = 'var(--green-primary)';
                    fontWeight = '700';
                  } else if (isAnswered) {
                    bg = 'var(--green-primary)';
                    border = '1px solid var(--green-primary)';
                    color = '#ffffff';
                  }
                  
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.88rem',
                        fontWeight,
                        background: bg,
                        border,
                        color,
                        cursor: 'pointer',
                        transition: 'all var(--transition)'
                      }}
                      title={q.questionText}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Generate Report Button + partial-answer confirmation */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', marginTop: '12px' }}>


              <button
                onClick={handleSubmitAssessment}
                className="btn-premium w-100 justify-content-center"
                style={{ padding: '11px', fontSize: '0.9rem' }}
                disabled={submitting || showPartialConfirm}
              >
                {submitting && !showPartialConfirm
                  ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Saving…</>
                  : 'Generate Report'}
              </button>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px', marginBottom: 0 }}>
                AI analysis runs on the report page
              </p>
            </div>
          </div>
        </div>
        )}

        {/* ─── Main Question Panel ─── */}
        <div className={isSidebarOpen ? "col-lg-9 col-12" : "col-12"}>
          <div className="glass-panel-translucent" style={{ padding: '16px 20px', minHeight: '520px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>

            {currentQuestion ? (
              <div>
                {/* Horizontal Section Navigation */}
                <div className="d-flex flex-wrap gap-2 mb-3 align-items-center justify-content-between" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    {!isSidebarOpen && (
                      <button 
                        onClick={() => setIsSidebarOpen(true)}
                        style={{
                          background: 'transparent', border: '1px solid var(--border-subtle)', 
                          borderRadius: '30px', padding: '6px 14px', 
                          color: 'var(--text-secondary)', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                        title="Show Menu"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="3" y1="12" x2="21" y2="12"></line>
                          <line x1="3" y1="6" x2="21" y2="6"></line>
                          <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                        <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>Menu</span>
                      </button>
                    )}
                    {areas.map(area => {
                      const isActive = area === currentArea;
                      const p = getAreaProgress(area);
                      const isCompleted = p.answered === p.total && p.total > 0;
                      
                      let bg = 'transparent';
                      let border = '1px solid var(--border-subtle)';
                      let color = 'var(--text-secondary)';
                      let fontWeight = '500';
                      
                      if (isActive) {
                        bg = 'var(--green-glow)';
                        border = '1px solid var(--green-primary)';
                        color = 'var(--green-primary)';
                        fontWeight = '700';
                      } else if (isCompleted) {
                        color = 'var(--text-primary)';
                      }
                      
                      return (
                        <button
                          key={area}
                          onClick={() => { setCurrentArea(area); setCurrentQuestionIndex(0); }}
                          type="button"
                          style={{
                            padding: '6px 14px',
                            borderRadius: '30px',
                            fontSize: '0.82rem',
                            fontWeight,
                            background: bg,
                            border,
                            color,
                            cursor: 'pointer',
                            transition: 'all var(--transition)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          {AREA_SVGS[area]}
                          <span>{area}</span>
                          {isCompleted && <span style={{ color: 'var(--green-bright)', fontSize: '0.78rem' }}>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Text */}
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.4, color: 'var(--text-primary)', marginBottom: '12px', letterSpacing: '-0.02em' }}>
                  {currentQuestion.questionText}
                </h2>

                {/* Maturity Level Options (6x1 grid on desktop) */}
                <div className="mb-3">
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                    Select the level that best describes your current practice.
                  </div>
                  <div className="maturity-grid-3x2">
                    {levelOptions.map(opt => {
                      const isSelected = currentAnswer.level === opt.level;
                      return (
                        <div
                          key={opt.level}
                          onClick={() => handleLevelSelect(opt.level)}
                          className={`maturity-card-premium ${isSelected ? 'selected' : ''}`}
                        >
                          <div className="maturity-card-lvl">L{opt.level}</div>
                          <div className="maturity-card-icon-container">
                            {getLevelIcon(opt.level, isSelected)}
                            {isSelected && (
                              <div className="selected-check-badge">✓</div>
                            )}
                          </div>
                          <div className="maturity-card-title">{opt.title}</div>
                          <p className="maturity-card-desc">{opt.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Tool Selection — only shown when level > 0 is selected */}
                {currentAnswer.level !== null && currentAnswer.level > 0 && (
                  <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                    <div className="section-title mb-2">AI Tools Used at this Level (optional)</div>
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {(() => {
                        const levelDefaultTools = defaultToolsPerLevel[currentAnswer.level] || [];
                        const checkedCustomTools = currentAnswer.toolsUsed.filter(
                          t => !levelDefaultTools.some(dt => dt.toLowerCase() === t.toLowerCase())
                        );
                        const allTools = [...levelDefaultTools, ...checkedCustomTools];
                        
                        // Sort so checked tools appear first (left side), unchecked next (right side)
                        const sortedTools = [...allTools].sort((a, b) => {
                          const aChecked = currentAnswer.toolsUsed.some(t => t.toLowerCase() === a.toLowerCase());
                          const bChecked = currentAnswer.toolsUsed.some(t => t.toLowerCase() === b.toLowerCase());
                          if (aChecked && !bChecked) return -1;
                          if (!aChecked && bChecked) return 1;
                          return 0;
                        });

                        return sortedTools.map(tool => {
                          const isChecked = currentAnswer.toolsUsed.some(t => t.toLowerCase() === tool.toLowerCase());
                          return (
                            <button key={tool} type="button" onClick={() => handleToolToggle(tool)}
                              style={{
                                padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600,
                                border: `1px solid ${isChecked ? 'var(--green-primary)' : 'var(--border-subtle)'}`,
                                background: isChecked ? 'var(--green-glow)' : 'var(--bg-elevated)',
                                color: isChecked ? 'var(--green-bright)' : 'var(--text-secondary)',
                                cursor: 'pointer', transition: 'all var(--transition)',
                              }}
                            >
                              {isChecked ? '✓ ' : ''}{tool}
                            </button>
                          );
                        });
                      })()}
                    </div>
                    <form onSubmit={handleAddCustomTool} className="d-flex gap-2" style={{ maxWidth: '360px' }}>
                      <input type="text" className="form-control" style={{ fontSize: '0.85rem', padding: '7px 12px' }}
                        placeholder="Add other tools…" value={customToolInput}
                        onChange={e => setCustomToolInput(e.target.value)} />
                      <button type="submit" className="btn-premium-outline" style={{ padding: '7px 16px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        + Add
                      </button>
                    </form>
                  </div>
                )}

                {/* Practice Description — optional, shown when a level is selected */}
                {currentAnswer.level !== null && (
                  <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', marginTop: '12px' }}>
                    <div className="section-title mb-1">Practice Description (optional)</div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      Enter comments or information relating to the question or the AI agents used. Maximum 100 words.
                    </p>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="Describe your current practice or specific usage details..."
                      value={currentAnswer.practiceDescription || ''}
                      onChange={(e) => {
                        const text = e.target.value;
                        setAnswers(prev => ({
                          ...prev,
                          [currentQuestion.id]: {
                            ...currentAnswer,
                            practiceDescription: text
                          }
                        }));
                      }}
                    />
                    <div className="d-flex justify-content-between align-items-center mt-1">
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Do not exceed 100 words.
                      </span>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: ((currentAnswer.practiceDescription || '').trim().split(/\s+/).filter(Boolean).length) > 100 ? 'var(--danger)' : 'var(--text-secondary)'
                      }}>
                        {((currentAnswer.practiceDescription || '').trim().split(/\s+/).filter(Boolean).length)} / 100 words
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                <div className="spinner-border" role="status"><span className="visually-hidden">Loading…</span></div>
              </div>
            )}

            {/* Navigation */}
            <div className="d-flex justify-content-between align-items-center mt-3 pt-3"
              style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <div className="d-flex align-items-center gap-3">
                {!(currentArea === 'Requirements' && safeQuestionIndex === 0) && (
                  <button onClick={handlePrev} className="btn-premium-outline">
                    ← Prev
                  </button>
                )}
              </div>

              {currentArea === 'Deployment' && safeQuestionIndex === areaQuestions.length - 1 ? (
                <button onClick={handleSubmitAssessment} className="btn-premium"
                  disabled={submitting}
                  style={{ padding: '8px 24px', borderRadius: '30px' }}
                >
                  {submitting ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Saving…</> : 'Generate Report'}
                </button>
              ) : (
                <button onClick={handleNext} className="btn-premium"
                  style={{ padding: '8px 24px', borderRadius: '30px' }}
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
