import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Mail, Lock, KeyRound, ArrowRight, AlertCircle, ChevronLeft, CheckCircle, Smartphone, RefreshCw, ShieldCheck } from 'lucide-react';
import logo from '../assets/logo.png';
import { useLoginMutation } from '../services/providerApi';

export function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { forgotPassword, setAuthenticated } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6 digit OTP
    const [error, setError] = useState('');
    const [view, setView] = useState<'login' | 'forgot' | 'otp' | 'reset-password' | 'success'>('login');
    const [timer, setTimer] = useState(0);
    const [loginMutation, { isLoading: isLoggingIn }] = useLoginMutation();

    const resolveErrorMessage = (err: unknown, fallback: string) => {
        if (!err) return fallback;
        if (typeof err === 'string') return err;
        const data = (err as { data?: unknown; error?: unknown })?.data;
        if (data) {
            if (typeof data === 'string') return data;
            if (typeof (data as { message?: unknown })?.message === 'string') return (data as { message: string }).message;
            const errors = (data as { errors?: Array<{ message?: string }> })?.errors;
            if (Array.isArray(errors) && errors[0]?.message) {
                return errors[0].message;
            }
        }
        const errorValue = (err as { error?: unknown })?.error;
        if (typeof errorValue === 'string') return errorValue;
        return fallback;
    };

    const extractToken = (payload: any) => {
        if (!payload) return null;
        const candidates = [
            payload.accessToken,
            payload.token,
            payload.access_token,
            payload?.session?.accessToken,
            payload?.session?.access_token,
            payload?.data?.accessToken,
            payload?.data?.token,
            payload?.data?.access_token,
            payload?.data?.session?.accessToken,
            payload?.data?.session?.access_token,
        ];
        return candidates.find((value) => typeof value === 'string' && value.length > 0) ?? null;
    };

    const extractUser = (payload: any) => {
        if (!payload) return null;
        return payload.user || payload?.data?.user || null;
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const response = await loginMutation({ email, password }).unwrap();
            const token = extractToken(response);
            if (token) {
                localStorage.setItem('accessToken', token);
            }
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', email);
            const user = extractUser(response);
            const userName =
                user?.name ||
                user?.fullName ||
                user?.restaurantName ||
                user?.providerName;
            if (typeof userName === 'string' && userName.length > 0) {
                localStorage.setItem('userName', userName);
            }
            if (typeof user?.id === 'string' && user.id.length > 0) {
                localStorage.setItem('userId', user.id);
            }
            setAuthenticated(true);
            const redirectTo =
                (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(resolveErrorMessage(err, 'Invalid credentials. Access denied.'));
        }
    };

    const handleForgot = async (e: React.FormEvent) => {
        e.preventDefault();
        await forgotPassword(email);
        setView('otp');
        setTimer(59);
    };

    const handleResendCode = async () => {
        if (timer === 0) {
            await forgotPassword(email);
            setTimer(59);
        }
    };

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.join('').length === 6) {
            setView('reset-password');
        } else {
            setError('Please enter a valid 6-digit code.');
        }
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword === confirmPassword) {
            setView('success');
        } else {
            setError('Passwords do not match.');
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length <= 1) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            // Auto focus next input
            if (value && index < 5) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                nextInput?.focus();
            }
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-200/10 rounded-full blur-[150px]" />

            <div className="w-full max-w-[480px] relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-10">
                    <div className="inline-flex p-4 bg-white rounded-[32px] mb-6 shadow-xl ring-1 ring-gray-100 items-center justify-center">
                        <img src={logo} alt="DineFive" className="h-12 w-12 object-contain" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Provider Portal</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">DineFive Provider Hub</p>
                </div>

                <Card className="p-10 border-none shadow-2xl shadow-gray-200/50 bg-white/80 backdrop-blur-xl rounded-[48px]">
                    {view === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-6">
                            {/* Auth Tabs */}
                            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 rounded-[20px] mb-8">
                                <button
                                    type="button"
                                    className="py-3 text-[11px] font-black uppercase tracking-widest rounded-[16px] bg-white text-primary shadow-sm ring-1 ring-black/5 transition-all"
                                >
                                    Sign In
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate('/register')}
                                    className="py-3 text-[11px] font-black uppercase tracking-widest rounded-[16px] text-gray-400 hover:text-gray-600 hover:bg-white/50 transition-all"
                                >
                                    Register
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="provider@restaurant.com"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-1">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="flex justify-end pr-2">
                                    <button
                                        type="button"
                                        onClick={() => { setView('forgot'); setError(''); }}
                                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-orange-600 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 animate-in slide-in-from-top-2">
                                    <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                                    <p className="text-xs font-bold text-red-600 uppercase tracking-tight">{error}</p>
                                </div>
                            )}

                            <Button
                                type="submit"
                                disabled={isLoggingIn}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all hover:translate-y-[-2px] active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoggingIn ? 'Signing In...' : (
                                    <>
                                        Sign In
                                        <ArrowRight className="h-5 w-5 ml-2" />
                                    </>
                                )}
                            </Button>
                        </form>
                    )}

                    {view === 'forgot' && (
                        <div className="space-y-6">
                            <button
                                onClick={() => { setView('login'); setError(''); }}
                                className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-primary transition-colors mb-4"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Return to Login
                            </button>

                            <div className="text-center mb-8">
                                <div className="inline-flex p-4 bg-orange-50 rounded-2xl mb-4">
                                    <KeyRound className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Reset Password</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">Enter your email to receive a recovery code.</p>
                            </div>

                            <form onSubmit={handleForgot} className="space-y-6">
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter Provider Email"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full h-16 rounded-[24px] bg-gray-900 hover:bg-black text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-gray-200 transition-all"
                                >
                                    Send Code
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                            </form>
                        </div>
                    )}

                    {view === 'otp' && (
                        <div className="space-y-6">
                            <button
                                onClick={() => { setView('forgot'); setError(''); }}
                                className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-primary transition-colors mb-4"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Change Email
                            </button>

                            <div className="text-center mb-8">
                                <div className="inline-flex p-4 bg-orange-50 rounded-2xl mb-4">
                                    <Smartphone className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Verify Code</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">
                                    Enter the code sent to <span className="text-gray-900">{email}</span>
                                </p>
                            </div>

                            <form onSubmit={handleVerifyOtp} className="space-y-8">
                                <div className="flex justify-between gap-2 px-1">
                                    {otp.map((digit, idx) => (
                                        <input
                                            key={idx}
                                            id={`otp-${idx}`}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                                            className="w-12 h-14 bg-gray-50/50 border border-gray-100 rounded-2xl text-center text-lg font-black text-gray-900 focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                        />
                                    ))}
                                </div>

                                <div className="text-center space-y-4">
                                    <button
                                        type="button"
                                        onClick={handleResendCode}
                                        disabled={timer > 0}
                                        className={`inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${timer > 0 ? 'text-gray-300' : 'text-primary hover:text-orange-600'}`}
                                    >
                                        <RefreshCw className={`h-3.5 w-3.5 ${timer > 0 ? 'opacity-30' : 'animate-spin-slow'}`} />
                                        Resend Code
                                    </button>

                                    {timer > 0 && (
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">
                                            {timer} needs more time for the again resend
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all"
                                >
                                    Verify & Continue
                                </Button>
                            </form>
                        </div>
                    )}

                    {view === 'reset-password' && (
                        <div className="space-y-6">
                            <div className="text-center mb-8">
                                <div className="inline-flex p-4 bg-orange-50 rounded-2xl mb-4">
                                    <Lock className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">New Password</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">Create a secure password for your account.</p>
                            </div>

                            <form onSubmit={handleResetPassword} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">New Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                        <input
                                            type="password"
                                            required
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
                                    <div className="relative group">
                                        <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                        <input
                                            type="password"
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100">
                                        <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                                        <p className="text-xs font-bold text-red-600">{error}</p>
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all"
                                >
                                    Reset Password
                                </Button>
                            </form>
                        </div>
                    )}

                    {view === 'success' && (
                        <div className="text-center space-y-6 py-4 animate-in zoom-in duration-500">
                            <div className="inline-flex p-6 bg-green-50 rounded-[40px] mb-2 shadow-inner ring-4 ring-green-100/50">
                                <CheckCircle className="h-16 w-16 text-green-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl font-black text-gray-900 tracking-tight">Reset Successful!</h3>
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest px-4 leading-relaxed">
                                    Your secure credentials have been updated successfully.
                                </p>
                            </div>

                            <div className="pt-4">
                                <Button
                                    onClick={() => { setView('login'); setError(''); }}
                                    className="w-full h-16 rounded-[24px] bg-gray-900 hover:bg-black text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-gray-200 transition-all font-inter"
                                >
                                    Go Back to Login
                                    <ChevronLeft className="h-4 w-4 ml-2 rotate-180" />
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>

                <p className="text-center mt-8 text-[10px] font-black text-gray-300 uppercase tracking-widest">
                    DineFive Provider Dashboard
                </p>
            </div>
        </div>
    );
}
