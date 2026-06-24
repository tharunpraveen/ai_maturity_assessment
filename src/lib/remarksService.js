import { getSettings, getQuestions } from './db';

// ──────────────────────────────────────────────────────────────────
// Local Expert Rule-based generator (fallback/offline)
// ──────────────────────────────────────────────────────────────────
function generateExpertRemarks(scores, answers, questions) {
  const areaMaturities = {};
  let totalScore = 0;
  let numAreas = 0;

  const levelNames = {
    0: "L0: Traditional",
    1: "L1: Assisted / Tool",
    2: "L2: Delegated / Assistant",
    3: "L3: Supervised Agent",
    4: "L4: Autonomous Workforce",
    5: "L5: Agentic Enterprise"
  };

  for (const area in scores) {
    const score = scores[area];
    totalScore += score;
    numAreas++;
    let classification = "L0: Traditional";
    if (score >= 4.5) classification = "L5: Agentic Enterprise";
    else if (score >= 3.5) classification = "L4: Autonomous Workforce";
    else if (score >= 2.5) classification = "L3: Supervised Agent";
    else if (score >= 1.5) classification = "L2: Delegated / Assistant";
    else if (score >= 0.5) classification = "L1: Assisted / Tool";
    areaMaturities[area] = { score: score.toFixed(1), classification };
  }

  const overallAvg = numAreas > 0 ? (totalScore / numAreas) : 0;
  let overallClass = "L0: Traditional";
  if (overallAvg >= 4.5) overallClass = "L5: Agentic Enterprise";
  else if (overallAvg >= 3.5) overallClass = "L4: Autonomous Workforce";
  else if (overallAvg >= 2.5) overallClass = "L3: Supervised Agent";
  else if (overallAvg >= 1.5) overallClass = "L2: Delegated / Assistant";
  else if (overallAvg >= 0.5) overallClass = "L1: Assisted / Tool";

  const strengths = [];
  const gaps = [];
  const toolsUsedList = new Set();
  const commentsList = [];

  for (const qId in answers) {
    const ans = answers[qId];
    const q = questions.find(question => question.id === parseInt(qId));
    if (q) {
      if (ans.toolsUsed && Array.isArray(ans.toolsUsed)) {
        ans.toolsUsed.forEach(t => { if (t) toolsUsedList.add(t); });
      } else if (ans.toolsUsed && typeof ans.toolsUsed === 'string' && ans.toolsUsed.trim()) {
        toolsUsedList.add(ans.toolsUsed.trim());
      }
      if (ans.practiceDescription && ans.practiceDescription.trim()) {
        commentsList.push(`- **[${q.area} / ${q.subArea || q.practice}]**: "${ans.practiceDescription.trim()}"`);
      }
      const level = parseInt(ans.level) || 0;
      if (level >= 3) {
        strengths.push({ area: q.area, subArea: q.subArea, practice: q.practice, level: levelNames[level] });
      } else if (level <= 1) {
        gaps.push({ area: q.area, subArea: q.subArea, practice: q.practice, level: levelNames[level] });
      }
    }
  }

  let md = `### 🤖 AI Agent Audit Report: SDLC Maturity Analysis\n\n**Overall Maturity Rating:** \`${overallClass}\` (Average Score: \`${overallAvg.toFixed(2)}/5.0\`)\n\n---\n\n#### 📊 Maturity Matrix by SDLC Lifecycle Stage:\n`;

  for (const area in areaMaturities) {
    const data = areaMaturities[area];
    md += `- **${area}**: Score \`${data.score}/5.0\` — *${data.classification}*\n`;
  }

  md += `\n---\n\n#### 🌟 Key Capabilities & Strengths (Rated L3 or Above):\n`;
  if (strengths.length > 0) {
    strengths.slice(0, 4).forEach(s => {
      md += `- **[${s.area} / ${s.subArea}]** Achieved **${s.level}** in *${s.practice}*.\n`;
    });
  } else {
    md += `- *No areas currently meet the Supervised Agent (L3) threshold.*\n`;
  }

  md += `\n---\n\n#### ⚠️ Significant Maturity Gaps (Rated L1 or Below):\n`;
  if (gaps.length > 0) {
    gaps.slice(0, 4).forEach(g => {
      md += `- **[${g.area} / ${g.subArea}]** Currently at **${g.level}** for *${g.practice}*. Needs structural orchestration.\n`;
    });
  } else {
    md += `- *No critical gaps identified! All capability streams show assisted/delegated operations or higher.*\n`;
  }

  md += `\n---\n\n#### 🛠️ AI Tools Inventory Audited:\n`;
  if (toolsUsedList.size > 0) {
    md += `Integrated Tools: ${Array.from(toolsUsedList).map(t => `\`${t}\``).join(', ')}\n`;
  } else {
    md += `*No AI tools declared during assessment.*\n`;
  }

  if (commentsList.length > 0) {
    md += `\n---\n\n#### 📝 User-Provided Practice Descriptions:\n`;
    commentsList.forEach(c => {
      md += `${c}\n`;
    });
  }

  md += `\n---\n\n#### 📝 Strategic Engineering Action Plan:\n`;
  for (const area in scores) {
    const score = scores[area];
    if (score < 2) {
      if (area === 'Requirements') {
        md += `1. **Requirements Modernization**: Transition from manual backlog drafting to **L2/L3 Agentic Decomposition**. Start utilizing AI for processing meeting transcripts directly into structured user stories with pre-written acceptance criteria.\n`;
      } else if (area === 'Architecture') {
        md += `2. **Architecture Governance**: Adopt automated **Drift Detection in PRs**. Configure agents to read your codebase structure and automatically cross-reference changes against design compliance maps.\n`;
      } else if (area === 'Development') {
        md += `3. **Development Acceleration**: Move beyond simple autocomplete (L1) toward **Agentic Code Review & Pull Request generation** (L2/L3). Integrate agents into your IDE using MCP (Model Context Protocol).\n`;
      } else if (area === 'Testing') {
        md += `4. **Testing Orchestration**: Introduce **Agent-generated Test Suites**. Integrate scripts that autonomously mock edge-cases and schema definitions.\n`;
      } else if (area === 'Deployment') {
        md += `5. **Deployment Autonomy**: Set up automated **RCA** and **Release Note Generation** from commit logs. Allow pipeline agents to classify build errors and suggest code fixes directly in CI.\n`;
      }
    }
  }

  if (overallAvg >= 3.0) {
    md += `\n**Direct Agent Remark:** Your organization shows high-tier AI maturity. The next step is scaling to L4 (Autonomous Workforces) by establishing multi-agent orchestrators (e.g. CrewAI, LangGraph) with automated rollbacks and safety guardrails.\n`;
  } else {
    md += `\n**Direct Agent Remark:** Your organization is transitioning from **Assisted (L1)** to **Delegated (L2)** operations. Focus on integrating agent steps directly into the CI/CD pipeline to automate code auditing and test script creation.\n`;
  }

  return md;
}

// ──────────────────────────────────────────────────────────────────
// Stream parsing helper utilities
// ──────────────────────────────────────────────────────────────────

function streamFromString(str) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(str));
      controller.close();
    }
  });
}

function iteratorToStream(iterator) {
  return new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await iterator.next();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(new TextEncoder().encode(value));
        }
      } catch (err) {
        controller.error(err);
      }
    }
  });
}

async function* streamOllama(ollamaRes) {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of ollamaRes.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (line.trim()) {
        try {
          const json = JSON.parse(line);
          if (json.response) {
            yield json.response;
          }
        } catch (e) {
          console.error('Failed to parse Ollama JSON line:', e.message);
        }
      }
    }
  }
}

async function* streamOpenAI(openaiRes) {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of openaiRes.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('data: ')) {
        const dataStr = trimmed.slice(6);
        if (dataStr === '[DONE]') break;
        try {
          const json = JSON.parse(dataStr);
          const content = json.choices?.[0]?.delta?.content;
          if (content) {
            yield content;
          }
        } catch (e) {
          // ignore parsing errors on comments/partial lines
        }
      }
    }
  }
}

async function* streamGemini(geminiRes) {
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of geminiRes.body) {
    buffer += decoder.decode(chunk, { stream: true });
    
    let braceCount = 0;
    let startIdx = -1;
    for (let i = 0; i < buffer.length; i++) {
      if (buffer[i] === '{') {
        if (braceCount === 0) startIdx = i;
        braceCount++;
      } else if (buffer[i] === '}') {
        braceCount--;
        if (braceCount === 0 && startIdx !== -1) {
          const objStr = buffer.slice(startIdx, i + 1);
          try {
            const json = JSON.parse(objStr);
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) yield text;
          } catch (e) {
            // ignore partial json parsing error
          }
          buffer = buffer.slice(i + 1);
          i = -1; // restart loop on new buffer
          startIdx = -1;
        }
      }
    }
  }
}

// ──────────────────────────────────────────────────────────────────
// Core Remarks Generation Service
// ──────────────────────────────────────────────────────────────────
export async function generateRemarks(scores, answers) {
  // Load questions and settings from MySQL
  const [questions, settings] = await Promise.all([getQuestions(), getSettings()]);
  const expertRemarks = generateExpertRemarks(scores, answers, questions);
  let lastError = '';

  // Build a SHORT, per-area prompt for Llama incorporating comments and tool details
  let areaContext = '';
  for (const area of ['Requirements', 'Architecture', 'Development', 'Testing', 'Deployment']) {
    areaContext += `### ${area} (Score: ${(scores[area] || 0).toFixed(1)}/5)\n`;
    const areaQs = questions.filter(q => q.area === area);
    let detailsCount = 0;
    areaQs.forEach(q => {
      const ans = answers[q.id] || answers[String(q.id)];
      if (ans && ans.level !== null) {
        const tools = ans.toolsUsed && ans.toolsUsed.length > 0 ? `, Tools: ${ans.toolsUsed.join(', ')}` : '';
        const desc = ans.practiceDescription ? `\n   - User comment: "${ans.practiceDescription}"` : '';
        if (ans.practiceDescription || (ans.toolsUsed && ans.toolsUsed.length > 0) || ans.level > 0) {
          areaContext += `- [${q.subArea}] Practice: "${q.practice}" (Level L${ans.level}${tools})${desc}\n`;
          detailsCount++;
        }
      }
    });
    if (detailsCount === 0) {
      areaContext += `No specific AI practices reported.\n`;
    }
    areaContext += `\n`;
  }

  const systemPrompt = `You are a senior SDLC DevOps and AI Maturity Auditor. 
Your task is to analyze an organization's AI adoption across 5 SDLC stages: Requirements, Architecture, Development, Testing, and Deployment.

Below is the audited data, including scores (0-5 scale), specific tool stacks, and user comments/constraints:

---
${areaContext}
---

Write exactly 4 concise, highly contextual bullet points for each of the 5 areas. Do not include introductory or concluding text.

GUARDRAILS & RULES:
- Missing Data: If an area has missing, partial, or ambiguous data, acknowledge the gap and provide foundational advice to establish a baseline before suggesting advanced tools.
- Real Tools Only: Do NOT hallucinate tools. Only recommend verifiable, real-world AI tools, frameworks, or SDKs that currently exist.
- No Skipping Levels: When recommending improvements, strictly target the NEXT logical maturity level (L+1). Do not skip levels (e.g., do not suggest an L4 autonomous workflow if they are currently at L1).

For each area, you MUST cover these four elements as bullet points:
1. Maturity & Casing Audit: State the current level and assess if their declared tools match their claimed maturity level.
2. Technology Suggestion: Recommend a specific technical tool, SDK, or model integration (e.g., LangGraph, Ollama, MCP servers) that will help them transition strictly to the next level (L+1), considering user-provided comments and constraints.
3. Process & Workflow Suggestion: Suggest a process, methodology, or governance rule to integrate this technology into their daily workflow.
4. Implementation Roadmap: Provide a brief, actionable first step or pilot strategy for implementing the suggested technology and process.

Format the output strictly as follows:
## Requirements
- **Maturity Audit:** [Point 1]
- **Tech Suggestion:** [Point 2]
- **Process Suggestion:** [Point 3]
- **Roadmap:** [Point 4]

## Architecture
- **Maturity Audit:** [Point 1]
- **Tech Suggestion:** [Point 2]
- **Process Suggestion:** [Point 3]
- **Roadmap:** [Point 4]

## Development
- **Maturity Audit:** [Point 1]
- **Tech Suggestion:** [Point 2]
- **Process Suggestion:** [Point 3]
- **Roadmap:** [Point 4]

## Testing
- **Maturity Audit:** [Point 1]
- **Tech Suggestion:** [Point 2]
- **Process Suggestion:** [Point 3]
- **Roadmap:** [Point 4]

## Deployment
- **Maturity Audit:** [Point 1]
- **Tech Suggestion:** [Point 2]
- **Process Suggestion:** [Point 3]
- **Roadmap:** [Point 4]`;

  // ── Determine active provider from settings ──
  const ollamaUrl   = settings.ollamaUrl   || process.env.OLLAMA_URL   || 'http://localhost:11434';
  const ollamaModel = settings.ollamaModel  || process.env.OLLAMA_MODEL || 'llama3';
  const activeProvider = settings.activeAIProvider || 'ollama';

  // ── 1. EXPERT mode: return immediately wrapped in a stream ──
  if (activeProvider === 'expert') {
    console.log('[Remarks] Expert (rule-based) mode selected — streaming offline expert content');
    return {
      stream: streamFromString(expertRemarks),
      provider: 'expert'
    };
  }

  // ── 2. Validate API key is present for cloud providers ──
  if (activeProvider === 'openai' && !settings.apiKeys?.openai?.trim()) {
    console.warn('[Remarks] OpenAI selected but API key is not configured');
    throw new Error('OpenAI API key is not configured. Please add it in Admin → AI Configuration → API Keys, then save settings.');
  }
  if (activeProvider === 'gemini' && !settings.apiKeys?.gemini?.trim()) {
    console.warn('[Remarks] Gemini selected but API key is not configured');
    throw new Error('Google Gemini API key is not configured. Please add it in Admin → AI Configuration → API Keys, then save settings.');
  }

  // ── 3a. OLLAMA (Local LLM) ─────────────────────────────────────────────
  if (activeProvider === 'ollama') {
    try {
      console.log(`[Remarks] Calling Ollama at ${ollamaUrl} (model: ${ollamaModel})…`);
      const ollamaRes = await fetch(`${ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          prompt: systemPrompt,
          stream: true,
          options: { temperature: 0.2, num_predict: 1000 }
        }),
        signal: AbortSignal.timeout(120000)
      });
      if (ollamaRes.ok) {
        return {
          stream: iteratorToStream(streamOllama(ollamaRes)),
          provider: `ollama-${ollamaModel}`
        };
      } else {
        const statusText = await ollamaRes.text().catch(() => '');
        console.warn(`[Remarks] Ollama HTTP ${ollamaRes.status}: ${statusText}`);
        throw new Error(`Ollama HTTP ${ollamaRes.status}: ${statusText || 'Unknown error'}`);
      }
    } catch (e) {
      console.error('[Remarks] Ollama unreachable —', e.message);
      throw new Error(`Ollama connection failed: ${e.message}`);
    }
  }

  // ── 3b. OPENAI ─────────────────────────────────────────────────────────
  if (activeProvider === 'openai') {
    try {
      console.log('[Remarks] Calling OpenAI (gpt-4-turbo)…');
      const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKeys.openai}`
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo',
          messages: [{ role: 'user', content: systemPrompt }],
          temperature: 0.2,
          max_tokens: 1000,
          stream: true
        }),
        signal: AbortSignal.timeout(30000)
      });
      if (openaiRes.ok) {
        return {
          stream: iteratorToStream(streamOpenAI(openaiRes)),
          provider: 'openai-gpt4'
        };
      } else {
        const err = await openaiRes.text();
        console.warn(`[Remarks] OpenAI error ${openaiRes.status}: ${err}`);
        throw new Error(`OpenAI error ${openaiRes.status}: ${err}`);
      }
    } catch (e) {
      console.error('[Remarks] OpenAI call failed —', e.message);
      throw new Error(`OpenAI connection failed: ${e.message}`);
    }
  }

  // ── 3c. GEMINI ─────────────────────────────────────────────────────────
  if (activeProvider === 'gemini') {
    const geminiModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-3.5-flash'];
    let geminiRes = null;
    let selectedModel = '';
    
    for (const model of geminiModels) {
      try {
        console.log(`[Remarks] Calling Gemini (${model})…`);
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1/models/${model}:streamGenerateContent?key=${settings.apiKeys.gemini}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: systemPrompt }] }] }),
            signal: AbortSignal.timeout(30000)
          }
        );
        if (res.ok) {
          geminiRes = res;
          selectedModel = model;
          break;
        } else {
          const err = await res.text();
          console.warn(`[Remarks] Gemini (${model}) failed with status ${res.status}: ${err}`);
          lastError = `Gemini (${model}) error ${res.status}: ${err}`;
        }
      } catch (e) {
        console.warn(`[Remarks] Gemini (${model}) call failed —`, e.message);
        lastError = `Gemini (${model}) connection failed: ${e.message}`;
      }
    }

    if (geminiRes) {
      return {
        stream: iteratorToStream(streamGemini(geminiRes)),
        provider: selectedModel
      };
    } else {
      throw new Error(`Gemini connection failed: ${lastError}`);
    }
  }

  throw new Error(`Unknown active AI provider: ${activeProvider}`);
}
