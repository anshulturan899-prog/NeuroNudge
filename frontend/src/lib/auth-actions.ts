import { supabase } from "./supabase";

/**
 * Handle user logout across the application.
 * Sign out from Supabase, clear auth cookies, and redirect to login.
 * 
 * @param router - Next.js router for navigation
 */
export const handleLogout = async (router: any) => {
  try {
    // Attempt database sign-out
    await supabase.auth.signOut();
    
    // Neutralize legacy mock cookie
    document.cookie = "neuronudge_auth=; Max-Age=0; path=/";
    
    // Clear local storage items (if any, like isPremium)
    localStorage.removeItem("isPremium");
    
    // Redirect to login page
    router.push("/login");
  } catch (error) {
    console.error("Logout failed:", error);
    // Even if it fails, redirect to login as a safety measure
    router.push("/login");
  }
};
