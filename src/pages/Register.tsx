import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Mail, RefreshCw, Lock, ShieldCheck, Phone, MapPin, FileText, CheckCircle, ChevronLeft, ArrowRight, Upload, Building2 } from 'lucide-react';
import logo from '../assets/logo.png';
import { useRegisterEmailMutation, useSetProviderPasswordMutation, useSubmitProviderDocumentsMutation, useSubmitRestaurantInfoMutation, useVerifyEmailOtpMutation } from '../services/providerApi';

export function Register() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [restaurantName, setRestaurantName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [restaurantImage, setRestaurantImage] = useState<File | null>(null);
    const [city, setCity] = useState('');
    const [stateName, setStateName] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [cuisine, setCuisine] = useState('');
    const [cityTax, setCityTax] = useState('');
    const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const [verificationToken, setVerificationToken] = useState<string | null>(null);
    const [documents, setDocuments] = useState<Record<string, File | null>>({
        businessLicenseFile: null,
        healthPermitFile: null,
        stateOrCityLicenseFile: null,
        proofOfAddressFile: null,
        ownerGovernmentID: null,
    });
    const [einNumber, setEinNumber] = useState('');
    const [businessBankName, setBusinessBankName] = useState('');
    const [businessBankAccountNumber, setBusinessBankAccountNumber] = useState('');
    const [businessBankRoutingNumber, setBusinessBankRoutingNumber] = useState('');
    const [error, setError] = useState('');
    const [registerEmail, { isLoading: isRegisteringEmail }] = useRegisterEmailMutation();
    const [verifyEmailOtp, { isLoading: isVerifyingOtp }] = useVerifyEmailOtpMutation();
    const [setProviderPassword, { isLoading: isSettingPassword }] = useSetProviderPasswordMutation();
    const [submitRestaurantInfo, { isLoading: isSubmittingInfo }] = useSubmitRestaurantInfoMutation();
    const [submitProviderDocuments, { isLoading: isSubmittingDocuments }] = useSubmitProviderDocumentsMutation();

    useEffect(() => {
        setCoordinates(null);
    }, [address, city, stateName, zipCode]);

    const buildAddressQuery = () => {
        return [address, city, stateName, zipCode]
            .map((value) => value.trim())
            .filter(Boolean)
            .join(', ');
    };

    const normalizeCoordinates = (lat: number, lng: number) => ({
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
    });

    const fetchCoordinatesFromAddress = async (query: string) => {
        if (!query) return null;
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
            );
            if (!response.ok) return null;
            const data = await response.json();
            if (!Array.isArray(data) || data.length === 0) return null;
            const lat = Number(data[0]?.lat);
            const lng = Number(data[0]?.lon ?? data[0]?.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            return normalizeCoordinates(lat, lng);
        } catch {
            return null;
        }
    };

    const fetchCoordinatesFromBrowser = () =>
        new Promise<{ lat: number; lng: number }>((resolve, reject) => {
            if (!('geolocation' in navigator)) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve(normalizeCoordinates(position.coords.latitude, position.coords.longitude));
                },
                (error) => reject(error),
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
            );
        });

    const resolveCoordinates = async () => {
        if (coordinates) return coordinates;
        setIsLocating(true);
        try {
            const query = buildAddressQuery();
            if (query) {
                const geocoded = await fetchCoordinatesFromAddress(query);
                if (geocoded) {
                    setCoordinates(geocoded);
                    return geocoded;
                }
            }
            const browserCoords = await fetchCoordinatesFromBrowser();
            setCoordinates(browserCoords);
            return browserCoords;
        } catch {
            return null;
        } finally {
            setIsLocating(false);
        }
    };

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
        const error = (err as { error?: unknown })?.error;
        if (typeof error === 'string') return error;
        return fallback;
    };

    const extractToken = (payload: any) => {
        if (!payload) return null;
        const pickToken = (value: any) => {
            if (!value) return null;
            if (typeof value === 'string') return value;
            if (typeof value === 'object') {
                const nested =
                    value.accessToken ||
                    value.token ||
                    value.access_token ||
                    value.tempToken ||
                    value.jwt ||
                    value.authToken;
                return typeof nested === 'string' ? nested : null;
            }
            return null;
        };
        const sources = [
            payload,
            payload?.data,
            payload?.data?.session,
            payload?.session,
            payload?.data?.token,
            payload?.data?.authorization,
            payload?.data?.auth,
        ];
        for (const source of sources) {
            const token = pickToken(source);
            if (token) return token;
        }
        return null;
    };

    // Step 1: Email
    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await registerEmail({ email }).unwrap();
            setStep(2);
        } catch (err) {
            setError(resolveErrorMessage(err, 'Unable to send verification code.'));
        }
    };

    // Step 2: OTP
    const handleOtpChange = (index: number, value: string) => {
        const nextValue = value.replace(/\D/g, '').slice(0, 1);
        if (nextValue.length <= 1) {
            const newOtp = [...otp];
            newOtp[index] = nextValue;
            setOtp(newOtp);
            if (nextValue && index < 5) {
                document.getElementById(`otp-${index + 1}`)?.focus();
            }
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        const code = otp.join('');
        if (code.length !== 6) {
            setError('Please enter a valid 6-digit code.');
            return;
        }
        setError('');
        try {
            const response = await verifyEmailOtp({ email, otp: code }).unwrap();
            const token = extractToken(response);
            if (!token) {
                setError('Verification succeeded, but no token was returned. Please request a new code.');
                return;
            }
            sessionStorage.setItem('accessToken', token);
            sessionStorage.setItem('token', token);
            setVerificationToken(token);
            setStep(3);
        } catch (err) {
            setError(resolveErrorMessage(err, 'Unable to verify the code.'));
        }
    };

    // Step 3: Password
    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password || !confirmPassword) {
            setError('Please enter and confirm your password.');
            return;
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        try {
            const token = verificationToken || sessionStorage.getItem('accessToken') || sessionStorage.getItem('token');
            await setProviderPassword({ password, confirmPassword, token }).unwrap();
            setStep(4);
        } catch (err) {
            setError(resolveErrorMessage(err, 'Unable to set password.'));
        }
    };

    // Step 4: Restaurant Info
    const handleInfoSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (restaurantName && phone && address && cityTax) {
            setError('');
            const parsedCityTax = Number(cityTax);
            if (!Number.isFinite(parsedCityTax) || parsedCityTax < 0 || parsedCityTax > 100) {
                setError('City tax must be a valid number between 0 and 100.');
                return;
            }

            const resolvedCoordinates = await resolveCoordinates();
            if (!resolvedCoordinates) {
                setError('Unable to determine location. Please allow location access or verify your address.');
                return;
            }
            const formData = new FormData();
            if (restaurantImage) {
                formData.append('restturanImage', restaurantImage);
            }
            formData.append('restaurantName', restaurantName);
            formData.append('email', email);
            formData.append('phoneNumber', phone);
            formData.append('PhoneNumerb', phone);
            formData.append('restaurantAddress', address);
            formData.append('RestaurantAddress', address);
            formData.append('location[lat]', String(resolvedCoordinates.lat));
            formData.append('location[lng]', String(resolvedCoordinates.lng));
            if (city) formData.append('city', city);
            if (stateName) formData.append('state', stateName);
            if (zipCode) formData.append('zipCode', zipCode);
            formData.append('cityTax', parsedCityTax.toFixed(2));
            const cuisineValue = cuisine.trim();
            if (cuisineValue) {
                const payload = cuisineValue.startsWith('[')
                    ? cuisineValue
                    : JSON.stringify(
                        cuisineValue
                            .split(',')
                            .map((item) => item.trim())
                            .filter(Boolean)
                    );
                formData.append('cuisine', payload);
            }
            try {
                await submitRestaurantInfo(formData).unwrap();
                setStep(5);
            } catch (err) {
                setError(resolveErrorMessage(err, 'Unable to save restaurant info.'));
            }
        } else {
            setError('Please fill in all required fields.');
        }
    };

    // Step 5: Documents
    const handleFileChange = (key: string, file: File | null) => {
        setDocuments(prev => ({ ...prev, [key]: file }));
    };

    const handleDocumentsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!einNumber || !businessBankName || !businessBankAccountNumber || !businessBankRoutingNumber) {
            setError('Please fill in all banking details and EIN.');
            return;
        }
        const requiredFiles = [
            'businessLicenseFile',
            'healthPermitFile',
            'stateOrCityLicenseFile',
            'proofOfAddressFile',
            'ownerGovernmentID',
        ];
        const missingFile = requiredFiles.find((key) => !documents[key]);
        if (missingFile) {
            setError('Please upload all required documents.');
            return;
        }
        setError('');
        const formData = new FormData();
        formData.append('businessLicenseFile', documents.businessLicenseFile as File);
        formData.append('EIN', einNumber);
        formData.append('healthPermitFile', documents.healthPermitFile as File);
        formData.append('stateOrCityLicenseFile', documents.stateOrCityLicenseFile as File);
        formData.append('proofOfAddressFile', documents.proofOfAddressFile as File);
        formData.append('ownerGovernmentID', documents.ownerGovernmentID as File);
        formData.append('businessBankName', businessBankName);
        formData.append('businessBankAccountNumber', businessBankAccountNumber);
        formData.append('businessBankRoutingNumber', businessBankRoutingNumber);
        try {
            await submitProviderDocuments(formData).unwrap();
            setStep(6);
        } catch (err) {
            setError(resolveErrorMessage(err, 'Unable to submit documents.'));
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-200/10 rounded-full blur-[150px]" />

            <div className="w-full max-w-[600px] relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-10">
                    <div className="inline-flex p-4 bg-white rounded-[32px] mb-6 shadow-xl ring-1 ring-gray-100 items-center justify-center">
                        <img src={logo} alt="DineFive" className="h-12 w-12 object-contain" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Provider Portal</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">DineFive Provider Registration</p>
                </div>

                <Card className="p-10 border-none shadow-2xl shadow-gray-200/50 bg-white/80 backdrop-blur-xl rounded-[48px]">
                    {error && (
                        <div className="mb-6 flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100 animate-in slide-in-from-top-2">
                            <p className="text-xs font-bold text-red-600 uppercase tracking-tight">{error}</p>
                        </div>
                    )}

                    {step === 1 && (
                        <form onSubmit={handleEmailSubmit} className="space-y-6">
                            {/* Auth Tabs */}
                            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 rounded-[20px] mb-8">
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    className="py-3 text-[11px] font-black uppercase tracking-widest rounded-[16px] text-gray-400 hover:text-gray-600 hover:bg-white/50 transition-all"
                                >
                                    Sign In
                                </button>
                                <button
                                    type="button"
                                    className="py-3 text-[11px] font-black uppercase tracking-widest rounded-[16px] bg-white text-primary shadow-sm ring-1 ring-black/5 transition-all"
                                >
                                    Register
                                </button>
                            </div>

                            <div className="text-center mb-8">
                                <div className="inline-flex p-4 bg-orange-50 rounded-2xl mb-4">
                                    <Mail className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Get Started</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">Enter your email to begin application.</p>
                            </div>
                            <div className="relative group">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="restaurant@example.com"
                                    className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={isRegisteringEmail}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isRegisteringEmail ? 'Sending...' : (
                                    <>
                                        Send Code <ArrowRight className="h-5 w-5 ml-2" />
                                    </>
                                )}
                            </Button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerifyOtp} className="space-y-8">
                            <div className="text-center mb-8">
                                <div className="inline-flex p-4 bg-orange-50 rounded-2xl mb-4">
                                    <RefreshCw className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Verify Email</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2 leading-relaxed">Enter code sent to {email}</p>
                            </div>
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
                            <Button
                                type="submit"
                                disabled={isVerifyingOtp}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isVerifyingOtp ? 'Verifying...' : 'Verify & Continue'}
                            </Button>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handlePasswordSubmit} className="space-y-6">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Secure Account</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="relative group">
                                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Password"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="password"
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm Password"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                disabled={isSettingPassword}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSettingPassword ? 'Saving...' : 'Set Password'}
                            </Button>
                        </form>
                    )}

                    {step === 4 && (
                        <form onSubmit={handleInfoSubmit} className="space-y-6">
                            <div className="text-center mb-8">
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Restaurant Details</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="flex flex-col items-center mb-6 gap-2">
                                    <label className="h-24 w-24 bg-gray-50 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => setRestaurantImage(e.target.files?.[0] || null)}
                                        />
                                        <Upload className="h-6 w-6 text-gray-400" />
                                    </label>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                        {restaurantImage ? restaurantImage.name : 'Upload restaurant photo'}
                                    </p>
                                </div>
                                <div className="relative group">
                                    <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={restaurantName}
                                        onChange={(e) => setRestaurantName(e.target.value)}
                                        placeholder="Restaurant Name"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email} // Contact email same as login email for now
                                        readOnly
                                        className="w-full bg-gray-100 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold text-gray-500 cursor-not-allowed outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="tel"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="Phone Number"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="Restaurant Address"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        placeholder="City (optional)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        value={stateName}
                                        onChange={(e) => setStateName(e.target.value)}
                                        placeholder="State (optional)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        value={zipCode}
                                        onChange={(e) => setZipCode(e.target.value)}
                                        placeholder="ZIP Code (optional)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <FileText className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        value={cuisine}
                                        onChange={(e) => setCuisine(e.target.value)}
                                        placeholder="Cuisine (comma separated, optional)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <FileText className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step="0.01"
                                        required
                                        value={cityTax}
                                        onChange={(e) => setCityTax(e.target.value)}
                                        placeholder="City Tax (%)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                disabled={isSubmittingInfo || isLocating}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLocating ? 'Locating...' : isSubmittingInfo ? 'Saving...' : 'Continue'}
                            </Button>
                        </form>
                    )}

                    {step === 5 && (
                        <form onSubmit={handleDocumentsSubmit} className="space-y-6">
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Required Documents</h3>
                                <p className="text-gray-400 text-xs font-bold mt-2">Upload valid copies of the following</p>
                            </div>

                            <div className="space-y-4">
                                <div className="relative group">
                                    <FileText className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={einNumber}
                                        onChange={(e) => setEinNumber(e.target.value)}
                                        placeholder="EIN (Employer ID Number)"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <Building2 className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={businessBankName}
                                        onChange={(e) => setBusinessBankName(e.target.value)}
                                        placeholder="Business Bank Name"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={businessBankAccountNumber}
                                        onChange={(e) => setBusinessBankAccountNumber(e.target.value)}
                                        placeholder="Business Bank Account Number"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                                <div className="relative group">
                                    <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={businessBankRoutingNumber}
                                        onChange={(e) => setBusinessBankRoutingNumber(e.target.value)}
                                        placeholder="Business Bank Routing Number"
                                        className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 pl-14 pr-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {[
                                    { key: 'businessLicenseFile', label: 'Business License / Registration' },
                                    { key: 'healthPermitFile', label: 'Health Department Permit' },
                                    { key: 'stateOrCityLicenseFile', label: 'State/City Operating License' },
                                    { key: 'proofOfAddressFile', label: 'Proof of Address (Bill/Lease)' },
                                    { key: 'ownerGovernmentID', label: 'Owner Government ID' }
                                ].map((doc) => (
                                    <div key={doc.key} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-gray-400" />
                                            <span className="text-xs font-bold text-gray-700">{doc.label}</span>
                                        </div>
                                        <label className="cursor-pointer">
                                            <input type="file" className="hidden" onChange={(e) => handleFileChange(doc.key, e.target.files?.[0] || null)} />
                                            <span className="px-3 py-2 bg-white rounded-xl text-[10px] font-black uppercase text-primary border border-gray-200 hover:border-primary transition-colors">
                                                {documents[doc.key] ? 'Uploaded' : 'Upload'}
                                            </span>
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <Button
                                type="submit"
                                disabled={isSubmittingDocuments}
                                className="w-full h-16 rounded-[24px] bg-primary hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSubmittingDocuments ? 'Submitting...' : 'Submit Application'}
                            </Button>
                        </form>
                    )}

                    {step === 6 && (
                        <div className="text-center space-y-6 py-4 animate-in zoom-in duration-500">
                            <div className="inline-flex p-6 bg-green-50 rounded-[40px] mb-2 shadow-inner ring-4 ring-green-100/50">
                                <CheckCircle className="h-16 w-16 text-green-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl font-black text-gray-900 tracking-tight">Application Submitted!</h3>
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest px-4 leading-relaxed">
                                    We have received your details. Please log in to complete setup.
                                </p>
                            </div>
                            <div className="pt-4">
                                <Button
                                    onClick={() => navigate('/login')}
                                    className="w-full h-16 rounded-[24px] bg-gray-900 hover:bg-black text-white font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-gray-200 transition-all font-inter"
                                >
                                    Go to Login
                                    <ChevronLeft className="h-4 w-4 ml-2 rotate-180" />
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
