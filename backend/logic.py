import os
import re
import requests
import json
import sys

# Connect to the local Random Forest Model in root
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
try:
    from model import security_score
except Exception as e:
    print(f"Failed to bind ML Model: {e}")
    def security_score(code, filename=None): return 100, "ML Engine Offline"

# ─────────────────────────────────────────────────────────────────────────────
# FILE TYPE CONFIGURATION
# ─────────────────────────────────────────────────────────────────────────────

# The ML model is trained *exclusively* on C/C++ code (Juliet Test Suite).
# Applying it to other languages produces meaningless scores, so we gate it.
ML_SUPPORTED_EXTENSIONS = {'.c', '.cpp', '.h', '.hpp'}

def is_ml_supported(filename: str) -> bool:
    ext = os.path.splitext(filename)[1].lower()
    return ext in ML_SUPPORTED_EXTENSIONS

def get_file_weight(filename: str) -> float:
    ext = os.path.splitext(filename)[1].lower()
    high_risk = {'.c', '.cpp', '.h', '.hpp', '.py', '.js', '.ts', '.java',
                 '.go', '.rb', '.php', '.sh', '.tf', '.tfvars'}
    low_risk  = {'.md', '.txt', '.json', '.yml', '.yaml', '.html', '.css', '.xml'}
    if ext in high_risk:
        return 2.0
    elif ext in low_risk:
        return 0.5
    return 1.0

# ─────────────────────────────────────────────────────────────────────────────
# SECURITY RULES  (applied to ALL file types)
# ─────────────────────────────────────────────────────────────────────────────

SECURITY_RULES = [
    # ── Injection & Code Execution ──────────────────────────────────────────
    (r"\beval\s*\(",                   "Arbitrary code execution via eval()",          "Critical", 40),
    (r"\bexec\s*\(",                   "Arbitrary code execution via exec()",          "Critical", 40),
    (r"\bos\.popen\s*\(",              "Shell injection risk via os.popen()",          "Critical", 40),
    (r"\bos\.system\s*\(",             "Shell injection risk via os.system()",         "Critical", 40),
    (r"\bsystem\s*\(",                 "OS command injection via system()",            "High",     30),
    (r"\b__import__\s*\(",             "Dynamic import – potential code injection",    "Critical", 35),
    (r"\bsubprocess\.(call|run|Popen)\s*\(.*shell\s*=\s*True",
                                       "subprocess with shell=True – command injection","Critical", 40),

    # ── SQL Injection ────────────────────────────────────────────────────────
    (r"(SELECT|INSERT|UPDATE|DELETE).*['\"].*\+.*['\"]",
                                       "SQL Injection risk (string concatenation)",   "High",     25),

    # ── Hardcoded Secrets ────────────────────────────────────────────────────
    (r"password\s*=\s*['\"].+['\"]",   "Hardcoded password",                          "High",     25),
    (r"sk-[a-zA-Z0-9]{32,}",          "Exposed API Key",                             "Critical", 50),
    (r"(secret|api_key|token)\s*=\s*['\"][^'\"]{8,}['\"]",
                                       "Hardcoded secret/token",                      "High",     25),

    # ── XSS / Output Injection ───────────────────────────────────────────────
    (r"innerHTML\s*=",                 "Possible XSS via innerHTML assignment",       "Medium",   15),
    (r"document\.write\s*\(",          "Possible XSS via document.write()",           "Medium",   15),

    # ── Weak Cryptography ────────────────────────────────────────────────────
    (r"\bMD5\b",                       "Weak hash algorithm (MD5)",                   "Medium",   15),
    (r"\bSHA1\b",                      "Weak hash algorithm (SHA-1)",                 "Medium",   10),
    (r"\bDES\b",                       "Weak cipher (DES)",                           "Medium",   15),

    # ── C/C++-specific memory safety ─────────────────────────────────────────
    (r"\bstrcpy\s*\(",                 "Unsafe strcpy – potential buffer overflow",   "High",     25),
    (r"\bgets\s*\(",                   "Unsafe gets() – guaranteed buffer overflow",  "Critical", 35),
    (r"\bsprintf\s*\(",                "Unsafe sprintf – potential buffer overflow",  "Medium",   15),
]

# ─────────────────────────────────────────────────────────────────────────────
# MISCONFIGURATION RULES  (applied to ALL file types)
# ─────────────────────────────────────────────────────────────────────────────

MISCONFIG_RULES = [
    # ── Debug / Development Settings ─────────────────────────────────────────
    (r"\bdebug\s*=\s*True\b",          "Debug mode enabled in production",            "Medium",   15),
    (r"\bDEBUG\s*=\s*True\b",          "DEBUG flag enabled",                          "Medium",   15),
    (r"\bTESTING\s*=\s*True\b",        "Testing mode left on",                        "Low",       5),

    # ── Access Control ───────────────────────────────────────────────────────
    (r"allow_origins\s*=\s*\[[\"\']?\*[\"\']?\]",
                                       "CORS wildcard – open to all origins",         "High",     25),
    (r"\"access\":\s*\"public\"",      "Public storage bucket misconfiguration",      "High",     20),
    (r"public:\s*true",                "Public access exposed in config",             "High",     20),
    (r"\"AllowAll\"\s*:",              "Overbroad IAM / access policy",               "High",     20),

    # ── Insecure Randomness ──────────────────────────────────────────────────
    (r"\brandom\.random\s*\(",         "Insecure randomness (not cryptographically safe)", "Medium", 15),
    (r"\brandom\.randint\s*\(",        "Insecure randomness for security use",        "Medium",   10),
    (r"\bMath\.random\s*\(",           "Insecure randomness in JavaScript",           "Medium",   10),
    (r"\brand\s*\(\s*\)",              "C rand() is not cryptographically secure",    "Medium",   10),

    # ── Encryption / TLS ─────────────────────────────────────────────────────
    (r"encryption:\s*false",           "Encryption explicitly disabled",              "High",     25),
    (r"verify\s*=\s*False",            "TLS/SSL certificate verification disabled",   "High",     25),
    (r"ssl_verify\s*=\s*False",        "SSL verification disabled",                   "High",     25),
    (r"\"tls\"\s*:\s*false",           "TLS disabled in configuration",               "High",     25),
    (r"check_hostname\s*=\s*False",    "Hostname validation disabled",                "High",     20),

    # ── Input Validation ─────────────────────────────────────────────────────
    (r"\brequest\.GET\b",              "Unvalidated GET input (possible injection)",  "Medium",   15),
    (r"\brequest\.args\b",             "Unvalidated request args",                    "Medium",   10),

    # ── Sensitive Data in Code ───────────────────────────────────────────────
    (r"(AWS_SECRET|SECRET_KEY)\s*=\s*['\"][^'\"]{8,}['\"]",
                                       "Hardcoded AWS/app secret in config",          "Critical", 40),
    (r"\"password\"\s*:\s*\"[^\"]{4,}\"",
                                       "Plaintext password in config/JSON",           "High",     25),
]

# ─────────────────────────────────────────────────────────────────────────────
# DETECTION ENGINE
# ─────────────────────────────────────────────────────────────────────────────

def detect_issues(code: str, rules: list) -> list:
    """
    Scan `code` against each rule.  Each distinct issue is counted once per
    file to avoid runaway penalties from repetitive patterns in large files.
    """
    issues = []
    flagged = set()
    for pattern, name, severity, penalty in rules:
        if name in flagged:
            continue
        if re.search(pattern, code, re.IGNORECASE):
            issues.append({"issue": name, "severity": severity, "penalty": penalty})
            flagged.add(name)
    return issues

# ─────────────────────────────────────────────────────────────────────────────
# SCORING HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def calculate_score(issues: list) -> int:
    """
    Straightforward deduction from 100; never below 0.
    Used for the per-category (security / misconfig) scores shown in the UI.
    """
    score = 100
    for i in issues:
        score -= i["penalty"]
    return max(score, 0)


def calculate_comprehensive_score(
    ml_score,
    ml_applicable: bool,
    security_issues: list,
    misconfig_issues: list,
) -> int:
    """
    Final composite score using a weighted blend.

    Weighting (only when ML is applicable):
      • ML score        → 20 %  (meaningful only for C/C++)
      • Security rules  → 50 %
      • Misconfig rules → 30 %

    When ML is NOT applicable (non-C/C++ file):
      • Security rules  → 60 %
      • Misconfig rules → 40 %

    Severity hard-caps are applied last so critical/high issues can never be
    artificially propped up by benign components.
    """
    print("\n[DEBUG] ── calculate_comprehensive_score ──────────────────────────")

    # ── Rule-based scores ────────────────────────────────────────────────────
    raw_sec  = calculate_score(security_issues)
    raw_misc = calculate_score(misconfig_issues)
    print(f"[DEBUG]   Rule-based security score : {raw_sec}")
    print(f"[DEBUG]   Rule-based misconfig score: {raw_misc}")

    # ── ML contribution ──────────────────────────────────────────────────────
    if ml_applicable and isinstance(ml_score, (int, float)):
        ml_val = float(ml_score)
        print(f"[DEBUG]   ML score (C/C++ applicable): {ml_val:.2f}")
        score = (ml_val * 0.20) + (raw_sec * 0.50) + (raw_misc * 0.30)
        print(f"[DEBUG]   Weighted blend (ML 20% + Sec 50% + Misc 30%): {score:.2f}")
    else:
        if not ml_applicable:
            print("[DEBUG]   ML skipped – file type not supported by C/C++ model")
        score = (raw_sec * 0.60) + (raw_misc * 0.40)
        print(f"[DEBUG]   Weighted blend (Sec 60% + Misc 40%): {score:.2f}")

    # ── Severity hard-caps ───────────────────────────────────────────────────
    all_issues = security_issues + misconfig_issues
    has_critical = any(i.get("severity") == "Critical" for i in all_issues)
    has_high     = any(i.get("severity") == "High"     for i in all_issues)

    if has_critical:
        score = min(score, 20)
        print("[DEBUG]   Hard cap applied: CRITICAL issue → score ≤ 20")
    elif has_high:
        score = min(score, 50)
        print("[DEBUG]   Hard cap applied: HIGH issue → score ≤ 50")

    result = max(int(score), 0)
    print(f"[DEBUG]   Final comprehensive score: {result}")
    return result

# ─────────────────────────────────────────────────────────────────────────────
# FILE PARSER
# ─────────────────────────────────────────────────────────────────────────────

def parse_files(code_string: str) -> list:
    """
    Parses a concatenated code payload separated by '--- FILE: filename ---'.
    """
    if "--- FILE:" not in code_string:
        return [{"name": "pasted_code.txt", "content": code_string}]

    files = []
    parts = re.split(r'---\s*FILE:\s*(.*?)\s*---', code_string)
    for i in range(1, len(parts), 2):
        name    = parts[i]
        content = parts[i + 1] if i + 1 < len(parts) else ""
        if name.strip() or content.strip():
            files.append({"name": name.strip(), "content": content.strip()})

    if not files:
        files.append({"name": "pasted_code.txt", "content": code_string})

    return files

# ─────────────────────────────────────────────────────────────────────────────
# AI (NVIDIA INTEGRATION)
# ─────────────────────────────────────────────────────────────────────────────

def extract_json(res_text: str):
    """
    Robust extraction of the first JSON object from a potentially messy string.
    """
    res_text = res_text.strip()
    if res_text.startswith("```json"):
        res_text = res_text[7:-3].strip()
    elif res_text.startswith("```"):
        res_text = res_text[3:-3].strip()

    try:
        return json.loads(res_text)
    except json.JSONDecodeError:
        start = res_text.find('{')
        end   = res_text.rfind('}')
        if start != -1 and end != -1:
            try:
                return json.loads(res_text[start:end + 1])
            except Exception:
                pass
    return None


SYSTEM_PROMPT = """\
You are a highly skilled code security expert specializing in modern application security and IaC.
CRITICAL INSTRUCTIONS:
1. Your response MUST be valid JSON.
2. DO NOT include any text before or after the JSON block.
3. Escape all double quotes, backslashes, and newlines in 'code_with_fixes' properly to ensure valid JSON.
4. The JSON MUST follow this exact structure:
{
  "explanation": "A concise 2-sentence summary of the security issues found.",
  "ai_security_score": 85,
  "ai_misconfig_score": 70,
  "code_with_fixes": "The entire original codebase provided, but with technical // SECURITY COMMENTS reflecting specifically where the errors are and how to fix them."
}
"""


def ai_explain(code: str) -> dict:
    api_key = os.getenv("NVIDIA_API_KEY", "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")
    try:
        response = requests.post(
            "https://integrate.api.nvidia.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "meta/llama-3.1-70b-instruct",
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user",   "content": f"Analyze this multi-file codebase for severe security and architectural issues:\n\n{code}"}
                ],
                "temperature": 0.1,
                "max_tokens": 4096,
                "response_format": {"type": "json_object"}
            },
            timeout=120
        )
        response.raise_for_status()
        raw_text = response.json()["choices"][0]["message"]["content"]
        parsed = extract_json(raw_text)
        if parsed:
            return parsed

        return {
            "explanation": "AI generated analysis successfully, but failed to format response as valid JSON.",
            "ai_security_score": "N/A",
            "ai_misconfig_score": "N/A",
            "code_with_fixes": raw_text
        }

    except Exception as e:
        return {
            "explanation": f"AI Parsing failed while contacting NVIDIA API. Error: {str(e)}",
            "ai_security_score": "N/A",
            "ai_misconfig_score": "N/A",
            "code_with_fixes": "Failed to parse AI output."
        }

# ─────────────────────────────────────────────────────────────────────────────
# FULL ANALYSIS PIPELINE
# ─────────────────────────────────────────────────────────────────────────────

def full_analysis(code: str) -> dict:
    parsed_files = parse_files(code)

    total_weight        = 0.0
    sum_weighted_overall = 0.0
    sum_weighted_sec    = 0.0
    sum_weighted_misc   = 0.0
    sum_weighted_ml     = 0.0
    ml_weight_total     = 0.0  # tracks weight of ML-eligible files only

    all_security_issues  = []
    all_misconfig_issues = []
    file_results         = []

    print("\n[DEBUG] ════════════════════════════════════════════")
    print(f"[DEBUG] Starting full analysis on {len(parsed_files)} file(s)")
    print("[DEBUG] ════════════════════════════════════════════")

    for f in parsed_files:
        name    = f["name"]
        content = f["content"]
        weight  = get_file_weight(name)
        ml_ok   = is_ml_supported(name)

        print(f"\n[DEBUG] File: {name!r}  (weight={weight}, ML-eligible={ml_ok})")

        # ── Rule-based detection (ALL files) ─────────────────────────────────
        f_sec  = detect_issues(content, SECURITY_RULES)
        f_misc = detect_issues(content, MISCONFIG_RULES)

        if f_sec:
            print(f"[DEBUG]   Security issues detected:")
            for iss in f_sec:
                print(f"[DEBUG]     [{iss['severity']}] {iss['issue']}  (−{iss['penalty']})")
        else:
            print("[DEBUG]   No security issues detected")

        if f_misc:
            print(f"[DEBUG]   Misconfig issues detected:")
            for iss in f_misc:
                print(f"[DEBUG]     [{iss['severity']}] {iss['issue']}  (−{iss['penalty']})")
        else:
            print("[DEBUG]   No misconfig issues detected")

        # ── ML model (C/C++ files only) ───────────────────────────────────────
        if ml_ok:
            f_ml_score, f_cwe = security_score(content, filename=name)
            print(f"[DEBUG]   ML score: {f_ml_score}  CWE: {f_cwe}")
        else:
            f_ml_score = None
            f_cwe      = "N/A (ML not applicable)"
            print("[DEBUG]   ML score: SKIPPED")

        # ── Per-file composite score ──────────────────────────────────────────
        overall   = calculate_comprehensive_score(f_ml_score, ml_ok, f_sec, f_misc)
        sec_score = calculate_score(f_sec)
        misc_score= calculate_score(f_misc)

        print(f"[DEBUG]   Per-file scores → overall={overall}  sec={sec_score}  misc={misc_score}")

        # ── Accumulate ────────────────────────────────────────────────────────
        for issue in f_sec:
            all_security_issues.append(issue)
        for issue in f_misc:
            all_misconfig_issues.append(issue)

        file_results.append({
            "name":    name,
            "content": content,
            "overall": overall,
            "weight":  weight,
            "cwe":     f_cwe
        })

        total_weight         += weight
        sum_weighted_overall += overall    * weight
        sum_weighted_sec     += sec_score  * weight
        sum_weighted_misc    += misc_score * weight

        if ml_ok and isinstance(f_ml_score, (int, float)):
            sum_weighted_ml  += f_ml_score * weight
            ml_weight_total  += weight

    # ── Aggregate across all files ────────────────────────────────────────────
    if total_weight > 0:
        final_overall = int(sum_weighted_overall / total_weight)
        final_sec     = int(sum_weighted_sec     / total_weight)
        final_misc    = int(sum_weighted_misc    / total_weight)
        final_ml      = int(sum_weighted_ml / ml_weight_total) if ml_weight_total > 0 else None
    else:
        final_overall = final_sec = final_misc = 100
        final_ml = None

    print("\n[DEBUG] ── Aggregate Results ──────────────────────────────────────")
    print(f"[DEBUG]   Final security score     : {final_sec}")
    print(f"[DEBUG]   Final misconfig score    : {final_misc}")
    print(f"[DEBUG]   Final ML score           : {final_ml if final_ml is not None else 'N/A (no C/C++ files)'}")
    print(f"[DEBUG]   Final overall score      : {final_overall}")
    print("[DEBUG] ════════════════════════════════════════════\n")

    # ── Pick worst CWE across all C/C++ files ────────────────────────────────
    worst_cwe = "No Threat Detected"
    file_results.sort(key=lambda x: x["overall"])
    for fr in file_results:
        if fr["cwe"] and fr["cwe"] not in {"ML Engine Offline", "Safe", "N/A (ML not applicable)", "ML_SKIPPED", "ML_TRAINING_IN_PROGRESS"}:
            worst_cwe = fr["cwe"]
            break

    # ── AI explanation (top 5 worst files) ───────────────────────────────────
    worst_files = file_results[:5]
    ai_payload  = ""
    for fr in worst_files:
        ai_payload += f"--- FILE: {fr['name']} (Score: {fr['overall']}/100) ---\n{fr['content']}\n\n"

    ai_exp = ai_explain(ai_payload)

    return {
        "scores": {
            "security":        final_sec,
            "misconfiguration": final_misc,
            "ml_score":        final_ml if final_ml is not None else "N/A",
            "overall_score":   final_overall
        },
        "ml": {
            "cwe": worst_cwe
        },
        "issues": {
            "security":        all_security_issues,
            "misconfiguration": all_misconfig_issues
        },
        "ai_explanation": ai_exp
    }

# ─────────────────────────────────────────────────────────────────────────────
# STANDALONE ANALYSIS (simple, single-file)
# ─────────────────────────────────────────────────────────────────────────────

def analyze_code(code: str) -> dict:
    security = detect_issues(code, SECURITY_RULES)
    misconfig = detect_issues(code, MISCONFIG_RULES)
    return {
        "security_score":  calculate_score(security),
        "misconfig_score": calculate_score(misconfig),
        "security_issues": security,
        "misconfig_issues": misconfig
    }

# ─────────────────────────────────────────────────────────────────────────────
# AI CHAT
# ─────────────────────────────────────────────────────────────────────────────

def ai_chat(message: str) -> str:
    CHAT_PROMPT = "You are Saarthi, an expert programming and security assistant. Respond concisely and helpfully to the user's inquiry."
    api_key = os.getenv("NVIDIA_API_KEY", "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")
    try:
        response = requests.post(
            "https://integrate.api.nvidia.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "meta/llama-3.1-8b-instruct",
                "messages": [
                    {"role": "system", "content": CHAT_PROMPT},
                    {"role": "user",   "content": message}
                ],
                "temperature": 0.5,
                "max_tokens": 512
            },
            timeout=30
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"].strip()
    except Exception as e:
        return f"I'm currently unable to process your request. Error: {str(e)}"