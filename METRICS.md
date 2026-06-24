# SDLC AI Maturity Assessment Metrics

This document details all capability metrics used throughout the SDLC AI Maturity Assessment Dashboard and Report pages, including their definitions and exact calculations.

---

## 1. Overall Maturity Level
* **Description:** Represents the average AI capability level of the audited engineering team across all lifecycle stages.
* **Format:** `LX.0 · [Descriptor]` (e.g., `L3.0 · Supervised`).
* **Calculation:**
  1. Calculate the average of all answered capability scores (each practice/question is scored from **0** to **5**, corresponding to levels **L0** to **L5**):
     $$\text{Average Score} = \frac{\sum(\text{Answered Levels})}{\text{Total Questions}}$$
  2. Map the average to one of the 6 maturity thresholds:
     * **L5 · Agentic**: Average Score $\ge 4.5$
     * **L4 · Autonomous**: Average Score $\ge 3.5$
     * **L3 · Supervised**: Average Score $\ge 2.5$
     * **L2 · Delegated**: Average Score $\ge 1.5$
     * **L1 · Assisted**: Average Score $\ge 0.5$
     * **L0 · Traditional**: Average Score $< 0.5$
  3. Format the display as `LX.0`, using the mapped integer level.

---

## 2. SDLC Domain Scores
* **Description:** The capability level of each specific engineering lifecycle stage (*Requirements, Architecture, Development, Testing, Deployment*).
* **Format:** `LX.0` (e.g., `L2.0`).
* **Calculation:**
  1. Average the levels of all answered questions belonging strictly to that domain:
     $$\text{Domain Score} = \frac{\sum(\text{Levels of answered questions in Domain X})}{\text{Total questions in Domain X}}$$
  2. Map this score to the threshold classification (same thresholds as the overall score) and format it as `LX.0`.

---

## 3. AI Tool Coverage (%)
* **Description:** The percentage of SDLC tasks/practices that are assisted or automated using AI tools.
* **Format:** Percentage (e.g., `52%`).
* **Calculation:**
  1. Scan all answered tasks (questions) and check if the `toolsUsed` answer field contains active tool names.
  2. If the field is not empty, the task is counted as "tool-covered".
  3. Calculate the percentage:
     $$\text{Tool Coverage (\%)} = \left( \frac{\text{Number of Tool-Covered Tasks}}{\text{Total Answered Tasks}} \right) \times 100$$

---

## 4. AI Tool Diversity
* **Description:** The total count of unique AI tools active across all software development tasks.
* **Format:** Integer count (e.g., `7`).
* **Calculation:**
  1. Gather all tool entries in the `toolsUsed` fields of the assessment answers.
  2. Extract unique tool names, filtering out duplicates, trailing spaces, and empty values.
  3. Display the count of the unique list.

---

## 5. Practice Level Distribution (%)
* **Description:** The proportion of practices operating at each capability level (L0 to L5) across the audited tasks.
* **Format:** Percentage distribution (e.g., `Assisted: 30%`, `Supervised: 60%`).
* **Calculation:**
  1. Count how many answered practices (questions) fell into each capability rating level (0 through 5).
  2. Calculate the percentage for each level:
     $$\text{Level X Distribution (\%)} = \left( \frac{\text{Number of Practices at Level X}}{\text{Total Answered Practices}} \right) \times 100$$

---

## 6. Key Strengths
* **Description:** Highlights of your best-performing capability practices.
* **Calculation:**
  * Filters all answered practices (questions) where the capability level is **$\ge 3$** (Supervised, Autonomous, or Agentic).
  * Sorts the matches descending (highest level first) and shows the top 5.

---

## 7. Priority Gaps
* **Description:** Highlights of low capability practices that need immediate tooling, automation, or governance.
* **Calculation:**
  * Filters all answered practices (questions) where the capability level is **$\le 1$** (Assisted or Traditional).
  * Sorts the matches ascending (lowest level first) and shows the top 5.

---

## 8. Maturity Progress (Dashboard Delta)
* **Description:** The percentage point growth of your maturity score since your baseline audit.
* **Format:** Percentage change (e.g., `+20%`).
* **Calculation:**
  $$\text{Maturity Progress} = \text{Latest Audit Score (\%)} - \text{Baseline Audit Score (\%)}$$
