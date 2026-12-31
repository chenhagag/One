import React, { useState, useEffect, useCallback } from "react";
import Register from "./Register";
import ProfileEdit from "./ProfileEdit";
import Result from "./Result";
import AdminView from "./AdminView";
import NewChat from "./NewChat";
import Insights from "./Insights";
import PWAInstallFlow from "./PWAInstallFlow";
import AuthScreen from "./AuthScreen";
import AuthCallback from "./AuthCallback";
import ProfileSetup from "./ProfileSetup";
import ConsentScreen from "./ConsentScreen";
import CoupleWelcome from "./CoupleWelcome";
import MemeDashboard from "./MemeDashboard";
import MarketerDashboard from "./MarketerDashboard";
import SurveyPage from "./SurveyPage";
import SurveyPage2 from "./SurveyPage2";
import SurveyPage3 from "./SurveyPage3";
import { supabase } from "./lib/supabase";
import { saveSupabaseTokens, clearSupabaseTokens, initErrorReporting } from "./lib/api";
import { isNativeApp, getApiBaseUrl, getPlatform } from "./lib/platform";
import { Browser } from "@capacitor/browser";
import { trackPage } from "./lib/trackPage";
import { registerPushIfGranted, syncPushPermission, unregisterPush } from "./lib/pushNotifications";
import { App as CapApp } from "@capacitor/app";

type View =
  | "landing"
  | "register"
  | "welcome"
  | "profile_edit"
  | "result"
  | "done"
  | "admin"
  | "new_chat"
  | "insights"
  | "pwa_install"
  | "auth"
  | "auth_callback"
  | "profile_setup"
  | "consent"
  | "couple_welcome"
  | "meme_dashboard"
  | "adi_dashboard"
  | "survey"
  | "survey2"
  | "survey3";

// Full user type matching the expanded DB schema
export interface User {
  id: number;
  first_name: string;
  email: string;
  age?: number;
  birth_year?: number;
  birth_month?: number;
  gender?: string;
  looking_for_gender?: string;
  city?: string;
  height?: number;
  self_style?: string[];
  desired_age_min?: number;
  desired_age_max?: number;
  age_flexibility?: string;
  desired_height_min?: number;
  desired_height_max?: number;
  height_flexibility?: string;
  desired_location_range?: string;
  test_user_type?: string;
  partner_name?: string;
  consent_accepted?: boolean;
  photo_ai_consent?: boolean;
}

// Simplified user type for Chat/Result (legacy components use .name)
export interface ChatUser {
  id: number;
  name: string;
  email: string;
}

// Analysis result from the new trait-based analysis agent
export interface AnalysisResult {
  saved: { internal_saved: number; external_saved: number };
  analysis: {
    internal_traits: { internal_name: string; score: number; confidence: number; weight_for_match?: number | null }[];
    external_traits: { internal_name: string; personal_value?: string | null; desired_value?: string | null }[];
    profiling_completeness: { internal_assessed: number; internal_total: number; external_assessed: number; external_total: number; coverage_pct: number; ready_for_matching: boolean };
    recommended_probes: string[];
  };
}

// ── Secret admin path ───────────────────────────────────────────
const ADMIN_SECRET_PATH = "admin-secure-access-2026-chen";
const ADMIN_EMAIL = "chen.hagag@gmail.com";

// ── localStorage helpers ────────────────────────────────────────
function saveSession(user: User) {
  localStorage.setItem("matchme_user_id", String(user.id));
  localStorage.setItem("matchme_user_email", user.email);
}

function clearSession() {
  localStorage.removeItem("matchme_user_id");
  localStorage.removeItem("matchme_user_email");
}

function getDeviceInfo(): { device: string; pwa_installed: boolean; dark_mode: boolean; native_app: boolean } {
  const ua = navigator.userAgent;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
  const darkMode = window.matchMedia?.("(prefers-color-scheme: dark)").matches || false;
  let device = "desktop";
  if (/iphone|ipad|ipod/i.test(ua)) device = "iphone";
  else if (/android/i.test(ua)) device = "android";
  // Detect native app: Capacitor appends "OneNativeApp" to User-Agent via appendUserAgent config
  const nativeApp = isNativeApp() || ua.includes('OneNativeApp');
  return { device, pwa_installed: isStandalone, dark_mode: darkMode, native_app: nativeApp };
}

function getSavedSession(): { id: number; email: string } | null {
  const id = localStorage.getItem("matchme_user_id");
  const email = localStorage.getItem("matchme_user_email");
  if (id && email) return { id: parseInt(id, 10), email };
  return null;
}

// ── Styles ──────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  app: {
    fontFamily: "system-ui, sans-serif",
    maxWidth: 600,
    margin: "0 auto",
    padding: "40px 20px",
    color: "#1a1a1a",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 40,
    borderBottom: "1px solid #e5e5e5",
    paddingBottom: 16,
  },
  title: { margin: 0, fontSize: 20, fontWeight: 600 },
  logoutBtn: {
    fontSize: 12,
    color: "#888",
    cursor: "pointer",
    background: "none",
    border: "1px solid #ddd",
    borderRadius: 4,
    padding: "4px 10px",
  },
  readyContainer: { textAlign: "center" as const, padding: "40px 0" },
  landingContainer: {
    textAlign: "center" as const,
    padding: "80px 20px",
  },
  landingTitle: {
    fontSize: 42,
    fontWeight: "bold" as const,
    color: "#6C63FF",
    marginBottom: 8,
  },
  landingSubtitle: {
    fontSize: 18,
    color: "#666",
    marginBottom: 48,
  },
  landingBtnRow: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
  },
  landingBtn: {
    padding: "14px 36px",
    fontSize: 16,
    fontWeight: 600,
    borderRadius: 30,
    cursor: "pointer",
    border: "none",
  },
};

// ── Error Boundary ──────────────────────────────────────────────
// Catches any React render crash and shows a friendly message
// instead of a blank white screen.

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    // DOM reconciliation errors (caused by browser translate/extensions modifying React-managed DOM)
    // are not real app errors — recover silently instead of showing crash screen
    const msg = error.message || "";
    const isDomError = msg.includes("not be found here") || // Safari
      msg.includes("not a child") || // Chrome
      msg.includes("removeChild") ||
      msg.includes("insertBefore");
    if (isDomError) {
      return { hasError: false };
    }
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Skip logging for DOM reconciliation errors (browser translate/extensions)
    const msg = error.message || "";
    const isDomError = msg.includes("not be found here") || msg.includes("not a child") ||
      msg.includes("removeChild") || msg.includes("insertBefore");
    if (isDomError) {
      console.warn("[ErrorBoundary] DOM reconciliation error (translate/extension) — recovering silently");
      return;
    }

    // Report to our error logging endpoint
    try {
      const token = localStorage.getItem("one_access_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      fetch(`${getApiBaseUrl()}/api/log-error`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          source: "frontend",
          message: `React crash: ${error.message}`,
          stack: error.stack,
          extra: { componentStack: info.componentStack?.slice(0, 500) },
        }),
      }).catch(() => {});
    } catch {}
  }

  render() {
    if (this.state.hasError) {
      return (
        <div dir="rtl" style={{
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          minHeight: "100vh", padding: 24, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          background: "#fafafa", textAlign: "center",
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>😔</div>
          <h2 style={{ fontSize: 20, color: "#333", margin: "0 0 8px" }}>משהו השתבש</h2>
          <p style={{ fontSize: 14, color: "#888", margin: "0 0 24px", maxWidth: 300 }}>
            נתקלנו בתקלה לא צפויה. הצוות שלנו קיבל דיווח אוטומטי.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 24px", borderRadius: 24, border: "none",
                background: "#6366f1", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer",
              }}
            >
              רענון העמוד
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.hash = "";
                window.location.replace("/");
              }}
              style={{
                padding: "10px 24px", borderRadius: 24, border: "1px solid #ddd",
                background: "#fff", color: "#333", fontSize: 14, fontWeight: 600, cursor: "pointer",
              }}
            >
              חזרה למסך הראשי
            </button>
          </div>
          <p style={{ marginTop: 20, fontSize: 13, color: "#888" }}>
            הבעיה חוזרת? דווחו לנו:{" "}
            <a href="mailto:one-support@googlegroups.com?subject=תקלה באפליקציה" style={{ color: "#6366f1" }}>במייל</a>
            {" / "}
            <a href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer" style={{ color: "#25D366" }}>בווטסאפ</a>
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── App ─────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<View>("landing");
  const [user, setUser] = useState<User | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [autoLoginDone, setAutoLoginDone] = useState(false);
  const [adminViewingUser, setAdminViewingUser] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingSurvey] = useState(() => window.location.pathname === "/survey");
  const [pendingSurvey2] = useState(() => window.location.pathname === "/survey2");
  const [pendingSurvey3] = useState(() => window.location.pathname === "/survey3");
  const [pendingMemeDash] = useState(() => window.location.pathname.toLowerCase().startsWith("/meme-dash-7x9k"));
  const [pendingAdiDash] = useState(() => window.location.pathname.toLowerCase().startsWith("/adi-dash-3k7q"));

  // ── Entry point detection ────────────────
  // Default: forwomen (women-only). /main = general audience.
  const [entryPoint, setEntryPoint] = useState<string | null>(() => {
    const raw = window.location.pathname;
    const path = raw.replace(/^\/+/, "/").toLowerCase();
    console.log("[entryPoint] pathname:", raw, "normalized:", path);
    if (path.startsWith("/main")) {
      localStorage.setItem("one_entry_point", "main");
      trackPage("landing_main");
      window.history.replaceState({}, "", "/");
      console.log("[entryPoint] → main (from URL)");
      return "main";
    }
    if (path.startsWith("/couples")) {
      localStorage.setItem("one_entry_point", "couples");
      trackPage("landing_couples");
      window.history.replaceState({}, "", "/");
      console.log("[entryPoint] → couples (from URL)");
      return "couples";
    }
    if (path.startsWith("/meme-dash") || path.startsWith("/adi-dash")) {
      // Dashboard URL — don't change entryPoint, just use stored value
      const stored = localStorage.getItem("one_entry_point");
      return stored || "forwomen";
    }
    if (path.startsWith("/meme")) {
      localStorage.setItem("one_entry_point", "meme");
      trackPage("landing_meme");
      window.history.replaceState({}, "", "/");
      console.log("[entryPoint] → meme (from URL)");
      return "meme";
    }
    if (path.startsWith("/barazany")) {
      localStorage.setItem("one_entry_point", "barazany");
      trackPage("landing_barazany");
      window.history.replaceState({}, "", "/");
      console.log("[entryPoint] → barazany (from URL)");
      return "barazany";
    }
    // /forwomen explicit path
    if (path.startsWith("/forwomen")) {
      localStorage.setItem("one_entry_point", "forwomen");
      trackPage("landing_forwomen");
      window.history.replaceState({}, "", "/");
      console.log("[entryPoint] → forwomen (from URL)");
      return "forwomen";
    }
    // Default (/) = joinone.io root
    if (path === "/") {
      localStorage.setItem("one_entry_point", "forwomen");
      trackPage("landing_home");
      console.log("[entryPoint] → forwomen (root)");
      return "forwomen";
    }
    // Other paths (e.g. /auth/callback) — use stored value
    const stored = localStorage.getItem("one_entry_point");
    if (stored) console.log("[entryPoint] → from localStorage:", stored);
    return stored || "forwomen";
  });

  // ── Initialize error reporting ────────────────
  useEffect(() => { initErrorReporting(); }, []);

  // ── Track page views (user-facing screens only, not admin previewing) ────────────────
  useEffect(() => {
    if (view && autoLoginDone && view !== "admin" && !adminViewingUser) {
      const viewNames: Record<string, string> = {
        landing: "דף נחיתה",
        register: "הרשמה",
        welcome: "ברוכים הבאים",
        pwa_install: "התקנת אפליקציה",
        new_chat: "דף הבית",
        auth: "התחברות",
        auth_callback: "התחברות — חזרה",
        profile_setup: "נתוני פתיחה",
        consent: "הסכמה לתנאים",
        couple_welcome: "ברוכות הבאות — זוגות",
        survey: "סקר",
        survey2: "סקר משתמשות",
        survey3: "סקר התאמות",
      };
      trackPage(viewNames[view] || view, user?.id);
    }
  }, [view, autoLoginDone]);

  // ── Auto-login on mount: Supabase session + legacy fallback ────
  useEffect(() => {
    // Check for secret admin path in URL hash — defer to after auth check
    const isAdminRequest = window.location.hash === `#${ADMIN_SECRET_PATH}`;
    if (isAdminRequest && window.location.hostname === "localhost") {
      setView("admin");
      setAutoLoginDone(true);
      return;
    }

    // Check for OAuth callback (Supabase puts tokens in URL hash or code in search params)
    const hasCode = window.location.search.includes("code=");
    const hasToken = window.location.hash.includes("access_token");
    const isCallback = window.location.pathname === "/auth/callback";
    console.log("[initAuth] URL check:", { href: window.location.href, hasCode, hasToken, isCallback, pathname: window.location.pathname, search: window.location.search });
    if (isCallback || hasToken || hasCode) {
      console.log("[initAuth] → auth_callback");
      setView("auth_callback");
      setAutoLoginDone(true);
      return;
    }

    // Try Supabase session first (only if configured), with timeout
    const initAuth = async () => {
      if (supabase) {
        try {
          const sessionResult = await Promise.race([
            supabase.auth.getSession(),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
          ]);
          const session = sessionResult && "data" in sessionResult ? sessionResult.data.session : null;
          if (session) {
            // Persist tokens in our own storage (Safari ITP resilience)
            saveSupabaseTokens(session.access_token, session.refresh_token);
            try {
              const res = await fetch(`${getApiBaseUrl()}/auth/sync`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({ ...getDeviceInfo(), entry_point: localStorage.getItem("one_entry_point") || null }),
              });
              if (res.ok) {
                const data = await res.json();
                setUser(data);
                saveSession(data);
                if (isAdminRequest && data.email === ADMIN_EMAIL) {
                  setView("admin");
                } else if (pendingMemeDash) {
                  setView("meme_dashboard");
                } else if (pendingAdiDash) {
                  setView("adi_dashboard");
                } else if (data.profile_complete === false) {
                  setView("profile_setup");
                } else if (!data.consent_accepted) {
                  setView("consent");
                } else if (pendingSurvey) {
                  setView("survey");
                } else if (pendingSurvey2) {
                  setView("survey2");
                } else if (pendingSurvey3) {
                  setView("survey3");
                } else {
                  setView("new_chat");
                }
                setAutoLoginDone(true);
                // Register for push notifications (native app only, non-blocking)
                registerPushIfGranted().catch(() => {}); // never asks — the first request is One's own prompt (NewChat)
                return;
              }
            } catch {
              // Fall through to legacy check
            }
          }
        } catch {
          // Supabase blocked or failed — fall through
        }
      }

      // Fallback: legacy localStorage session
      const saved = getSavedSession();
      if (saved) {
        try {
          const res = await fetch(`${getApiBaseUrl()}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: saved.email }),
          });
          const data = await res.json();
          if (data.id) {
            setUser(data);
            if (isAdminRequest && data.email === ADMIN_EMAIL) {
              setView("admin");
            } else if (pendingSurvey) {
              setView("survey");
            } else if (pendingSurvey2) {
              setView("survey2");
            } else if (pendingSurvey3) {
              setView("survey3");
            } else {
              setView("new_chat");
            }
          }
        } catch {
          // Ignore — show landing
        }
      }

      setAutoLoginDone(true);
    };
    initAuth();

    // Listen for auth state changes (only if Supabase configured)
    if (!supabase) return;
    // Note: We do NOT listen for Supabase SIGNED_OUT events here.
    // OTP login creates a self-signed JWT (not a Supabase session), so the
    // Supabase client fires SIGNED_OUT spuriously and causes logout loops.
    // Logout is handled explicitly by handleLogout() and session-expired events.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      () => { /* intentionally empty — logout handled elsewhere */ }
    );

    return () => subscription.unsubscribe();
  }, []);

  // ── Deep link listener for native OAuth callback ──
  // Store OAuth code from deep link (avoids page reload which loses PKCE verifier)
  const [deepLinkCode, setDeepLinkCode] = useState<string | null>(null);

  useEffect(() => {
    if (!isNativeApp()) return;
    const listener = CapApp.addListener("appUrlOpen", ({ url }) => {
      console.log("[deep link]", url);
      if (url.includes("/auth/callback")) {
        const urlObj = new URL(url);
        const code = urlObj.searchParams.get("code");
        // iOS: SFSafariViewController stays on top of the app until closed explicitly
        if (getPlatform() === "ios") Browser.close().catch(() => {});
        if (code) {
          // Store code in state and switch to auth_callback WITHOUT reloading
          setDeepLinkCode(code);
          setView("auth_callback");
        } else {
          // Provider/Supabase error comes back as ?error=…&error_description=… (query or hash).
          // A user cancel just returns to the login screen; anything else is shown there.
          const hash = new URLSearchParams(urlObj.hash.replace(/^#/, ""));
          const err = urlObj.searchParams.get("error") || hash.get("error");
          const desc = urlObj.searchParams.get("error_description") || hash.get("error_description") || "";
          if (err) {
            console.warn("[deep link] OAuth error:", err, desc);
            const cancelled = /cancel/i.test(err) || /cancel/i.test(desc);
            if (!cancelled) setAuthNotice("ההתחברות נכשלה. אפשר לנסות שוב או להתחבר במייל.");
          }
        }
      }
    });
    return () => { listener.then(l => l.remove()); };
  }, []);

  // ── Sync push permission on app resume (native only) ──
  useEffect(() => {
    if (!isNativeApp()) return;
    const listener = CapApp.addListener("appStateChange", ({ isActive }) => {
      if (isActive && user) {
        syncPushPermission().catch(() => {});
      }
    });
    return () => { listener.then(l => l.remove()); };
  }, [user]);

  // Check if should show PWA install (mobile + not standalone)
  function shouldShowPWAInstall(): boolean {
    console.log("[PWA check] isNativeApp:", isNativeApp(), "platform:", getPlatform());
    if (isNativeApp()) return false;
    const isMobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
    console.log("[PWA check] isMobile:", isMobile, "isStandalone:", isStandalone);
    return isMobile && !isStandalone;
  }

  // ── Successful registration ────────────────────────────────────
  function handleRegisterSuccess(u: User) {
    saveSession(u);
    setUser(u);
    setView(isNativeApp() ? "new_chat" : "welcome"); // Skip PWA install on native
  }

  // ── Session expired listener ────────────────────────────────────
  // When apiFetch detects a 401 that can't be refreshed, it fires this event
  useEffect(() => {
    const handler = () => {
      console.warn("[session-expired] Token refresh failed — redirecting to login");
      clearSession();
      clearSupabaseTokens();
      setUser(null);
      setAnalysis(null);
      setAuthNotice("החיבור שלך פג תוקף. יש להתחבר מחדש.");
      setView("auth");
    };
    window.addEventListener("session-expired", handler);
    return () => window.removeEventListener("session-expired", handler);
  }, []);

  // ── Logout ─────────────────────────────────────────────────────
  function handleLogout() {
    // Set entry point for next landing page based on user type
    const isWW = user?.gender === "woman" && !!user?.looking_for_gender && user?.looking_for_gender !== "man";
    if (!isWW && user?.gender) {
      localStorage.setItem("one_entry_point", "main");
    } else {
      localStorage.setItem("one_entry_point", "forwomen");
    }
    // Remove this device's push token while the session is still valid: the unregister request needs the
    // auth token cleared below (before, it raced ahead, got a 401 and the server kept the token).
    // Bounded so sign-out never waits more than 3s (e.g. offline). Resolves immediately on web.
    const pushCleanup = unregisterPush().catch(() => {});
    Promise.race([pushCleanup, new Promise(resolve => setTimeout(resolve, 3000))]).then(() => {
      supabase?.auth.signOut().catch(() => {});
      clearSession();
      clearSupabaseTokens();
      setUser(null);
      setAnalysis(null);
      setView("auth");
    });
  }

  // ── OAuth callback handlers ───────────────────────────────────
  const handleAuthSuccess = useCallback((u: User, profileComplete: boolean) => {
    // Clean URL so refresh doesn't re-trigger auth callback
    window.history.replaceState({}, "", pendingSurvey ? "/survey" : pendingSurvey2 ? "/survey2" : pendingSurvey3 ? "/survey3" : pendingMemeDash ? "/meme-dash-7x9k" : pendingAdiDash ? "/adi-dash-3k7q" : "/");
    saveSession(u);
    setUser(u);
    // Register for push notifications (native app only, non-blocking)
    registerPushIfGranted().catch(() => {}); // never asks — the first request is One's own prompt (NewChat)
    if (pendingMemeDash) {
      setView("meme_dashboard");
    } else if (pendingAdiDash) {
      setView("adi_dashboard");
    } else if (!profileComplete) {
      setView("profile_setup");
    } else if (!u.consent_accepted) {
      setView("consent");
    } else if (pendingSurvey) {
      setView("survey");
    } else if (pendingSurvey2) {
      setView("survey2");
    } else if (pendingSurvey3) {
      setView("survey3");
    } else {
      setView("new_chat");
    }
  }, [pendingSurvey, pendingSurvey2, pendingSurvey3]);

  const handleAuthError = useCallback((message: string) => {
    console.error("[auth callback]", message);
    window.history.replaceState({}, "", "/");
    setView("auth");
  }, []);

  // ── Profile setup complete ────────────────────────────────────
  function handleProfileSetupComplete(u: User) {
    saveSession(u);
    setUser(u);
    setView(entryPoint === "couples" ? "couple_welcome" : "consent");
  }

  function handleCoupleWelcomeComplete(u: User) {
    saveSession(u);
    setUser(u);
    setView("consent");
  }

  function handleConsentComplete(u: User) {
    saveSession(u);
    setUser(u);
    setView(pendingSurvey ? "survey" : pendingSurvey2 ? "survey2" : pendingSurvey3 ? "survey3" : "new_chat");
  }

  // ── Don't render until auto-login check completes ──────────────
  if (!autoLoginDone) {
    return (
      <div style={{ ...styles.app, textAlign: "center", paddingTop: 100 }}>
        <p style={{ color: "#aaa" }}>Loading...</p>
      </div>
    );
  }

  // Hide header in full-screen views
  const showHeader = view !== "landing" && view !== "admin" && view !== "welcome" && view !== "new_chat" && view !== "insights" && view !== "auth" && view !== "auth_callback" && view !== "profile_setup" && view !== "couple_welcome" && view !== "meme_dashboard" && view !== "adi_dashboard" && view !== "survey" && view !== "survey2" && view !== "survey3";

  return (
    <ErrorBoundary>
    <div translate="no" className="notranslate" style={view === "admin" ? { ...styles.app, maxWidth: "100%" } : view === "new_chat" ? { ...styles.app, maxWidth: "100%", padding: 0 } : (view === "landing" || view === "auth") ? { ...styles.app, maxWidth: "100%", padding: 0 } : styles.app}>
      {showHeader && (
        <div style={styles.header}>
          <h1
            style={{ ...styles.title, cursor: "pointer" }}
            onClick={() => { if (user) setView("new_chat"); }}
          >
            One
          </h1>
          {user && (
            <button style={styles.logoutBtn} onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      )}

      {/* Auth screen — OAuth buttons (new default landing) */}
      {(view === "landing" || view === "auth") && (
        <AuthScreen onOtpSuccess={(u, p) => { setAuthNotice(null); handleAuthSuccess(u, p); }} notice={authNotice} entryPoint={entryPoint} onEntryPointChange={setEntryPoint} />
      )}

      {/* OAuth callback — handles redirect from Google/Apple */}
      {view === "auth_callback" && (
        <AuthCallback onSuccess={handleAuthSuccess} onError={handleAuthError} deepLinkCode={deepLinkCode} />
      )}

      {/* Profile setup — after first OAuth sign-in */}
      {view === "profile_setup" && user && (
        <ProfileSetup user={user} onComplete={handleProfileSetupComplete} entryPoint={entryPoint} />
      )}

      {/* Couple welcome — after profile setup for couple testers */}
      {view === "couple_welcome" && user && (
        <CoupleWelcome user={user} onComplete={handleCoupleWelcomeComplete} />
      )}

      {/* Consent — after profile setup, before entering app */}
      {view === "consent" && user && (
        <ConsentScreen user={user} onComplete={handleConsentComplete} />
      )}

      {/* Registration form (legacy fallback) */}
      {view === "register" && (
        <Register onSuccess={handleRegisterSuccess} />
      )}

      {/* Welcome / PWA Install — after fresh registration */}
      {view === "welcome" && user && (
        <PWAInstallFlow
          userName={user.first_name}
          gender={user.gender}
          testUserType={(user as any).test_user_type}
          onComplete={() => setView("new_chat")}
        />
      )}

      {/* PWA Install — after login on mobile */}
      {view === "pwa_install" && user && (
        <PWAInstallFlow
          userName={user.first_name}
          gender={user.gender}
          testUserType={(user as any).test_user_type}
          onComplete={() => setView("new_chat")}
        />
      )}

      {/* Result display */}
      {view === "result" && user && analysis && (
        <Result
          user={{ id: user.id, name: user.first_name, email: user.email }}
          analysis={analysis}
          onReset={() => {
            handleLogout();
          }}
        />
      )}

      {/* Conversation complete — waiting for match */}
      {view === "done" && user && (
        <div style={styles.readyContainer}>
          <h2 style={{ fontSize: 24, marginBottom: 12 }}>!{user.first_name} ,תודה</h2>
          <p style={{ color: "#666", marginBottom: 8, fontSize: 16 }}>
            אנחנו מתחילים לחפש עבורך את ההתאמה המושלמת
          </p>
          <p style={{ color: "#999", fontSize: 14 }}>
            נעדכן אותך ברגע שנמצא {user.looking_for_gender === "woman" ? "מישהי מתאימה" : user.looking_for_gender === "man" ? "מישהו מתאים" : "מישהו/י מתאים/ה"}
          </p>
          <button
            style={{ ...styles.logoutBtn, marginTop: 24 }}
            onClick={() => setView("new_chat")}
          >
            חזרה לדשבורד
          </button>
        </div>
      )}

      {/* Admin view — only accessible via secret hash URL */}
      {view === "admin" && (
        <AdminView
          onBack={() => {
            window.location.hash = "";
            user ? setView("new_chat") : setView("landing");
          }}
          onStartChat={(u) => {
            setAdminViewingUser(true);
            setUser(u as User);
            saveSession(u as User);
            setView("new_chat");
          }}
          onViewDashboard={(u) => {
            setAdminViewingUser(true);
            setUser(u as User);
            saveSession(u as User);
            setView("new_chat");
          }}
          onViewNewChat={(u) => {
            setAdminViewingUser(true);
            setUser(u as User);
            saveSession(u as User);
            setView("new_chat");
          }}
        />
      )}

      {view === "survey" && user && (
        <SurveyPage
          userId={user.id}
          onBack={() => { window.history.replaceState({}, "", "/"); setView("new_chat"); }}
        />
      )}

      {view === "survey2" && user && (
        <SurveyPage2
          userId={user.id}
          onBack={() => { window.history.replaceState({}, "", "/"); setView("new_chat"); }}
        />
      )}

      {view === "survey3" && user && (
        <SurveyPage3
          userId={user.id}
          onBack={() => { window.history.replaceState({}, "", "/"); setView("new_chat"); }}
        />
      )}

      {view === "meme_dashboard" && user && (
        <MemeDashboard userEmail={user.email} onBack={() => setView("new_chat")} />
      )}

      {view === "adi_dashboard" && user && (
        <MarketerDashboard
          userEmail={user.email}
          onBack={() => setView("new_chat")}
          endpoint="/api/adi-dashboard"
          title="דשבורד שיווק"
          linkLabel="joinone.io/barazany"
        />
      )}

      {view === "new_chat" && user && (
        <NewChat
          user={user}
          onBack={() => { setAdminViewingUser(false); setView("admin"); }}
          onNavigate={(v) => setView(v as View)}
          onUserUpdate={(u) => setUser(u)}
          onLogout={handleLogout}
          adminViewing={adminViewingUser}
        />
      )}

      {/* Insights is now rendered inside NewChat via onNavigate */}
    </div>
    </ErrorBoundary>
  );
}
