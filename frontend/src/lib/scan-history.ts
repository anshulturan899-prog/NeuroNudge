import { supabase } from "./supabase";

export interface ScanRecord {
  id: string;
  project_name: string;
  created_at: string;
  overall_score: number;
  security_score: number;
  misconfig_score: number;
  ml_score: number | null;
  summary: string | null;
  full_result: any;
}

/**
 * Derive a short human-readable summary from the analysis result.
 * Uses the AI explanation if available, otherwise lists the top issues.
 */
function buildSummary(result: any): string {
  const explanation = result?.ai_explanation?.explanation;
  if (explanation && typeof explanation === "string") {
    // First sentence only, capped at 120 chars
    const sentence = explanation.split(/\. /)[0].trim();
    return sentence.length > 120 ? sentence.slice(0, 117) + "…" : sentence;
  }

  const allIssues: any[] = [
    ...(result?.issues?.security ?? []),
    ...(result?.issues?.misconfiguration ?? []),
  ];
  if (allIssues.length > 0) {
    const names = allIssues.slice(0, 3).map((i: any) => i.issue).join(", ");
    return `Detected: ${names}${allIssues.length > 3 ? ` and ${allIssues.length - 3} more` : ""}.`;
  }

  return "No significant vulnerabilities detected.";
}

/**
 * Persist a completed analysis result to Supabase.
 * Silently fails (logs error) so it never blocks the user.
 */
export async function saveAnalysis(
  projectName: string,
  result: any
): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return; // not logged in — skip

    const overallScore =
      result?.scores?.overall_score ??
      (() => {
        let total = (result?.scores?.security ?? 0) + (result?.scores?.misconfiguration ?? 0);
        let divisor = 2;
        if (typeof result?.scores?.ml_score === "number") {
          total += result.scores.ml_score;
          divisor = 3;
        }
        return Math.round(total / divisor);
      })();

    const { error } = await supabase.from("scan_history").insert({
      user_id:        user.id,
      project_name:   projectName,
      overall_score:  overallScore,
      security_score: result?.scores?.security ?? 0,
      misconfig_score: result?.scores?.misconfiguration ?? 0,
      ml_score:       typeof result?.scores?.ml_score === "number" ? result.scores.ml_score : null,
      summary:        buildSummary(result),
      full_result:    result,
    });

    if (error) console.error("[scan-history] insert error:", error.message);
  } catch (err) {
    console.error("[scan-history] unexpected error:", err);
  }
}

/**
 * Fetch the current user's scan history, newest first.
 */
export async function getScanHistory(limit = 50): Promise<ScanRecord[]> {
  const { data, error } = await supabase
    .from("scan_history")
    .select("id, project_name, created_at, overall_score, security_score, misconfig_score, ml_score, summary, full_result")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[scan-history] fetch error:", error.message);
    return [];
  }
  return data as ScanRecord[];
}

/**
 * Permanently deletes all history logs associated with the current user.
 */
export async function clearScanHistory(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  
  const { error } = await supabase
    .from("scan_history")
    .delete()
    .eq("user_id", user.id);
    
  if (error) {
    console.error("[scan-history] delete error:", error.message);
  }
}
