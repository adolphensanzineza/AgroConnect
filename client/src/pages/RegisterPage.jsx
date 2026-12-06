import React, { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Leaf, LockKeyhole, Mail, Moon, ShieldCheck, Sprout, Sun } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api.js";

const roleLabels = {
    admin: "Administrator",
    farmer: "Farmer",
    officer: "Agricultural officer"
};

export default function RegisterPage({ theme, onToggleTheme }) {
    const [searchParams] = useSearchParams();
    const initialToken = searchParams.get("invite") || "";
    const [token, setToken] = useState(initialToken);
    const [tokenToValidate, setTokenToValidate] = useState(initialToken);
    const [validationAttempt, setValidationAttempt] = useState(0);
    const [invitation, setInvitation] = useState(null);
    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [phone, setPhone] = useState("");
    const [location, setLocation] = useState("");
    const [validating, setValidating] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [registered, setRegistered] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!tokenToValidate) return undefined;
        let active = true;
        setInvitation(null);
        setError("");
        setValidating(true);

        apiRequest("/api/auth/invitations/validate", {
            method: "POST",
            body: JSON.stringify({ token: tokenToValidate.trim() })
        })
            .then((result) => {
                if (active) setInvitation(result.invitation);
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            })
            .finally(() => {
                if (active) setValidating(false);
            });

        return () => { active = false; };
    }, [tokenToValidate, validationAttempt]);

    function validateToken(event) {
        event.preventDefault();
        setError("");
        setTokenToValidate(token.trim());
        setValidationAttempt((attempt) => attempt + 1);
    }

    async function submitRegistration(event) {
        event.preventDefault();
        setError("");
        if (password !== passwordConfirmation) {
            setError("The passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            await apiRequest("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    token: tokenToValidate.trim(),
                    full_name: fullName,
                    email: invitation.email,
                    password,
                    phone,
                    location
                })
            });
            setRegistered(true);
        } catch (requestError) {
            setError(requestError.message);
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
                    <span className="login-eyebrow"><span /> GROWING TOGETHER</span>
                    <h1>Join a community<br /><em>rooted in growth.</em></h1>
                    <p>Use your administrator-issued invitation to create a secure AgroConnect account for your role.</p>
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

            <section className="login-panel" aria-labelledby="register-heading">
                <div className="login-panel-top">
                    <button
                        className="icon-button theme-toggle"
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                        aria-pressed={theme === "dark"}
                    >
                        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <span><ShieldCheck size={16} /> Invitation-only registration</span>
                </div>
                <div className="login-form-wrap">
                    <div className="login-mobile-brand"><span className="brand-symbol"><Sprout size={20} /></span>Agro<span>Connect</span></div>
                    <span className="login-eyebrow login-eyebrow-green">CREATE YOUR ACCOUNT</span>
                    <h2 id="register-heading">Join AgroConnect</h2>
                    <p className="login-intro">Registration requires a one-time invitation from an administrator.</p>

                    {!invitation ? (
                        <form onSubmit={validateToken}>
                            <label className="form-label" htmlFor="register-invite">Invitation token</label>
                            <div className="login-input">
                                <LockKeyhole size={17} />
                                <input
                                    id="register-invite"
                                    value={token}
                                    onChange={(event) => setToken(event.target.value)}
                                    autoComplete="off"
                                    required
                                    placeholder="Paste your invitation token"
                                />
                            </div>
                            {error && <p className="form-error" role="alert">{error}</p>}
                            <button className="login-submit" type="submit" disabled={validating || !token.trim()}>
                                {validating ? "Checking invitation…" : "Continue"}
                                {!validating && <ArrowRight size={17} />}
                            </button>
                        </form>
                    ) : registered ? (
                        <div className="registration-success" role="status">
                            <BadgeCheck size={28} />
                            <strong>Account created</strong>
                            <p>Your {roleLabels[invitation.role]} account is ready. Sign in to continue.</p>
                            <Link className="login-submit" to="/">Go to sign in <ArrowRight size={17} /></Link>
                        </div>
                    ) : (
                        <form onSubmit={submitRegistration}>
                            <div className="invitation-summary">
                                <strong>{roleLabels[invitation.role]}</strong>
                                <span>Invited email: {invitation.email}</span>
                            </div>
                            <label className="form-label" htmlFor="register-name">Full name</label>
                            <div className="login-input">
                                <input
                                    id="register-name"
                                    value={fullName}
                                    onChange={(event) => setFullName(event.target.value)}
                                    autoComplete="name"
                                    maxLength="150"
                                    required
                                />
                            </div>
                            <label className="form-label password-label" htmlFor="register-password">Password</label>
                            <div className="login-input">
                                <LockKeyhole size={17} />
                                <input
                                    id="register-password"
                                    type="password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    autoComplete="new-password"
                                    minLength="8"
                                    maxLength="72"
                                    required
                                />
                            </div>
                            <label className="form-label password-label" htmlFor="register-password-confirm">Confirm password</label>
                            <div className="login-input">
                                <LockKeyhole size={17} />
                                <input
                                    id="register-password-confirm"
                                    type="password"
                                    value={passwordConfirmation}
                                    onChange={(event) => setPasswordConfirmation(event.target.value)}
                                    autoComplete="new-password"
                                    minLength="8"
                                    maxLength="72"
                                    required
                                />
                            </div>
                            {invitation.role === "farmer" && (
                                <>
                                    <label className="form-label password-label" htmlFor="register-phone">Phone number</label>
                                    <div className="login-input">
                                        <input
                                            id="register-phone"
                                            type="tel"
                                            value={phone}
                                            onChange={(event) => setPhone(event.target.value)}
                                            maxLength="20"
                                            autoComplete="tel"
                                            required
                                        />
                                    </div>
                                    <label className="form-label password-label" htmlFor="register-location">Farm location</label>
                                    <div className="login-input">
                                        <input
                                            id="register-location"
                                            value={location}
                                            onChange={(event) => setLocation(event.target.value)}
                                            maxLength="150"
                                            autoComplete="address-level2"
                                            required
                                        />
                                    </div>
                                </>
                            )}
                            {error && <p className="form-error" role="alert">{error}</p>}
                            <button className="login-submit" type="submit" disabled={submitting}>
                                {submitting ? "Creating account…" : "Create account"}
                                {!submitting && <ArrowRight size={17} />}
                            </button>
                        </form>
                    )}
                    <p className="account-help"><Mail size={13} /> <Link to="/">Back to sign in</Link></p>
                </div>
                <footer className="login-panel-footer"><span>© AgroConnect</span><span>Growing together</span></footer>
            </section>
        </main>
    );
}
