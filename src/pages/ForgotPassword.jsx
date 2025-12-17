import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { forgotPassword, resetPassword } from "../services/api";
import logo from "../assets/logo.png";
import "../App.css";

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: Code & New Password
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSendCode = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setIsLoading(true);

        try {
            await forgotPassword(email);
            setStep(2);
            setMessage("Verification code sent to your email.");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send code.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            await resetPassword(email, code, newPassword);
            setMessage("Password reset successfully! Redirecting to login...");
            setTimeout(() => navigate("/login"), 2000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password.");
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-card">
                <img src={logo} alt="TechKart Logo" className="navbar-logo-img" style={{ height: '60px', marginBottom: '1rem' }} />
                <h2 className="auth-title">Forgot Password</h2>
                <div className="auth-subtitle">
                    {step === 1 ? "Enter your email to recover your account" : "Reset your password"}
                </div>

                {step === 1 ? (
                    <form onSubmit={handleSendCode} style={{ width: '100%' }}>
                        <div className="auth-input-group">
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (error) setError("");
                                }}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <button type="submit" className="auth-btn" disabled={isLoading}>
                            {isLoading ? "Sending Code..." : "Send Verification Code"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} style={{ width: '100%' }}>
                        <div className="auth-subtitle" style={{ marginBottom: '1rem' }}>
                            Code sent to <strong>{email}</strong>
                        </div>

                        <div className="auth-input-group">
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="Verification Code"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    if (error) setError("");
                                }}
                                required
                                disabled={isLoading}
                                style={{ letterSpacing: '2px', textAlign: 'center' }}
                            />
                        </div>

                        <div className="auth-input-group">
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="New Password"
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    if (error) setError("");
                                }}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="auth-input-group">
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    if (error) setError("");
                                }}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <button type="submit" className="auth-btn" disabled={isLoading}>
                            {isLoading ? "Resetting..." : "Reset Password"}
                        </button>
                    </form>
                )}

                {message && <div style={{ color: 'var(--success-color)', marginTop: '1rem' }}>{message}</div>}
                {error && <div style={{ color: 'var(--error-color)', marginTop: '1rem' }}>{error}</div>}

                <button
                    className="btn btn-secondary"
                    style={{ marginTop: '1.5rem', width: '100%', border: 'none', background: 'transparent', color: 'var(--text-muted)' }}
                    onClick={() => navigate('/login')}
                    disabled={isLoading}
                >
                    Back to Login
                </button>
            </div>
        </div >
    );
};

export default ForgotPassword;
