'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../AuthContext';
import { useTheme } from '../../ThemeContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PentagonDiagram from '../../components/PentagonDiagram';



// ─── Markdown renderer ───────────────────────────────────────────
function renderInline(text) {
  const parts = [];
  let remaining = text;
  let key = 0;
  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const codeMatch = remaining.match(/`(.+?)`/);
    const first = boldMatch && codeMatch
      ? boldMatch.index <= codeMatch.index ? 'bold' : 'code'
      : boldMatch ? 'bold' : codeMatch ? 'code' : null;
    if (first === 'bold') {
      if (boldMatch.index > 0) parts.push(<span key={key++}>{remaining.slice(0, boldMatch.index)}</span>);
      parts.push(<strong key={key++} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch.index + boldMatch[0].length);
    } else if (first === 'code') {
      if (codeMatch.index > 0) parts.push(<span key={key++}>{remaining.slice(0, codeMatch.index)}</span>);
      parts.push(<code key={key++} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', padding: '1px 5px', borderRadius: '4px', fontSize: '0.85em', color: 'var(--green-bright)', fontFamily: 'var(--font-mono)' }}>{codeMatch[1]}</code>);
      remaining = remaining.slice(codeMatch.index + codeMatch[0].length);
    } else {
      parts.push(<span key={key++}>{remaining}</span>);
      remaining = '';
    }
  }
  return parts;
}

function renderMarkdown(text) {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## '))   return <h2 key={i} style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '22px', marginBottom: '6px', paddingBottom: '6px', borderBottom: '1px solid var(--border-subtle)' }}>{renderInline(line.slice(3))}</h2>;
    if (line.startsWith('### '))  return <h3 key={i} style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--green-bright)', marginTop: '16px', marginBottom: '4px' }}>{renderInline(line.slice(4))}</h3>;
    if (line.startsWith('#### ')) return <h4 key={i} style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '12px', marginBottom: '4px' }}>{renderInline(line.slice(5))}</h4>;
    if (line.startsWith('- ') || line.startsWith('* ')) return (
      <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '5px' }}>
        <span style={{ color: 'var(--green-primary)', flexShrink: 0 }}>›</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{renderInline(line.slice(2))}</span>
      </div>
    );
    if (line.startsWith('> ')) return <blockquote key={i} style={{ borderLeft: '3px solid var(--green-primary)', padding: '8px 14px', margin: '10px 0', background: 'var(--green-glow-sm)', borderRadius: '0 6px 6px 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{renderInline(line.slice(2))}</blockquote>;
    if (line.startsWith('---')) return <hr key={i} style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '14px 0' }} />;
    if (line.trim() === '') return <div key={i} style={{ height: '4px' }} />;
    return <p key={i} style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '4px', fontSize: '0.9rem' }}>{renderInline(line)}</p>;
  });
}

const AREA_LABELS = ['Requirements', 'Architecture', 'Development', 'Testing', 'Deployment'];
const AREA_COLORS = ['#2ea043', '#1f6feb', '#8957e5', '#d29922', '#da3633'];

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

function getPercentageColor(pct) {
  if (pct >= 80) return '#10b981'; // Green
  if (pct >= 60) return '#6366f1'; // Indigo
  if (pct >= 40) return '#06b6d4'; // Cyan
  if (pct >= 20) return '#f59e0b'; // Amber
  return '#ef4444';                // Red
}

export default function Report({ params }) {
  const { user, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingRemarks, setGeneratingRemarks] = useState(false);
  const [remarksError, setRemarksError] = useState(null);
  const [rating, setRating] = useState(0);       // 0 = no selection
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comments, setComments] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const fetchingReportId = useRef(null);
  const activeRemarksId = useRef(null);
  const dashboardRef = useRef(null);
  const router = useRouter();
  const { id } = params;

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    else if (user && id) fetchReport();
  }, [user, id, authLoading, router]);

  const fetchReport = async () => {
    if (fetchingReportId.current === id) return;
    fetchingReportId.current = id;
    try {
      setLoading(true);
      // Fetch assessment + questions in parallel
      const [res, qRes] = await Promise.all([
        fetch(`/api/assessments/${id}`),
        fetch('/api/questions')
      ]);
      if (!res.ok) throw new Error('Report not found');
      const [data, qData] = await Promise.all([res.json(), qRes.json()]);
      setAssessment(data.assessment);
      setQuestions(qData.questions || []);
      if (data.assessment.feedback) {
        setFeedbackSubmitted(true);
        setRating(data.assessment.feedback.rating || 0);
        setComments(data.assessment.feedback.comments || '');
      }
    } catch (err) {
      console.error('Error fetching report:', err);
      router.push('/dashboard');
    } finally {
      setLoading(false);
      fetchingReportId.current = null;
    }
  };

  useEffect(() => {
    if (!assessment || activeRemarksId.current === assessment.id) return;
    const needsRemarks = !assessment.remarks || assessment.remarks === 'null' || assessment.remarks.trim() === '';
    if (needsRemarks) {
      activeRemarksId.current = assessment.id;
      generateRemarks();
    }
  }, [assessment]);

  useEffect(() => {
    if (selectedDomain) {
      const timer = setTimeout(() => {
        const element = dashboardRef.current;
        if (element) {
          const elementPosition = element.getBoundingClientRect().top + window.scrollY;
          const targetY = elementPosition - 84;
          const startY = window.scrollY;
          const difference = targetY - startY;
          const startTime = performance.now();
          const duration = 800; // 800ms duration for an ultra-smooth fluid transition

          const easeInOutCubic = (t) => {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
          };

          const animateScroll = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = easeInOutCubic(progress);
            window.scrollTo(0, startY + difference * ease);
            if (progress < 1) {
              requestAnimationFrame(animateScroll);
            }
          };

          requestAnimationFrame(animateScroll);
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [selectedDomain]);

  const generateRemarks = async () => {
    if (generatingRemarks) return;
    setGeneratingRemarks(true);
    setRemarksError(null);
    try {
      const res = await fetch('/api/remarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scores: assessment.scores, answers: assessment.answers }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || 'Remarks generation failed');
      }
      
      const provider = res.headers.get('x-remarks-provider') || 'AI';
      setAssessment(prev => ({ ...prev, remarksProvider: provider, remarks: '' }));

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let completeText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        completeText += chunk;
        setAssessment(prev => ({ ...prev, remarks: completeText }));
      }

      await fetch(`/api/assessments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remarks: completeText, provider: provider }),
      });
    } catch (err) {
      console.error('Remarks error:', err);
      activeRemarksId.current = null;
      setRemarksError(err.message || 'AI analysis failed. Click Retry to try again.');
    } finally {
      setGeneratingRemarks(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { alert('Please select a star rating before submitting.'); return; }
    setSubmittingFeedback(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessmentId: id, rating, comments })
      });
      if (res.ok) setFeedbackSubmitted(true);
      else { const d = await res.json(); throw new Error(d.message); }
    } catch (err) {
      console.error('Feedback error:', err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const exportToPDF = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      
      const element = document.querySelector('.d-print-block');
      if (!element) return;
      
      const origDisplay = element.className;
      element.className = 'd-print-block'; 
      element.style.display = 'block';
      element.style.padding = '20px';
      element.style.background = '#ffffff';
      element.style.color = '#000000';
      
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
      pdf.save(`SDLC_AI_Maturity_${assessment.projectName.replace(/\s+/g, '_')}.pdf`);
      
      element.className = origDisplay;
      element.style.display = '';
      element.style.padding = '';
      element.style.background = '';
      element.style.color = '';
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF.');
    }
  };

  const exportToMarkdown = () => {
    let md = `# SDLC AI Capability & Maturity Audit\n\n`;
    md += `**Project:** ${assessment.projectName}\n`;
    md += `**Date:** ${new Date(assessment.createdAt).toLocaleDateString()}\n`;
    md += `**Overall Maturity Level:** L${getLevelNumber(avgLevel)}.0 (${getLevelName(avgLevel).split(' · ')[1]})\n\n`;
    
    md += `## AI Tool Integration\n`;
    md += `- **Tool Coverage:** ${toolCoveragePercent}%\n`;
    md += `- **Unique Tools:** ${uniqueTools.length}\n`;
    if (uniqueTools.length > 0) md += `- **Audited Tools:** ${uniqueTools.join(', ')}\n`;
    md += `\n`;
    
    if (assessment.remarks) {
      md += `## AI Agent Capability Assessment & Recommendations\n\n`;
      md += assessment.remarks;
    }
    
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SDLC_AI_Maturity_${assessment.projectName.replace(/\s+/g, '_')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (authLoading || loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner-border mb-3" role="status"><span className="visually-hidden">Loading…</span></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading report…</p>
        </div>
      </div>
    );
  }
  if (!assessment) return null;

  // ── Re-compute area scores live from stored answers + current question metadata ──
  // This ensures the correct divisor (total questions per area) is always used,
  // regardless of when the assessment was originally saved.
  const areaScores = AREA_LABELS.map(area => {
    if (questions.length > 0) {
      const areaQIds = questions
        .filter(q => q.area === area)
        .map(q => String(q.id));
      const answered = areaQIds
        .map(id => assessment.answers?.[id])
        .filter(ans => ans != null && ans.level !== null && ans.level !== undefined)
        .map(ans => parseInt(ans.level))
        .filter(v => !isNaN(v));
      return areaQIds.length > 0
        ? answered.reduce((a, b) => a + b, 0) / areaQIds.length
        : 0;
    }
    // Fallback: use stored area score if questions not yet loaded
    return assessment.scores[area] || 0;
  });

  const categoryScores = {
    'Requirements': areaScores[0],
    'Architecture': areaScores[1],
    'Development': areaScores[2],
    'Testing': areaScores[3],
    'Deployment': areaScores[4]
  };

  // Area question counts (for display in cards)
  const areaQCounts = AREA_LABELS.map(area =>
    questions.filter(q => q.area === area).length
  );

  // Re-compute overall score as level score from live area scores
  const allAnsweredLevels = questions.length > 0
    ? Object.entries(assessment.answers || {})
        .map(([, ans]) => ans?.level !== null && ans?.level !== undefined ? parseInt(ans.level) : null)
        .filter(v => v !== null && !isNaN(v))
    : [];

  const avgLevel = questions.length > 0
    ? (allAnsweredLevels.reduce((a, b) => a + b, 0) / questions.length)
    : (assessment.overallScore != null ? (assessment.overallScore / 100) * 5 : 0);

  // Custom rounding rules:
  // - If decimal part is < 0.25 -> floor
  // - If decimal part is > 0.75 -> ceil
  // - If decimal part is between 0.25 and 0.75 -> round to 0.5
  const integerPart = Math.floor(avgLevel);
  const decimalPart = avgLevel - integerPart;
  let maturityLevelScore;
  if (decimalPart < 0.25) {
    maturityLevelScore = integerPart;
  } else if (decimalPart > 0.75) {
    maturityLevelScore = integerPart + 1;
  } else {
    maturityLevelScore = integerPart + 0.5;
  }

  const scoreClass = maturityLevelScore >= 3.5 ? 'green' : maturityLevelScore >= 2.0 ? 'yellow' : 'red';
  const scoreLabel = maturityLevelScore >= 3.5 ? 'High Maturity' : maturityLevelScore >= 2.0 ? 'Medium Maturity' : 'Low Maturity';

  // Calculate additional metrics for UI rendering
  const uniqueTools = assessment
    ? Array.from(new Set(
        Object.values(assessment.answers || {})
          .flatMap(ans => {
            if (ans?.toolsUsed && Array.isArray(ans.toolsUsed)) {
              return ans.toolsUsed.filter(Boolean);
            }
            if (ans?.toolsUsed && typeof ans.toolsUsed === 'string' && ans.toolsUsed.trim()) {
              return [ans.toolsUsed.trim()];
            }
            return [];
          })
      ))
    : [];

  let toolCoveredTasksCount = 0;
  const distribution = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const strengths = [];
  const gaps = [];

  if (assessment && questions.length > 0) {
    questions.forEach(q => {
      const ans = assessment.answers?.[q.id] || assessment.answers?.[String(q.id)];
      const level = ans?.level != null ? parseInt(ans.level) : 0;
      distribution[level]++;
      
      const hasTools = ans && (
        (Array.isArray(ans.toolsUsed) && ans.toolsUsed.filter(Boolean).length > 0) ||
        (typeof ans.toolsUsed === 'string' && ans.toolsUsed.trim() !== '')
      );
      if (hasTools) {
        toolCoveredTasksCount++;
      }

      const item = {
        area: q.area,
        subArea: q.subArea,
        practice: q.practice,
        level: level
      };
      if (level >= 3) strengths.push(item);
      if (level <= 1) gaps.push(item);
    });
    strengths.sort((a, b) => b.level - a.level);
    gaps.sort((a, b) => a.level - b.level);
  }

  const toolCoveragePercent = questions.length > 0
    ? Math.round((toolCoveredTasksCount / questions.length) * 100)
    : 0;



  // ─── Stars (dark-mode friendly) ──────────────────────────────────
  const displayRating = hoveredStar || rating;

  return (
    <div className="fade-in" style={{ paddingTop: '8px' }}>
      <style dangerouslySetInnerHTML={{__html: `
        body {
          background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%) !important;
        }
        footer {
          background: transparent !important;
          border-top: none !important;
        }
        @media print {
          nav, .navbar, .navbar-premium, footer, button, .btn, .btn-premium, .btn-premium-outline, .btn-group, form,
          a[href*="dashboard"], a[href*="admin"],
          .feedback-section,
          .form-control, textarea,
          .d-print-none {
            display: none !important;
          }
          /* Hide diagram maps, charts, and graphics container */
          .pentagon-container-wrap, .pentagon-container, svg,
          .d-print-none-graphic {
            display: none !important;
          }
          body, html, .fade-in, main, .container, .row, .col-12, .col-lg-6, .glass-panel {
            background: #ffffff !important;
            color: #1e293b !important;
            border-color: #cbd5e1 !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            float: none !important;
          }
          .d-print-block {
            display: block !important;
          }
          @page {
            margin: 15mm 20mm 20mm 20mm;
          }
          .print-avoid-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .print-remarks-container h2 {
            font-size: 11pt !important;
            margin-top: 15px !important;
            margin-bottom: 6px !important;
            color: #0f172a !important;
            border-bottom: 1px solid #cbd5e1 !important;
            padding-bottom: 3px !important;
          }
          .print-remarks-container h3 {
            font-size: 10pt !important;
            margin-top: 12px !important;
            margin-bottom: 4px !important;
            color: #059669 !important;
          }
          .print-remarks-container blockquote {
            border-left: 3px solid #059669 !important;
            background-color: #f0fdf4 !important;
            padding: 6px 12px !important;
            margin: 8px 0 !important;
            font-size: 9pt !important;
          }
          .print-remarks-container p, .print-remarks-container li {
            font-size: 9.5pt !important;
            color: #334155 !important;
          }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* ─── Beautiful Print-Only Report ─── */}
      <div className="d-none d-print-block">
        {/* Cover Header */}
        <div style={{ borderBottom: '3px solid #10b981', paddingBottom: '16px', marginBottom: '24px' }}>
          <div style={{ fontSize: '9pt', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#64748b', fontWeight: 700, marginBottom: '6px' }}>
            SDLC AI Capability &amp; Maturity Audit
          </div>
          <h1 style={{ fontSize: '24pt', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {assessment.projectName}
          </h1>
          <div style={{ display: 'flex', gap: '20px', fontSize: '9.5pt', color: '#475569', fontWeight: 500 }}>
            <span><strong>Date Audited:</strong> {new Date(assessment.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span><strong>Assessment ID:</strong> <code style={{ fontSize: '8.5pt', color: '#0f172a' }}>{id}</code></span>
          </div>
        </div>

        {/* Executive Summary Panel */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '25px' }}>
          {/* Overall Maturity Card */}
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '8.5pt', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
              Overall Maturity Score
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '26pt', fontWeight: 800, color: '#059669' }}>L{getLevelNumber(avgLevel)}.0</span>
              <span style={{ fontSize: '12pt', fontWeight: 700, color: '#1e293b' }}>· {getLevelName(avgLevel).split(' · ')[1]}</span>
            </div>
            <p style={{ fontSize: '9pt', color: '#475569', margin: '8px 0 0 0', lineHeight: 1.4 }}>
              Determined by auditing capability across all 5 core software engineering lifecycle stages, measuring tool diversity, tasks automated, and human-in-the-loop governance.
            </p>
          </div>

          {/* AI Tool Metrics Card */}
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc' }}>
            <div style={{ fontSize: '8.5pt', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
              AI Tool Integration &amp; Adoption
            </div>
            <div style={{ display: 'flex', gap: '20px', marginTop: '4px' }}>
              <div>
                <div style={{ fontSize: '22pt', fontWeight: 800, color: '#0969da' }}>{toolCoveragePercent}%</div>
                <div style={{ fontSize: '8pt', color: '#475569', fontWeight: 600 }}>Tool Coverage</div>
              </div>
              <div>
                <div style={{ fontSize: '22pt', fontWeight: 800, color: '#ec4899' }}>{uniqueTools.length}</div>
                <div style={{ fontSize: '8pt', color: '#475569', fontWeight: 600 }}>Unique Tools Active</div>
              </div>
            </div>
            {uniqueTools.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <span style={{ fontSize: '8pt', fontWeight: 700, color: '#475569' }}>Audited Tools: </span>
                <span style={{ fontSize: '8.5pt', color: '#1e293b', fontStyle: 'italic' }}>{uniqueTools.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Stages Table */}
        <div style={{ marginBottom: '25px' }}>
          <h2 style={{ fontSize: '12pt', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>
            Maturity Breakdown by SDLC Stage
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderTop: '1px solid #cbd5e1', borderBottom: '2px solid #cbd5e1' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '9pt', fontWeight: 700, color: '#0f172a' }}>SDLC Stage</th>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '9pt', fontWeight: 700, color: '#0f172a', width: '120px' }}>Score</th>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: '9pt', fontWeight: 700, color: '#0f172a' }}>Maturity Level</th>
              </tr>
            </thead>
            <tbody>
              {AREA_LABELS.map((area, idx) => {
                const score = categoryScores[area];
                const scoreNum = score != null ? score : 0;
                const lvlName = getLevelName(scoreNum);
                const colors = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b']; // Requirements, Architecture, Development, Testing, Deployment
                const color = colors[idx] || '#6366f1';
                return (
                  <tr key={area} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '8px 12px', fontSize: '9pt', color: '#0f172a' }}>
                      <strong>{area}</strong>
                    </td>
                    <td style={{ padding: '8px 12px', fontSize: '9pt', color: '#0f172a', fontFamily: 'var(--font-mono)' }}>
                      L{getLevelNumber(scoreNum)}.0
                    </td>
                    <td style={{ padding: '8px 12px', fontSize: '9pt' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '7.5pt',
                        fontWeight: 700,
                        backgroundColor: `${color}15`,
                        color: color,
                        border: `1px solid ${color}35`
                      }}>
                        {lvlName.split(' · ')[1]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Strengths & Gaps */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '25px' }} className="print-avoid-break">
          {/* Key Strengths */}
          <div style={{ flex: 1, border: '1px solid #b9f6ca', borderLeft: '4px solid #10b981', borderRadius: '0 8px 8px 0', padding: '14px', backgroundColor: '#f1fbf4' }}>
            <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#1b5e20', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span>✓</span> Key Strengths (Top Practices)
            </div>
            {strengths.length > 0 ? (
              <ul style={{ paddingLeft: '14px', margin: 0, fontSize: '8.5pt', color: '#2e7d32', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {strengths.slice(0, 4).map((s, idx) => (
                  <li key={idx}>
                    <strong>{s.area} / {s.subArea}</strong>: Achieved L{s.level} in <em>{s.practice}</em>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#475569', fontSize: '8.5pt', margin: 0 }}>No practices met the Supervised (L3) threshold.</p>
            )}
          </div>

          {/* Priority Gaps */}
          <div style={{ flex: 1, border: '1px solid #ffcdd2', borderLeft: '4px solid #d32f2f', borderRadius: '0 8px 8px 0', padding: '14px', backgroundColor: '#ffebee' }}>
            <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#c62828', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span>⚠</span> Priority Gaps (Needs Attention)
            </div>
            {gaps.length > 0 ? (
              <ul style={{ paddingLeft: '14px', margin: 0, fontSize: '8.5pt', color: '#c62828', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {gaps.slice(0, 4).map((g, idx) => (
                  <li key={idx}>
                    <strong>{g.area} / {g.subArea}</strong>: Currently at L{g.level} for <em>{g.practice}</em>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#475569', fontSize: '8.5pt', margin: 0 }}>No critical gaps identified.</p>
            )}
          </div>
        </div>

        {/* Detailed Remarks section - Forced page break before this to make it look clean */}
        {assessment.remarks && (
          <div style={{ pageBreakBefore: 'always', paddingTop: '15px' }}>
            <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '6px', marginBottom: '15px' }}>
              <h2 style={{ fontSize: '14pt', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                AI Agent Capability Assessment &amp; Recommendations
              </h2>
            </div>
            <div style={{ fontSize: '9.5pt', lineHeight: 1.6, color: '#334155' }} className="print-remarks-container">
              {renderMarkdown(assessment.remarks)}
            </div>
          </div>
        )}
      </div>

      {/* ─── Header ─── */}
      <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2 d-print-none">
        <div>
          <Link href={user?.role === 'admin' || user?.email === 'admin@sdlc.com' ? '/admin' : '/dashboard'} style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }} className="d-print-none">
            ← Back to {user?.role === 'admin' || user?.email === 'admin@sdlc.com' ? 'Admin Console' : 'Dashboard'}
          </Link>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--text-primary)' }}>
            {assessment.projectName}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: '4px 0 0', fontFamily: 'var(--font-mono)' }}>
            Audited {new Date(assessment.createdAt).toLocaleDateString(undefined, {
              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <div className="d-flex gap-2 d-print-none">
          <button
            onClick={() => window.print()}
            className="btn-premium-outline"
            style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
            title="Print Report"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print
          </button>
          
          <button
            onClick={exportToPDF}
            className="btn-premium-outline"
            style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
            title="Export to PDF"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 18 15 15" />
            </svg>
            PDF
          </button>

          <button
            onClick={exportToMarkdown}
            className="btn-premium"
            style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
            title="Export AI Feedback to Markdown"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            Markdown
          </button>
        </div>
      </div>

      {/* ─── Pentagon Diagram Map ─── */}
      <div className="mb-4 d-print-none-graphic" style={{ display: 'flex', justifyContent: 'center', padding: '0', overflow: 'hidden' }}>
        <PentagonDiagram
          overallScore={avgLevel}
          categoryScores={categoryScores}
          selectedDomain={selectedDomain}
          onNodeClick={(name) => {
            setSelectedDomain(prev => prev === name ? null : name);
          }}
        />
      </div>

      {/* ─── Maturity Breakdown & Insights Dashboard ─── */}
      <div ref={dashboardRef} className="d-print-none" style={{ scrollMarginTop: '84px' }}>
        {assessment && questions.length > 0 && (() => {
        const NODE_COLORS = {
          Architecture: '#ec4899',
          Requirements: '#6366f1',
          Development: '#06b6d4',
          Deployment: '#f59e0b',
          Testing: '#10b981'
        };

        // Compute active data — domain-filtered or overall
        const activeQs   = selectedDomain ? questions.filter(q => q.area === selectedDomain) : questions;
        const totalQs    = activeQs.length;
        const activeDist = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let activeToolCovered = 0;
        const activeToolSet   = new Set();
        const activeStrengths = [];
        const activeGaps      = [];

        activeQs.forEach(q => {
          const ans   = assessment.answers?.[q.id] || assessment.answers?.[String(q.id)];
          const level = ans?.level != null ? parseInt(ans.level) : 0;
          activeDist[level]++;
          const hasTools = ans && (
            (Array.isArray(ans.toolsUsed) && ans.toolsUsed.filter(Boolean).length > 0) ||
            (typeof ans.toolsUsed === 'string' && ans.toolsUsed.trim() !== '')
          );
          if (hasTools) {
            activeToolCovered++;
            const tools = Array.isArray(ans.toolsUsed)
              ? ans.toolsUsed.filter(Boolean)
              : [ans.toolsUsed.trim()];
            tools.forEach(t => activeToolSet.add(t));
          }
          const item = { area: q.area, subArea: q.subArea, practice: q.practice, level };
          if (level >= 3) activeStrengths.push(item);
          if (level <= 1) activeGaps.push(item);
        });
        activeStrengths.sort((a, b) => b.level - a.level);
        activeGaps.sort((a, b) => a.level - b.level);

        const activeToolPct   = totalQs > 0 ? Math.round((activeToolCovered / totalQs) * 100) : 0;
        const activeUniqueTools = Array.from(activeToolSet);
        const domainColor     = selectedDomain ? (NODE_COLORS[selectedDomain] || '#06b6d4') : null;

        const distColors = { 0: '#94a3b8', 1: '#f59e0b', 2: '#06b6d4', 3: '#6366f1', 4: '#10b981', 5: '#d946ef' };
        const levelNames = { 0: 'Traditional', 1: 'Assisted', 2: 'Delegated', 3: 'Supervised', 4: 'Autonomous', 5: 'Agentic' };

        return (
          <div className="d-flex flex-column gap-4 mb-4" style={{ animation: 'fadeInDown 0.22s ease' }} key={selectedDomain || 'overall'}>

            {/* Filter badge row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minHeight: '28px' }}>
              {selectedDomain ? (
                <>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Showing:</span>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    fontSize: '0.8rem', fontWeight: 700,
                    background: `${domainColor}1a`,
                    color: domainColor,
                    border: `1px solid ${domainColor}55`,
                    borderRadius: '20px',
                    padding: '3px 12px',
                    letterSpacing: '0.03em'
                  }}>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: domainColor, display: 'inline-block', boxShadow: `0 0 5px ${domainColor}` }} />
                    {selectedDomain}
                  </span>
                  <button
                    onClick={() => setSelectedDomain(null)}
                    title="Reset to overall"
                    style={{
                      background: 'none', border: '1px solid var(--border-subtle)',
                      borderRadius: '20px', cursor: 'pointer',
                      color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600,
                      padding: '2px 10px', lineHeight: 1.4,
                      transition: 'color 0.15s, border-color 0.15s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--text-secondary)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                  >
                    ✕ Reset
                  </button>
                </>
              ) : (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Overall · All domains · Click a node to filter
                </span>
              )}
            </div>

            {/* Row 1: AI Tool Integration & Practice Level Distribution */}
            <div className="row g-4">
              {/* AI Tool Integration & Adoption */}
              <div className="col-lg-6 col-12">
                <div className="glass-panel h-100" style={{ padding: '24px' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '16px' }}>
                    AI Tool Integration &amp; Adoption
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tool Coverage</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: getPercentageColor(activeToolPct), margin: '4px 0' }}>{activeToolPct}%</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{activeToolCovered} of {totalQs} tasks</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tool Diversity</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: domainColor || 'var(--brand-accent, #06b6d4)', margin: '4px 0' }}>{activeUniqueTools.length}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Unique tools active</div>
                      </div>
                    </div>
                  </div>
                  {activeUniqueTools.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Audited Tools List
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {activeUniqueTools.map((t, idx) => (
                          <span key={idx} style={{
                            fontSize: '0.75rem', padding: '4px 10px', borderRadius: '6px',
                            background: domainColor ? `${domainColor}18` : 'rgba(46,160,67,0.12)',
                            color: domainColor || 'var(--green-bright)',
                            border: `1px solid ${domainColor ? domainColor + '44' : 'rgba(46,160,67,0.25)'}`,
                            fontWeight: 600
                          }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeUniqueTools.length === 0 && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>No tools recorded{selectedDomain ? ' for this domain' : ''}.</p>
                  )}
                </div>
              </div>

              {/* Practice Level Distribution */}
              <div className="col-lg-6 col-12">
                <div className="glass-panel h-100" style={{ padding: '24px' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '14px' }}>
                    Practice Level Distribution
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[5, 4, 3, 2, 1, 0].map(lvl => {
                      const count = activeDist[lvl];
                      const percentage = totalQs > 0 ? Math.round((count / totalQs) * 100) : 0;
                      return (
                        <div key={lvl} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ display: 'inline-block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', width: '90px', textAlign: 'right' }}>
                            {levelNames[lvl]}
                          </span>
                          <div className="d-print-none" style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${percentage}%`, height: '100%', background: distColors[lvl], borderRadius: '4px', transition: 'width 0.5s ease-out' }} />
                          </div>
                          <span style={{ display: 'inline-block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', width: '70px', textAlign: 'left' }}>
                            {count} ({percentage}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Key Strengths & Priority Gaps */}
            <div className="row g-4">
              {/* Key Strengths */}
              <div className="col-lg-6 col-12">
                <div className="glass-panel h-100" style={{ padding: '24px' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--green-bright)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Key Strengths
                  </div>
                  {activeStrengths.length > 0 ? (
                    <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {activeStrengths.slice(0, 5).map((s, idx) => (
                        <li key={idx}>
                          <strong>[{s.area} / {s.subArea}]</strong> Achieved <strong>L{s.level}</strong> in <em>{s.practice}</em>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                      No practices met the Supervised (L3) threshold{selectedDomain ? ` in ${selectedDomain}` : ''}.
                    </p>
                  )}
                </div>
              </div>

              {/* Priority Gaps */}
              <div className="col-lg-6 col-12">
                <div className="glass-panel h-100" style={{ padding: '24px' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#da3633', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Priority Gaps
                  </div>
                  {activeGaps.length > 0 ? (
                    <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {activeGaps.slice(0, 5).map((g, idx) => (
                        <li key={idx}>
                          <strong>[{g.area} / {g.subArea}]</strong> Currently at <strong>L{g.level}</strong> for <em>{g.practice}</em>. Needs attention.
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                      No critical gaps identified{selectedDomain ? ` in ${selectedDomain}` : ''}.
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>
        );
      })()}
      </div>

      {/* ─── AI Remarks ─── */}
      <div className="glass-panel mb-4 d-print-none" style={{ padding: '28px' }}>
        <div className="d-flex align-items-center gap-2 mb-4 flex-wrap">
          <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>AI Agent Analysis</span>

        </div>

        {remarksError ? (
          <div className="alert alert-warning d-flex align-items-center gap-3">
            <span>⚠️ {remarksError}</span>
            <button onClick={() => { activeRemarksId.current = null; generateRemarks(); }}
              className="btn-premium-outline ms-auto" style={{ padding: '4px 14px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
              ↺ Retry
            </button>
          </div>
        ) : (assessment.remarks || generatingRemarks) ? (
          <div style={{ fontFamily: 'var(--font-sans)', lineHeight: 1.7 }}>
            {assessment.remarks && renderMarkdown(assessment.remarks)}
            {generatingRemarks && !assessment.remarks && (
              <div style={{ padding: '40px 0', textAlign: 'center' }}>
                <div className="spinner-border mb-3" role="status" style={{ color: 'var(--green-primary)', width: '2rem', height: '2rem' }} />
                <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: '0 0 4px' }}>
                  AI Agent is analysing your SDLC maturity…
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                  Generating a brief report for each domain. This takes around 20–40 seconds.
                </p>
              </div>
            )}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No AI analysis available for this assessment.</p>
        )}
      </div>

      {/* ─── Feedback ─── */}
      <div className="glass-panel d-print-none" style={{ padding: '28px' }}>
        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px' }}>Report Feedback</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
          Rate the quality of the AI analysis and recommendations.
        </p>

        {feedbackSubmitted ? (
          <div style={{ background: 'var(--green-glow-sm)', border: '1px solid rgba(46,160,67,0.2)', borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <div style={{ fontWeight: 700, color: 'var(--green-bright)', marginBottom: '10px' }}>✓ Feedback submitted</div>
            <div className="d-flex gap-1 mb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} style={{ fontSize: '1.4rem', color: i < rating ? '#f5a623' : 'var(--border-subtle)', transition: 'color 0.1s' }}>★</span>
              ))}
            </div>
            {comments && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', borderLeft: '2px solid var(--border-subtle)', paddingLeft: '12px', margin: 0 }}>
                "{comments}"
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit}>
            <div className="mb-4">
              <label className="form-label" style={{ display: 'block', marginBottom: '10px' }}>
                Rating <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>(click a star)</span>
              </label>
              <div className="d-flex gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHoveredStar(s)}
                    onMouseLeave={() => setHoveredStar(0)}
                    style={{
                      fontSize: '1.8rem',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0 3px',
                      lineHeight: 1,
                      color: s <= displayRating ? '#f5a623' : 'var(--border-subtle)',
                      transition: 'color 0.1s, transform 0.1s',
                      transform: s <= displayRating ? 'scale(1.15)' : 'scale(1)',
                    }}
                  >
                    ★
                  </button>
                ))}
                {rating > 0 && (
                  <span style={{ alignSelf: 'center', marginLeft: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
                  </span>
                )}
              </div>
            </div>
            <div className="mb-4">
              <label htmlFor="comments" className="form-label">Comments (optional)</label>
              <textarea
                id="comments" rows={3} className="form-control"
                placeholder="What could be improved in the analysis?"
                value={comments} onChange={e => setComments(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-premium" disabled={submittingFeedback || rating === 0}
              style={{ opacity: rating === 0 ? 0.5 : 1 }}>
              {submittingFeedback
                ? <><span className="spinner-border spinner-border-sm me-2" />Submitting…</>
                : 'Submit Feedback'}
            </button>
            {rating === 0 && <span style={{ marginLeft: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Select a rating to enable submit</span>}
          </form>
        )}
      </div>
    </div>
  );
}
