import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, Moon, ShieldCheck, Sprout, Sun } from "lucide-react";
import { Link } from "react-router-dom";

export default function LoginPage({ theme, onToggleTheme, onSignIn }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await onSignIn({ email, password });
        } catch (requestError) {
            setError(requestError.message || "Unable to sign in. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="login-screen">
            <section className="login-story" aria-label="About AgroConnect">
                <a className="login-brand" href="/" aria-label="AgroConnect home">
                    <span className="brand-symbol"><Sprout size={22} /></span>
                    <span>Agro<span>Connect</span></span>
                </a>
                <div className="login-story-copy">
                    <span className="login-eyebrow"><span /> BUILT FOR RWANDA&apos;S FARMING COMMUNITY</span>
                    <h1>Rooted in community.<br /><em>Growing for tomorrow.</em></h1>
                    <p>Bring your farming records, community insights and agricultural support together in one trusted workspace.</p>
                    <div className="login-pill"><Leaf size={16} />One connected agricultural community</div>
                </div>
                <div className="login-landscape" aria-hidden="true">
                    <div className="sun" />
                    <div className="hill hill-back" />
                    <div className="hill hill-mid" />
                    <div className="hill hill-front" />
                    <div className="field-lines field-lines-one" />
                    <div className="field-lines field-lines-two" />
                    <div className="landscape-caption"><Sprout size={16} />Better records make stronger harvests.</div>
                </div>
                <p className="login-story-footer">Supporting the hands that feed our communities.</p>
            </section>

            <section className="login-panel" aria-labelledby="login-heading">
                <div className="login-panel-top">
                    <button
                        className="icon-button theme-toggle"
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                        aria-pressed={theme === "dark"}
                        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                    >
                        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <span><ShieldCheck size={16} /> Secure workspace</span>
                </div>
                <div className="login-form-wrap">
                    <div className="login-mobile-brand"><span className="brand-symbol"><Sprout size={20} /></span>Agro<span>Connect</span></div>
                    <span className="login-eyebrow login-eyebrow-green">WELCOME BACK</span>
                    <h2 id="login-heading">Access your<br />AgroConnect account</h2>
                    <p className="login-intro">Sign in to manage your farm records and community tools.</p>
                    <form onSubmit={handleSubmit}>
                        <label className="form-label" htmlFor="login-email">Email address</label>
                        <div className="login-input">
                            <Mail size={17} />
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                autoComplete="username"
                                placeholder="you@example.com"
                                required
                            />
                        </div>
                        <label className="form-label password-label" htmlFor="login-password">Password</label>
                        <div className="login-input">
                            <LockKeyhole size={17} />
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                required
                            />
                            <button
                                className="password-visibility"
                                type="button"
                                onClick={() => setShowPassword((value) => !value)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                        {error && <p className="form-error" role="alert">{error}</p>}
                        <button className="login-submit" type="submit" disabled={submitting}>
                            {submitting ? "Signing in…" : "Sign in"}
                            {!submitting && <ArrowRight size={17} />}
                        </button>
                    </form>
                    <p className="account-help">Have an invitation? <Link to="/register">Register for access</Link></p>
                </div>
                <footer className="login-panel-footer"><span>© AgroConnect</span><span>Growing together</span></footer>
            </section>
        </main>
    );
}
