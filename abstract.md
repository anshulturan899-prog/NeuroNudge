# NeuroNudge: AI-Powered Security Analysis Platform

## Project Overview
NeuroNudge is a comprehensive security analysis platform designed to identify vulnerabilities in source code and infrastructure configurations. By combining traditional static rule engines, custom-trained Machine Learning models, and state-of-the-art Large Language Models (LLMs), NeuroNudge provides multi-layered security scoring and actionable remediation advice.

## Technical Stack

### Frontend
- **Framework:** Next.js (App Router)
- **Library:** React 19
- **Styling:** Vanilla CSS & Tailwind CSS v4
- **Icons:** Lucide React
- **Data Visualization:** Custom Sci-Fi Radar Charts (SVG-based)
- **Deployment:** Netlify (optimized with Static Export)

### Backend
- **Language:** Python
- **Framework:** FastAPI
- **Server:** Uvicorn
- **Integration:** GitHub API for repository scanning

### Database & Security
- **Platform:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (GoTrue)
- **CMS:** Decap CMS (Netlify CMS) for content management

### AI / Machine Learning
- **ML Model:** Custom Random Forest classifier trained on the **Juliet Test Suite for C/C++ (v1.3)**. It focuses on identifying specific CWE (Common Weakness Enumeration) patterns.
- **LLM Engine:** NVIDIA NIM API (Llama-3.1-70b-instruct) for generating "minimal AI explanations" and reflected code fixes.
- **Chat Assistant:** NVIDIA NIM API (Llama-3.1-8b-instruct) powering the "Saarthi" AI CodeAssistant for real-time security inquiries.

## Key Features

- **Multi-Source Analysis:** Support for direct code pasting or scanning public GitHub repositories.
- **Hybrid Detection Engine:**
    - **Static Rules:** Extensive regex-based logic for Cross-Language Security (Injection, Secrets, XSS, Weak Crypto) and Infrastructure Misconfigurations (AWS/Cloud settings, Debug modes).
    - **ML Validation:** Targeted scoring engine for C/C++ files to identify buffer overflows and memory safety issues.
- **Risk Distribution Visuals:** Interactive 3D/Sci-fi themed radar charts that visually map "Security Risk" vs "Misconfiguration Risk."
- **Scan History:** Persistent storage of previous scans for authenticated users, featuring overall health trends.
- **AI Reflected Fixes:** Automatic generation of security comments and code improvements layered directly over the detected vulnerabilities.
- **Dynamic Theming:** High-performance Dark/Light mode transition with a customized "Sci-Fi" aesthetic.

## API Integrations

- **NVIDIA NIM API:** Used for deep semantic analysis and the Global AI CodeAssistant.
- **GitHub REST API:** Facilitates automated repository crawling, file prioritize-filtering (focusing on high-value targets like `.cpp`, `.tf`, `.env`), and content fetching.
- **Supabase JS/Python SDKs:** Unified data layer for authentication, project metadata, and scan records.

## Project Structure
- `/frontend`: Next.js web application.
- `/backend`: FastAPI Python server handling the analysis logic.
- `/public/admin`: Decap CMS configuration for administrative content updates.
- `ml_model.pkl`: Serialized Random Forest model for the security engine.
