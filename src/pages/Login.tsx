import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Mail, Lock, KeyRound, ArrowRight, ShieldCheck, AlertCircle, ChevronLeft, MapPin, ChevronDown } from 'lucide-react';

export function Login() {
    const navigate = useNavigate();
    const { login, forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [state, setState] = useState('');
    const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);
    const [error, setError] = useState('');
    const [view, setView] = useState<'login' | 'forgot'>('login');
    const [resetSent, setResetSent] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = await login({ email, password, address, state });
        if (success) {
            navigate('/');
        } else {
            setError('Invalid credentials. Access denied.');
        }
    };

    const handleForgot = async (e: React.FormEvent) => {
        e.preventDefault();
        await forgotPassword(email);
        setResetSent(true);
    };

    return (
        <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-200/10 rounded-full blur-[150px]" />

            <div className="w-full max-w-[480px] relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-10">
                    <div className="inline-flex p-4 bg-primary/10 rounded-[32px] mb-6 shadow-sm ring-1 ring-primary/20">
                        <ShieldCheck className="h-10 w-10 text-primary" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Admin Portal</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">Sustainable Bites Enterprise</p>
                </div>

                <Card className="p-10 border-none shadow-2xl shadow-gray-200/50 bg-white/80 backdrop-blur-xl rounded-[48px]">
                    {view === 'login' ? (
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="admin@foodsaver.com"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-1">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Password</label>
                                    <button
                                        type="button"
                                        onClick={() => setView('forgot')}
                                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-orange-600 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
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
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Street Address</label>
                                    <input
                                        type="text"
                                        required
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="123 Sustainability Way"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 px-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">State</label>
                                    <button
                                        type="button"
                                        onClick={() => setIsStateDropdownOpen(!isStateDropdownOpen)}
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 px-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none flex items-center justify-between group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <MapPin className={`h-5 w-5 ${state ? 'text-primary' : 'text-gray-300'}`} />
                                            <span className={state ? 'text-gray-900' : 'text-gray-400'}>
                                                {state ? (
                                                    state === 'NY' ? 'New York' :
                                                        state === 'CA' ? 'California' :
                                                            state === 'TX' ? 'Texas' :
                                                                state === 'FL' ? 'Florida' : 'Illinois'
                                                ) : 'Select State'}
                                            </span>
                                        </div>
                                        <ChevronDown className={`h-5 w-5 text-gray-300 group-hover:text-primary transition-all duration-300 ${isStateDropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isStateDropdownOpen && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setIsStateDropdownOpen(false)}
                                            />
                                            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-[32px] shadow-2xl shadow-gray-200/80 p-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                                                {['NY', 'CA', 'TX', 'FL', 'IL'].map((s) => (
                                                    <button
                                                        key={s}
                                                        type="button"
                                                        onClick={() => {
                                                            setState(s);
                                                            setIsStateDropdownOpen(false);
                                                        }}
                                                        className={`w-full text-left px-5 py-4 rounded-2xl text-sm font-bold transition-all ${state === s ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {s === 'NY' ? 'New York' :
                                                            s === 'CA' ? 'California' :
                                                                s === 'TX' ? 'Texas' :
                                                                    s === 'FL' ? 'Florida' : 'Illinois'}
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {state && (
                                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 animate-in fade-in zoom-in duration-300">
                                    <p className="text-[10px] font-black text-primary uppercase tracking-widest text-center">
                                        Active Partner in {state === 'NY' ? 'New York Region' :
                                            state === 'CA' ? 'California Coast' :
                                                state === 'TX' ? 'Texas Division' :
                                                    state === 'FL' ? 'Florida Sector' : 'Illinois Territory'}
                                    </p>
                                </div>
                            )}

                            {error && (
                                <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 animate-in slide-in-from-top-2">
                                    <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                                    <p className="text-xs font-bold text-red-600 uppercase tracking-tight">{error}</p>
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all hover:translate-y-[-2px] active:translate-y-0"
                            >
                                Sign In
                                <ArrowRight className="h-5 w-5 ml-2" />
                            </Button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <button
                                onClick={() => { setView('login'); setResetSent(false); }}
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
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">Enter your email to receive a reset link.</p>
                            </div>

                            {!resetSent ? (
                                <form onSubmit={handleForgot} className="space-y-6">
                                    <div className="relative group">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter Admin Email"
                                            className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-full h-16 rounded-[24px] bg-gray-900 hover:bg-black text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-gray-200 transition-all"
                                    >
                                        Send Recovery Link
                                    </Button>
                                </form>
                            ) : (
                                <div className="text-center p-8 bg-green-50 rounded-[32px] border border-green-100 border-dashed">
                                    <ShieldCheck className="h-12 w-12 text-green-500 mx-auto mb-4" />
                                    <h4 className="text-sm font-black text-green-700 uppercase tracking-widest">Email Sent</h4>
                                    <p className="text-xs text-green-600 font-bold mt-2">Check your inbox for the reset link.</p>
                                </div>
                            )}
                        </div>
                    )}
                </Card>

                <p className="text-center mt-8 text-[10px] font-black text-gray-300 uppercase tracking-widest">
                    Sustainable Bites Dashboard
                </p>
            </div>
        </div>
    );
}
