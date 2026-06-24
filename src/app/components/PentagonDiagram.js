'use client';

import { useMemo, useState } from 'react';

const LEVEL_LABELS = {
  0: 'Traditional',
  1: 'Assisted',
  2: 'Delegated',
  3: 'Supervised',
  4: 'Autonomous',
  5: 'Agentic'
};

const LEVEL_GRADIENTS = {
  0: 'linear-gradient(135deg, #708090 0%, #4f5d6b 100%)', // Traditional: Slate grey
  1: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', // Assisted: Warm Amber
  2: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', // Delegated: Cool Cyan
  3: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', // Supervised: Indigo Blue
  4: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Autonomous: Emerald Green
  5: 'linear-gradient(135deg, #d946ef 0%, #a855f7 100%)'  // Agentic: Futuristic Magenta/Purple
};

const LEVEL_COLORS = {
  0: '#5c6b73',
  1: '#d97706',
  2: '#0891b2',
  3: '#4f46e5',
  4: '#059669',
  5: '#a855f7'
};

export default function PentagonDiagram({ overallScore, categoryScores, onNodeClick, selectedDomain }) {
  const [hoveredNode, setHoveredNode] = useState(null);
  const scoreVal = overallScore != null ? overallScore : 0;

  const nodeData = useMemo(() => {
    return [
      { id: 'architecture', name: 'Architecture', top: '11.5%', left: '50%', color: '#ec4899' },
      { id: 'requirements', name: 'Requirements', top: '36%', left: '15.5%', color: '#6366f1' },
      { id: 'development', name: 'Development', top: '36%', left: '84.5%', color: '#06b6d4' },
      { id: 'deployment', name: 'Deployment', top: '76%', left: '28.5%', color: '#f59e0b' },
      { id: 'testing', name: 'Testing', top: '76%', left: '71.5%', color: '#10b981' }
    ];
  }, []);

  const flakeData = useMemo(() => {
    return [
      { style: { top: '14%', left: '28%', transform: 'rotate(-50deg)' } },
      { style: { top: '14%', right: '26%', transform: 'rotate(50deg)' } },
      { style: { top: '30%', left: '16%', transform: 'rotate(70deg)' } },
      { style: { top: '30%', right: '14%', transform: 'rotate(-70deg)' } },
      { style: { top: '55%', left: '12%', transform: 'rotate(30deg)' } },
      { style: { top: '55%', right: '10%', transform: 'rotate(-30deg)' } },
      { style: { top: '75%', left: '32%', transform: 'rotate(-20deg)' } },
      { style: { top: '75%', right: '30%', transform: 'rotate(20deg)' } },
      { style: { top: '68%', left: '45%', transform: 'rotate(0deg)' } }
    ];
  }, []);

  const overallLvl = Math.round(scoreVal);
  const numActiveFlakes = Math.round((overallLvl / 5) * 9);

  return (
    <div className="pentagon-container-wrap">
      <div className="pentagon-container">
        {/* SVG lines connecting nodes */}
        <div className="pentagon-lines-container">
          <svg viewBox="0 0 700 700" preserveAspectRatio="xMidYMid meet">
            {/* Pentagon outer edges */}
            <path className="pentagon-line-outer" d="M 350 80 L 590 250 L 500 530 L 200 530 L 110 250 Z" />

            {/* Inner connecting lines (all nodes connected) */}
            <line className="pentagon-line" x1="350" y1="80" x2="110" y2="250" />
            <line className="pentagon-line" x1="350" y1="80" x2="590" y2="250" />
            <line className="pentagon-line" x1="350" y1="80" x2="200" y2="530" />
            <line className="pentagon-line" x1="350" y1="80" x2="500" y2="530" />
            <line className="pentagon-line" x1="110" y1="250" x2="590" y2="250" />
            <line className="pentagon-line" x1="110" y1="250" x2="500" y2="530" />
            <line className="pentagon-line" x1="590" y1="250" x2="200" y2="530" />
            <line className="pentagon-line" x1="200" y1="530" x2="500" y2="530" />
          </svg>
        </div>

        {/* Progress indicators on lines */}
        {flakeData.map((flake, idx) => {
          const isActive = idx < numActiveFlakes;
          return (
            <div
              key={idx}
              className="pentagon-line-progress"
              style={{
                ...flake.style,
                background: isActive ? LEVEL_GRADIENTS[overallLvl] : 'linear-gradient(90deg, #3a5a6a, #2d4a58)',
                boxShadow: isActive ? `0 0 8px ${LEVEL_COLORS[overallLvl]}` : 'none'
              }}
            />
          );
        })}

        {/* Nodes */}
        {nodeData.map((node) => {
          const score = categoryScores ? categoryScores[node.name] : null;
          const hasScore = score !== undefined && score !== null;
          const roundedLvl = hasScore ? Math.round(score) : 0;
          const isSelected = selectedDomain === node.name;
          const isHovered = hoveredNode === node.id;

          return (
            <div
              key={node.id}
              className="pentagon-floating"
              style={{
                position: 'absolute',
                top: node.top,
                left: node.left,
                width: '86px',
                height: '86px',
                animationDelay: node.id === 'requirements' ? '-1s' : node.id === 'development' ? '-2s' : node.id === 'deployment' ? '-3s' : node.id === 'testing' ? '-0.5s' : '0s',
                zIndex: 5,
              }}
            >
              <div
                className={`pentagon-node pentagon-node-${node.id}`}
                style={{
                  position: 'relative',
                  top: 0,
                  left: 0,
                  '--node-accent': node.color,
                  cursor: onNodeClick ? 'pointer' : 'default',
                  outline: isSelected
                    ? `2.5px solid ${node.color}`
                    : isHovered
                    ? `2px solid ${node.color}99`
                    : 'none',
                  outlineOffset: '4px',
                  transform: 'scale(1)',
                  transition: 'outline 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease',
                  boxShadow: isSelected
                    ? `0 0 20px ${node.color}55`
                    : isHovered
                    ? `0 0 12px ${node.color}33`
                    : undefined,
                }}
                onClick={() => onNodeClick && onNodeClick(node.name)}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <div className="pentagon-node-shine"></div>
                <span className="pentagon-node-title">{node.name}</span>
                <span className="pentagon-node-level" style={{ color: LEVEL_COLORS[roundedLvl] }}>
                  {hasScore ? `L${roundedLvl}` : 'N/A'}
                </span>
                <span className="pentagon-node-subtitle" style={{ color: 'var(--text-muted)' }}>
                  {hasScore ? LEVEL_LABELS[roundedLvl] : '—'}
                </span>
              </div>
            </div>
          );
        })}

        {/* Center Score */}
        <div className="pentagon-center-score">
          <span className="pentagon-score-value" style={{
            background: LEVEL_GRADIENTS[overallLvl],
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block'
          }}>
            L{overallLvl}
          </span>
          <span className="pentagon-score-label" style={{ color: LEVEL_COLORS[overallLvl] }}>
            {LEVEL_LABELS[overallLvl]}
          </span>
        </div>
      </div>
    </div>
  );
}

