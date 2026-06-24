# SDLC AI Maturity: Admin & Portfolio Governance Metrics

This document details the portfolio-level governance metrics used throughout the Admin Dashboard tab of the application, including their business utility, formulas, and data calculation logic.

---

## 1. Unit AI Maturity Index
* **Objective:** Represents the overall weighted AI capability maturity level of the entire software unit.
* **Why it's useful:** Gives the Unit Head a single high-level governance number to track software unit readiness and report to C-level executives. By using the *latest audit* of each project, it prevents projects with high audit frequencies from skewing the unit average.
* **Formula:**
  \[\text{Average Unit Score (\%)} = \frac{1}{N} \sum_{i=1}^{N} \text{Latest Overall Score}(P_i)\]
  \[\text{Unit Maturity Level} = \text{Math.round}\left( \frac{\text{Average Unit Score}}{20} \right)\]
  *(Where \(N\) is the number of active projects, and dividing by 20 maps the percentage score (0–100%) to the level scale (L0–L5).)*
* **Code Implementation:**
  ```javascript
  const unitMaturityScore = totalUniqueProjects > 0
    ? Math.round(latestAssessments.reduce((sum, a) => sum + (a.overallScore || 0), 0) / totalUniqueProjects)
    : 0;
  const unitMaturityLevel = Math.round(unitMaturityScore / 20); // Mapped to L0 - L5
  ```

---

## 2. Portfolio Tool Coverage
* **Objective:** The average percentage of SDLC engineering tasks assisted or automated using AI tools across all projects.
* **Why it's useful:** Measures developer tool adoption. A high maturity score with low tool coverage means teams understand AI theoretically but aren't actually using it in their daily tasks.
* **Formula:**
  \[\text{Project Coverage}(P_i) = \left( \frac{\text{Number of Tasks with Tool(s)}}{\text{Total Answered Tasks}} \right) \times 100\]
  \[\text{Portfolio Tool Coverage (\%)} = \frac{1}{N} \sum_{i=1}^{N} \text{Project Coverage}(P_i)\]
* **Code Implementation:**
  ```javascript
  const covered = answeredQ.filter(a => a.toolsUsed && a.toolsUsed.length > 0).length;
  // Averaged across latest project audits
  ```

---

## 3. Compliance & Security Gate Rate
* **Objective:** The percentage of projects that have successfully adopted AI governance checks and secure scanning practices.
* **Why it's useful:** Protects the software unit from code leaks, licensing issues, and vulnerabilities. It ensures that teams aren't just coding fast, but coding safely.
* **Formula:**
  \[\text{Compliance Gate Rate (\%)} = \left( \frac{\text{Number of Projects with } (\text{Level}(Q_9) \ge 3 \text{ AND } \text{Level}(Q_{14}) \ge 3)}{N} \right) \times 100\]
  *(Where Question 9 represents architecture compliance and Question 14 represents security scanning).*
* **Code Implementation:**
  ```javascript
  const q9Level = parseInt(ans['9']?.level) || 0;
  const q14Level = parseInt(ans['14']?.level) || 0;
  if (q9Level >= 3 && q14Level >= 3) { compliantProjectsCount++; }
  ```

---

## 4. Improvement Velocity
* **Objective:** The average percentage point growth in AI maturity from the first (baseline) audit to the latest audit.
* **Why it's useful:** Directly proves the Return on Investment (ROI) of training programs, hackathons, and software licenses. If this velocity is stagnant, the unit's AI strategy needs adjustment.
* **Formula:**
  \[\Delta \text{Score}(P_i) = \text{Latest Overall Score}(P_i) - \text{Baseline Overall Score}(P_i)\]
  \[\text{Unit Improvement Velocity (\%)} = \frac{1}{M} \sum_{i=1}^{M} \Delta \text{Score}(P_i)\]
  *(Where \(M\) is the number of projects with at least 2 audits).*
* **Code Implementation:**
  ```javascript
  const growth = latest.overallScore - baseline.overallScore;
  // Averaged across projects where baseline.id !== latest.id
  ```

---

## 5. SDLC Domain Maturity
* **Objective:** The breakdown of capability levels across the 5 core stages of the software engineering lifecycle (Requirements, Architecture, Development, Testing, Deployment).
* **Why it's useful:** Pinpoints bottlenecks. If Development is L4 but Testing is L0, the admin knows to divert engineering resources and tool budgeting to testing automation rather than writing code.
* **Formula:**
  \[\text{Domain Level}_D = \text{Math.round}\left( \frac{1}{N} \sum_{i=1}^{N} \text{Domain Score}_D(P_i) \right)\]
* **Code Implementation:**
  ```javascript
  const domainAvg = domainTotals[domain] / totalUniqueProjects;
  const roundedLevelLabel = Math.round(domainAvg); // Rendered as L0, L1, L2...
  ```

---

## 6. Standardised Tool Adoption
* **Objective:** A ranked breakdown of which AI tools (e.g. GitHub Copilot, Cursor, ChatGPT) are used in the unit, and by how many projects.
* **Why it's useful:** Enables **license consolidation** and **cost optimization**. If the admin sees that different teams are purchasing multiple tools individually, they can negotiate a single bulk enterprise contract and block unapproved/unsecured external APIs.
* **Formula:**
  \[\text{Tool Penetration Rate (\%)} = \left( \frac{\text{Unique Projects using Tool } T}{N} \right) \times 100\]
