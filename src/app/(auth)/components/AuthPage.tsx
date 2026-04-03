"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLoginMutation, useSignupMutation } from "@/lib/rtk-queries/auth-rtk/authApi"


interface AuthFormProps {
  defaultTab: "login" | "signup"
}

export default function AuthPage({ defaultTab }: AuthFormProps) {
  const router = useRouter()
  const [tab, setTab] = useState<"login" | "signup">(defaultTab)

  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")

  const [login, { isLoading: isLoggingIn, error: loginError }] = useLoginMutation()
  const [signup, { isLoading: isSigningUp, error: signupError }] = useSignupMutation()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { token } = await login({ email: loginEmail, password: loginPassword }).unwrap()
// ✅ Replace with this:
document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
localStorage.setItem("token", token)

router.push("/home")
    } catch (_) {}
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { token } = await signup({ email: signupEmail, password: signupPassword }).unwrap()
// ✅ Replace with this:
document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
// localStorage.setItem("token", token)

router.push("/home")
    } catch (_) {}
  }

  const getErrorMessage = (error: unknown): string => {
    if (!error) return ""
    if (typeof error === "object" && error !== null) {
      const e = error as { data?: { message?: string }; error?: string }
      return e.data?.message || e.error || "Something went wrong"
    }
    return "Something went wrong"
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap');

        :root {
          --bg-deep: #040B14;
          --bg-panel: #070F1A;
          --bg-card: #0C1829;
          --border: rgba(0,210,255,0.12);
          --border-hover: rgba(0,210,255,0.28);
          --cyan: #00D2FF;
          --cyan-dim: rgba(0,210,255,0.15);
          --cyan-glow: rgba(0,210,255,0.35);
          --text-primary: #EEF4FF;
          --text-secondary: rgba(200,220,255,0.55);
          --text-accent: #00D2FF;
          --node-a: #00D2FF;
          --node-b: #7B61FF;
          --node-c: #00FFB2;
          --node-d: #FF6B6B;
          --node-e: #FFB800;
        }

        .auth-root {
          font-family: 'Syne', sans-serif;
          min-height: 100vh;
          background: var(--bg-deep);
          display: flex;
          overflow: hidden;
        }

        /* ── LEFT PANEL ── */
        .auth-left {
          flex: 0 0 480px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 56px 52px;
          background: var(--bg-panel);
          position: relative;
          z-index: 2;
          border-right: 1px solid var(--border);
        }

        .auth-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 60% 60% at 20% 110%, rgba(0,210,255,0.06) 0%, transparent 70%);
          pointer-events: none;
        }

        /* Logo */
        .logo-mark {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 44px;
        }
        .logo-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, rgba(0,210,255,0.2) 0%, rgba(123,97,255,0.2) 100%);
          border: 1px solid rgba(0,210,255,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-text {
          font-size: 17px;
          font-weight: 700;
          letter-spacing: -0.3px;
          color: var(--text-primary);
        }
        .logo-text span {
          color: var(--cyan);
        }

        /* Heading */
        .auth-heading {
          font-size: 28px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.2;
          margin-bottom: 6px;
          letter-spacing: -0.5px;
        }
        .auth-subheading {
          font-size: 13.5px;
          color: var(--text-secondary);
          font-family: 'JetBrains Mono', monospace;
          font-weight: 300;
          margin-bottom: 36px;
          letter-spacing: 0.2px;
        }

        /* Tab switcher */
        .tab-bar {
          display: flex;
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 32px;
          gap: 4px;
        }
        .tab-btn {
          flex: 1;
          padding: 9px 0;
          border-radius: 9px;
          border: none;
          cursor: pointer;
          font-family: 'Syne', sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          transition: all 0.2s ease;
          background: transparent;
          color: var(--text-secondary);
        }
        .tab-btn.active {
          background: linear-gradient(135deg, rgba(0,210,255,0.18) 0%, rgba(123,97,255,0.18) 100%);
          color: var(--text-primary);
          border: 1px solid rgba(0,210,255,0.25);
          box-shadow: 0 0 16px rgba(0,210,255,0.1);
        }
        .tab-btn:hover:not(.active) {
          color: rgba(200,220,255,0.8);
          background: rgba(255,255,255,0.04);
        }

        /* Form */
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-bottom: 6px;
        }
        .field-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.8px;
          font-family: 'JetBrains Mono', monospace;
          margin-bottom: 7px;
          display: block;
        }
        .field-input {
          width: 100%;
          background: rgba(0,0,0,0.35) !important;
          border: 1px solid var(--border) !important;
          border-radius: 10px !important;
          color: var(--text-primary) !important;
          font-family: 'JetBrains Mono', monospace !important;
          font-size: 13.5px !important;
          padding: 11px 14px !important;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none !important;
          box-sizing: border-box;
        }
        .field-input::placeholder {
          color: rgba(150,180,220,0.3) !important;
        }
        .field-input:focus {
          border-color: rgba(0,210,255,0.45) !important;
          box-shadow: 0 0 0 3px rgba(0,210,255,0.08), inset 0 0 0 1px rgba(0,210,255,0.1) !important;
        }

        /* Row for Remember + Forgot */
        .row-extras {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 14px;
          margin-bottom: 22px;
        }
        .remember-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12.5px;
          color: var(--text-secondary);
          cursor: pointer;
          user-select: none;
        }
        .remember-checkbox {
          width: 15px;
          height: 15px;
          accent-color: var(--cyan);
          cursor: pointer;
        }
        .forgot-link {
          font-size: 12.5px;
          color: var(--cyan);
          text-decoration: none;
          opacity: 0.85;
          transition: opacity 0.15s;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Syne', sans-serif;
        }
        .forgot-link:hover { opacity: 1; }

        /* CTA Button */
        .cta-btn {
          width: 100%;
          padding: 12px;
          border-radius: 11px;
          border: none;
          cursor: pointer;
          font-family: 'Syne', sans-serif;
          font-size: 14.5px;
          font-weight: 700;
          letter-spacing: 0.3px;
          background: linear-gradient(135deg, #00D2FF 0%, #7B61FF 100%);
          color: #040B14;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 24px rgba(0,210,255,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          position: relative;
          overflow: hidden;
        }
        .cta-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .cta-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(0,210,255,0.35);
        }
        .cta-btn:active:not(:disabled) { transform: translateY(0); }
        .cta-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        /* Error */
        .error-msg {
          font-size: 12.5px;
          color: #FF6B6B;
          background: rgba(255,107,107,0.08);
          border: 1px solid rgba(255,107,107,0.2);
          border-radius: 9px;
          padding: 9px 13px;
          margin-bottom: 14px;
          font-family: 'JetBrains Mono', monospace;
        }

        /* Footer toggle */
        .auth-footer {
          text-align: center;
          margin-top: 26px;
          font-size: 13px;
          color: var(--text-secondary);
        }
        .auth-footer button {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--cyan);
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 600;
          padding: 0;
          margin-left: 4px;
          transition: opacity 0.15s;
        }
        .auth-footer button:hover { opacity: 0.8; }

        /* ── RIGHT PANEL ── */
        .auth-right {
          flex: 1;
          position: relative;
          background: var(--bg-deep);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 48px;
        }

        /* Grid bg */
        .grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,210,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,210,255,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        /* Glow orbs */
        .orb-1 {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,210,255,0.09) 0%, transparent 70%);
          top: 10%;
          right: -60px;
          pointer-events: none;
        }
        .orb-2 {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(123,97,255,0.1) 0%, transparent 70%);
          bottom: 5%;
          left: 10%;
          pointer-events: none;
        }

        /* Right content */
        .right-content {
          position: relative;
          z-index: 2;
          text-align: center;
          max-width: 580px;
          width: 100%;
        }

        .right-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(0,210,255,0.08);
          border: 1px solid rgba(0,210,255,0.2);
          border-radius: 100px;
          padding: 5px 14px 5px 10px;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--cyan);
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.5px;
          margin-bottom: 28px;
        }
        .badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--cyan);
          animation: pulse-dot 2s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.75); }
        }

        .right-title {
          font-size: 36px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.15;
          letter-spacing: -1px;
          margin-bottom: 14px;
        }
        .right-title .highlight {
          background: linear-gradient(135deg, #00D2FF, #7B61FF);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .right-desc {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.7;
          max-width: 400px;
          margin: 0 auto 44px;
        }

        /* SVG Canvas */
        .sysdesign-canvas {
          width: 100%;
          max-width: 560px;
          height: 300px;
          position: relative;
        }

        /* Node animations */
        @keyframes node-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes dash-flow {
          to { stroke-dashoffset: -30; }
        }
        @keyframes node-pulse {
          0%, 100% { opacity: 0.6; r: 5; }
          50% { opacity: 1; r: 7; }
        }
        @keyframes label-fade {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .node-group {
          animation: node-float 4s ease-in-out infinite;
        }
        .node-group:nth-child(2) { animation-delay: 0.8s; }
        .node-group:nth-child(3) { animation-delay: 1.6s; }
        .node-group:nth-child(4) { animation-delay: 2.2s; }
        .node-group:nth-child(5) { animation-delay: 0.4s; }

        .flow-edge {
          stroke-dasharray: 6 4;
          animation: dash-flow 1.8s linear infinite;
        }
        .flow-edge:nth-child(2) { animation-delay: 0.4s; }
        .flow-edge:nth-child(3) { animation-delay: 0.9s; }
        .flow-edge:nth-child(4) { animation-delay: 1.3s; }

        .ping-ring {
          animation: node-pulse 2.5s ease-in-out infinite;
        }

        .ai-chip {
          animation: node-float 3s ease-in-out infinite;
          animation-delay: 1s;
        }

        /* Feature pills at bottom */
        .feature-pills {
          display: flex;
          gap: 10px;
          justify-content: center;
          margin-top: 40px;
          flex-wrap: wrap;
        }
        .pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 100px;
          padding: 6px 14px;
          font-size: 12px;
          color: rgba(200,220,255,0.6);
          font-family: 'JetBrains Mono', monospace;
          font-weight: 400;
        }
        .pill-icon { font-size: 14px; }

        /* Spinner */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(4,11,20,0.3);
          border-top-color: #040B14;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }

        @media (max-width: 900px) {
          .auth-right { display: none; }
          .auth-left { flex: 1; }
        }
      `}</style>

      <div className="auth-root">
        {/* ── LEFT: Form Panel ── */}
        <div className="auth-left">
          {/* Logo */}
          <div className="logo-mark">
            <div className="logo-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L14 5V11L9 14L4 11V5L9 2Z" stroke="#00D2FF" strokeWidth="1.4" fill="none"/>
                <circle cx="9" cy="8" r="2" fill="#00D2FF" opacity="0.8"/>
                <line x1="9" y1="2" x2="9" y2="5.5" stroke="#7B61FF" strokeWidth="1.2"/>
                <line x1="14" y1="5" x2="11" y2="6.5" stroke="#7B61FF" strokeWidth="1.2"/>
                <line x1="14" y1="11" x2="11" y2="9.5" stroke="#7B61FF" strokeWidth="1.2"/>
              </svg>
            </div>
            <span className="logo-text">sys<span>arc</span></span>
          </div>

          {/* Heading */}
          <h1 className="auth-heading">
            {tab === "login" ? "Welcome back." : "Start building."}
          </h1>
          <p className="auth-subheading">
            {tab === "login" ? "// sign in to your workspace" : "// create your account"}
          </p>

          {/* Tab switcher */}
          <div className="tab-bar">
            <button
              className={`tab-btn${tab === "login" ? " active" : ""}`}
              onClick={() => setTab("login")}
            >
              Sign In
            </button>
            <button
              className={`tab-btn${tab === "signup" ? " active" : ""}`}
              onClick={() => setTab("signup")}
            >
              Sign Up
            </button>
          </div>

          {/* LOGIN FORM */}
          {tab === "login" && (
            <form onSubmit={handleLogin}>
              <div className="field-group">
                <div>
                  <label className="field-label" htmlFor="login-email">Email address</label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@company.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="••••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="field-input"
                  />
                </div>
              </div>

              <div className="row-extras">
                <label className="remember-label">
                  <input type="checkbox" className="remember-checkbox" />
                  Remember me
                </label>
                <button type="button" className="forgot-link">Forgot password?</button>
              </div>

              {loginError && (
                <p className="error-msg">{getErrorMessage(loginError)}</p>
              )}

              <button type="submit" className="cta-btn" disabled={isLoggingIn}>
                {isLoggingIn ? (
                  <><span className="spinner" /> Signing in…</>
                ) : (
                  <>Sign In →</>
                )}
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {tab === "signup" && (
            <form onSubmit={handleSignup}>
              <div className="field-group">
                <div>
                  <label className="field-label" htmlFor="signup-email">Email address</label>
                  <input
                    id="signup-email"
                    type="email"
                    placeholder="you@company.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="signup-password">Password</label>
                  <input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className="field-input"
                  />
                </div>
              </div>

              <div style={{ height: 22 }} />

              {signupError && (
                <p className="error-msg">{getErrorMessage(signupError)}</p>
              )}

              <button type="submit" className="cta-btn" disabled={isSigningUp}>
                {isSigningUp ? (
                  <><span className="spinner" /> Creating account…</>
                ) : (
                  <>Create Account →</>
                )}
              </button>
            </form>
          )}

          {/* Footer */}
          <p className="auth-footer">
            {tab === "login" ? (
              <>Don&apos;t have an account?
                <button onClick={() => setTab("signup")}>Sign up free</button>
              </>
            ) : (
              <>Already have an account?
                <button onClick={() => setTab("login")}>Sign in</button>
              </>
            )}
          </p>
        </div>

        {/* ── RIGHT: Visual Panel ── */}
        <div className="auth-right">
          <div className="grid-bg" />
          <div className="orb-1" />
          <div className="orb-2" />

          <div className="right-content">
            <div className="right-badge">
              <span className="badge-dot" />
              AI-POWERED · REAL-TIME COLLABORATION
            </div>

            <h2 className="right-title">
              Design systems<br />
              with <span className="highlight">AI intelligence</span>
            </h2>

            <p className="right-desc">
              Architect, visualize, and iterate on distributed systems collaboratively — with AI that understands your infrastructure context.
            </p>

            {/* SVG System Design Canvas */}
            <div className="sysdesign-canvas">
              <svg
                viewBox="0 0 560 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ width: "100%", height: "100%" }}
              >
                {/* ── Background card ── */}
                <rect x="10" y="10" width="540" height="280" rx="16"
                  fill="rgba(7,15,26,0.7)"
                  stroke="rgba(0,210,255,0.1)"
                  strokeWidth="1"
                />

                {/* ── Canvas toolbar hint ── */}
                <rect x="26" y="24" width="120" height="22" rx="5"
                  fill="rgba(0,210,255,0.07)" stroke="rgba(0,210,255,0.15)" strokeWidth="0.7"
                />
                <circle cx="37" cy="35" r="4" fill="rgba(0,210,255,0.4)" />
                <circle cx="50" cy="35" r="4" fill="rgba(123,97,255,0.4)" />
                <circle cx="63" cy="35" r="4" fill="rgba(0,255,178,0.4)" />
                <rect x="76" y="32" width="28" height="5" rx="2" fill="rgba(255,255,255,0.08)" />
                <rect x="110" y="32" width="28" height="5" rx="2" fill="rgba(255,255,255,0.08)" />

                {/* ── EDGES (drawn first, behind nodes) ── */}
                {/* Client → Load Balancer */}
                <line x1="120" y1="100" x2="185" y2="140"
                  stroke="rgba(0,210,255,0.3)" strokeWidth="1.5"
                  className="flow-edge"
                  strokeDasharray="6 4"
                />
                {/* Load Balancer → API 1 */}
                <line x1="225" y1="148" x2="295" y2="108"
                  stroke="rgba(0,210,255,0.25)" strokeWidth="1.5"
                  className="flow-edge"
                  strokeDasharray="6 4"
                />
                {/* Load Balancer → API 2 */}
                <line x1="225" y1="155" x2="295" y2="190"
                  stroke="rgba(0,210,255,0.25)" strokeWidth="1.5"
                  className="flow-edge"
                  strokeDasharray="6 4"
                />
                {/* API 1 → DB */}
                <line x1="340" y1="108" x2="400" y2="135"
                  stroke="rgba(123,97,255,0.3)" strokeWidth="1.5"
                  className="flow-edge"
                  strokeDasharray="6 4"
                />
                {/* API 2 → DB */}
                <line x1="340" y1="190" x2="400" y2="165"
                  stroke="rgba(123,97,255,0.3)" strokeWidth="1.5"
                  className="flow-edge"
                  strokeDasharray="6 4"
                />
                {/* API 1 → Cache */}
                <line x1="340" y1="100" x2="405" y2="80"
                  stroke="rgba(0,255,178,0.25)" strokeWidth="1.2"
                  className="flow-edge"
                  strokeDasharray="5 4"
                />
                {/* AI chip connection */}
                <line x1="280" y1="148" x2="280" y2="230"
                  stroke="rgba(123,97,255,0.2)" strokeWidth="1"
                  strokeDasharray="4 5"
                />

                {/* ── NODE: Client ── */}
                <g className="node-group">
                  <rect x="60" y="78" width="60" height="44" rx="9"
                    fill="rgba(0,210,255,0.1)" stroke="rgba(0,210,255,0.4)" strokeWidth="1.2"
                  />
                  <text x="90" y="97" textAnchor="middle" fill="#00D2FF" fontSize="16">⬡</text>
                  <text x="90" y="111" textAnchor="middle" fill="rgba(0,210,255,0.8)" fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace">CLIENT</text>
                  <circle cx="120" cy="100" r="3" fill="#00D2FF" className="ping-ring" />
                </g>

                {/* ── NODE: Load Balancer ── */}
                <g className="node-group" style={{ animationDelay: "0.8s" }}>
                  <rect x="168" y="126" width="70" height="44" rx="9"
                    fill="rgba(255,184,0,0.1)" stroke="rgba(255,184,0,0.45)" strokeWidth="1.2"
                  />
                  <text x="203" y="145" textAnchor="middle" fill="#FFB800" fontSize="14">⚖</text>
                  <text x="203" y="160" textAnchor="middle" fill="rgba(255,184,0,0.8)" fontSize="8"
                    fontFamily="JetBrains Mono, monospace">LOAD BAL</text>
                  <circle cx="225" cy="148" r="3" fill="#FFB800" className="ping-ring" style={{ animationDelay: "0.5s" }} />
                </g>

                {/* ── NODE: API Server 1 ── */}
                <g className="node-group" style={{ animationDelay: "1.6s" }}>
                  <rect x="290" y="82" width="60" height="44" rx="9"
                    fill="rgba(0,255,178,0.1)" stroke="rgba(0,255,178,0.4)" strokeWidth="1.2"
                  />
                  <text x="320" y="100" textAnchor="middle" fill="#00FFB2" fontSize="14">⬡</text>
                  <text x="320" y="116" textAnchor="middle" fill="rgba(0,255,178,0.8)" fontSize="8"
                    fontFamily="JetBrains Mono, monospace">API / 1</text>
                  <circle cx="295" cy="108" r="3" fill="#00FFB2" className="ping-ring" style={{ animationDelay: "1s" }} />
                </g>

                {/* ── NODE: API Server 2 ── */}
                <g className="node-group" style={{ animationDelay: "2.2s" }}>
                  <rect x="290" y="168" width="60" height="44" rx="9"
                    fill="rgba(0,255,178,0.1)" stroke="rgba(0,255,178,0.4)" strokeWidth="1.2"
                  />
                  <text x="320" y="186" textAnchor="middle" fill="#00FFB2" fontSize="14">⬡</text>
                  <text x="320" y="202" textAnchor="middle" fill="rgba(0,255,178,0.8)" fontSize="8"
                    fontFamily="JetBrains Mono, monospace">API / 2</text>
                </g>

                {/* ── NODE: Database ── */}
                <g className="node-group" style={{ animationDelay: "0.4s" }}>
                  <rect x="393" y="125" width="64" height="44" rx="9"
                    fill="rgba(123,97,255,0.12)" stroke="rgba(123,97,255,0.45)" strokeWidth="1.2"
                  />
                  <text x="425" y="143" textAnchor="middle" fill="#7B61FF" fontSize="15">⬡</text>
                  <text x="425" y="159" textAnchor="middle" fill="rgba(123,97,255,0.85)" fontSize="8"
                    fontFamily="JetBrains Mono, monospace">POSTGRES</text>
                  <circle cx="457" cy="147" r="3" fill="#7B61FF" className="ping-ring" style={{ animationDelay: "1.5s" }} />
                </g>

                {/* ── NODE: Cache ── */}
                <g className="node-group" style={{ animationDelay: "1.2s" }}>
                  <rect x="393" y="56" width="60" height="38" rx="9"
                    fill="rgba(255,107,107,0.1)" stroke="rgba(255,107,107,0.35)" strokeWidth="1.2"
                  />
                  <text x="423" y="73" textAnchor="middle" fill="#FF6B6B" fontSize="13">⚡</text>
                  <text x="423" y="86" textAnchor="middle" fill="rgba(255,107,107,0.8)" fontSize="8"
                    fontFamily="JetBrains Mono, monospace">REDIS</text>
                </g>

                {/* ── AI Chip (center bottom) ── */}
                <g className="ai-chip">
                  <rect x="240" y="222" width="80" height="38" rx="10"
                    fill="rgba(123,97,255,0.15)"
                    stroke="rgba(123,97,255,0.5)"
                    strokeWidth="1.5"
                  />
                  <rect x="250" y="228" width="60" height="26" rx="6"
                    fill="rgba(123,97,255,0.08)"
                  />
                  {/* CPU pins */}
                  {[0,1,2,3].map(i => (
                    <line key={`pt${i}`} x1={248 + i * 8} y1="222" x2={248 + i * 8} y2="218"
                      stroke="rgba(123,97,255,0.4)" strokeWidth="1"
                    />
                  ))}
                  {[0,1,2,3].map(i => (
                    <line key={`pb${i}`} x1={248 + i * 8} y1="260" x2={248 + i * 8} y2="264"
                      stroke="rgba(123,97,255,0.4)" strokeWidth="1"
                    />
                  ))}
                  <text x="280" y="238" textAnchor="middle" fill="#7B61FF" fontSize="8"
                    fontFamily="JetBrains Mono, monospace" fontWeight="500">AI ENGINE</text>
                  <text x="280" y="251" textAnchor="middle" fill="rgba(123,97,255,0.6)" fontSize="7"
                    fontFamily="JetBrains Mono, monospace">v2.4 · active</text>
                </g>

                {/* ── Collaboration cursors ── */}
                <g style={{ opacity: 0.65 }}>
                  {/* Cursor 1 */}
                  <polygon points="460,220 460,235 464,231 467,238 469,237 466,230 471,230"
                    fill="#00D2FF" stroke="rgba(7,15,26,0.8)" strokeWidth="0.8"
                  />
                  <rect x="472" y="218" width="34" height="13" rx="4" fill="rgba(0,210,255,0.25)" />
                  <text x="489" y="228" textAnchor="middle" fill="#00D2FF" fontSize="7.5"
                    fontFamily="JetBrains Mono, monospace">alex</text>
                  {/* Cursor 2 */}
                  <polygon points="490,240 490,255 494,251 497,258 499,257 496,250 501,250"
                    fill="#00FFB2" stroke="rgba(7,15,26,0.8)" strokeWidth="0.8"
                  />
                  <rect x="502" y="238" width="34" height="13" rx="4" fill="rgba(0,255,178,0.2)" />
                  <text x="519" y="248" textAnchor="middle" fill="#00FFB2" fontSize="7.5"
                    fontFamily="JetBrains Mono, monospace">sam</text>
                </g>
              </svg>
            </div>

            {/* Feature pills */}
            <div className="feature-pills">
              <span className="pill"><span className="pill-icon">⚡</span>Real-time sync</span>
              <span className="pill"><span className="pill-icon">🤖</span>AI suggestions</span>
              <span className="pill"><span className="pill-icon">🔗</span>Version control</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}