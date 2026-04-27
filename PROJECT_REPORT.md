# NeuroNudge: Comprehensive Project Report & Technical Documentation

## 1. Executive Summary
NeuroNudge is a next-generation security intelligence platform designed to bridge the gap between static code analysis and dynamic AI-driven insights. It provides developers and security teams with an automated pipeline to scan codebases (local or remote) for vulnerabilities, misconfigurations, and architectural weaknesses. By leveraging a hybrid scoring system that utilizes Random Forest Machine Learning, deterministic rule engines, and Large Language Models, NeuroNudge delivers a multidimensional perspective on software risk.

---

## 2. Problem Statement
Modern software development moves faster than security reviews. Manually auditing code for secrets, insecure API usage, and cloud misconfigurations is error-prone and slow. Existing tools often focus solely on static analysis or dynamic testing, rarely combining them with specialized ML models trained on vulnerability suites or providing natural language explanations for remediation. NeuroNudge solves this by providing instant, explainable, and visually intuitive security feedback.

---

## 3. System Architecture

### 3.1 Frontend (The Command Center)
Built with **Next.js 16** and **React 19**, the frontend is designed for high performance and visual clarity. 
- **Route Management:** Uses Next.js App Router for optimized client-side navigation.
- **Visualizations:** Custom-built SVG Radar Charts translate complex security scores into intuitive risk maps.
- **State Management:** Utilizes React hooks and SessionStorage to manage local analysis sessions without unnecessary database friction.
- **Theme Engine:** A custom-layered CSS system allowing instantaneous "Sci-Fi" themed Dark/Light mode transitions.

### 3.2 Backend (The Analysis Engine)
The core logic resides in a **Python-based FastAPI** server.
- **Endpoints:**
    - `/analyze`: Processes text-based code blocks.
    - `/analyze_github`: A complex crawler that retrieves and filters repository contents before analysis.
    - `/chat`: A real-time interface for security-specific AI assistance.
- **Concurrency:** Uses asynchronous handlers to manage heavy LLM and ML processing without blocking the main event loop.

### 3.3 Data Layer (Proprietary & Cloud)
- **Supabase Integration:** Acts as the primary PostgreSQL database for user management and "Scan History" persistence.
- **Decap CMS:** provides an administrative interface for managing static project content through Git-based workflows.

---

## 4. Security Detection Methodologies

### 4.1 Deterministic Rule Engine (Static Analysis)
Located in `logic.py`, this engine uses high-precision regular expressions to identify patterns across:
- **Injection Attacks:** Detects `eval`, `exec`, and unsafe shell commands (`os.system`).
- **Cryptographic Weaknesses:** Flags usage of MD5, SHA1, and DES.
- **Memory Safety:** Identifies unsafe C functions like `strcpy` and `gets`.
- **Secrets Management:** Scans for hardcoded AWS keys, database passwords, and API tokens.
- **Cloud Misconfigurations:** Detects wide-open CORS policies, public storage buckets, and disabled TLS verification.

### 4.2 Machine Learning Engine (Predictive Analysis)
The `model.py` module contains a **Random Forest Classifier** trained on the **Juliet C/C++ Test Suite v1.3**. 
- **Learning Target:** Trained specifically to recognize "Bad" (vulnerable) vs "Good" (safe) code patterns.
- **Feature Extraction:** Breaks down code into structural markers (lines of code, specific function call frequency).
- **CWE Mapping:** Predicts the most likely Common Weakness Enumeration (CWE) associated with a file, such as Stack-Based Buffer Overflow or SQL Injection.

### 4.3 AI Integration (Semantic Analysis)
Integrating the **NVIDIA NIM API**, NeuroNudge uses **Llama-3.1-70b** units to:
- Review code segments that the ML/Rules found suspicious.
- Generate human-readable "Minimal AI Explanations."
- Suggest "Reflected Fixes"—actual code comments inserted into the original source to teach the developer how to fix the flaw.

---

## 4. Scoring Logic & Weighting
The platform calculates a **Comprehensive Score (0-100)**:
- **Regular Security Rules:** 50-60% weighting.
- **Misconfiguration Rules:** 30-40% weighting.
- **ML Engine Output:** 20% weighting (when applicable to C/C++).

**Hard-Caps:**
- Any **Critical** issue found automatically caps the overall score at **20/100**.
- Any **High** severity issue found automatically caps the overall score at **50/100**.

---

## 5. Operations & Deployment
- **Netlify:** The frontend is deployed as a static export, ensuring infinite scalability and low latency.
- **Environment Management:** Highly sensitive API keys (Supabase, NVIDIA, GitHub) are managed via encrypted environment variables, decoupled from the source code for production readiness.

---

## 6. Future Roadmap
- **CI/CD Integration:** Direct GitHub Actions and GitLab Runner support to scan code on every commit.
- **Multi-Cloud IaC Scanning:** Expanding misconfiguration rules to cover Terraform for GCP and Azure.
- **Autonomous Remediation:** Allowing the AI Assistant to generate Pull Requests with suggested security patches.
