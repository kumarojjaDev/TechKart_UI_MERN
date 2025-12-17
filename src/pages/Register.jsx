import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { sendVerificationCode, verifyCode, register } from '../services/api';
import logo from "../assets/logo.png";
import '../App.css';

const Register = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Password
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSendCode = async (e) => {
        e.preventDefault();
        try {
            await sendVerificationCode(email);
            setMessage('Verification code sent to your email.');
            setStep(2);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to send code.');
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        try {
            await verifyCode(email, code);
            setMessage('Email verified. Please set your password.');
            setStep(3);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Invalid code.');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await register(email, password);
            setMessage('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Registration failed.');
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className="auth-card">
                <img src={logo} alt="TechKart Logo" className="navbar-logo-img" style={{ height: '60px', marginBottom: '1rem' }} />
                <h2 className="auth-title">Create Account</h2>
                <div className="auth-subtitle">Join TechKart today</div>

                {message && <div style={{ color: 'var(--accent-color)', marginBottom: '1rem', textAlign: 'center' }}>{message}</div>}

                {step === 1 && (
                    <form onSubmit={handleSendCode} style={{ width: '100%' }}>
                        <div className="auth-input-group">
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="auth-btn">Send Verification Code</button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyCode} style={{ width: '100%' }}>
                        <div className="auth-subtitle">
                            Enter the code sent to <strong>{email}</strong>
                        </div>
                        <div className="auth-input-group">
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="123456"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                required
                                maxLength={6}
                                style={{ letterSpacing: '0.2em', textAlign: 'center', fontSize: '1.2rem' }}
                            />
                        </div>
                        <button type="submit" className="auth-btn">Verify Email</button>
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="btn btn-secondary"
                            style={{ marginTop: '0.5rem', width: '100%' }}
                        >
                            Change Email
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleRegister} style={{ width: '100%' }}>
                        <div className="auth-subtitle">
                            Set a password to complete registration.
                        </div>
                        <div className="auth-input-group">
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                        <button type="submit" className="auth-btn">Complete Registration</button>
                    </form>
                )}

                <p style={{ marginTop: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
