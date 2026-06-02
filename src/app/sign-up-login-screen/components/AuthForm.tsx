'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import AppLogo from '@/components/ui/AppLogo';
import { Mail, Loader2, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';

type AuthMode = 'choose' | 'email-otp' | 'otp-verify';

interface EmailForm {
  email: string;
}

interface OTPForm {
  otp: string;
}

const DEMO_EMAIL = 'arjun.mehta@gatemathics.app';
const DEMO_PASSWORD = 'GateCS@2025';

interface CopyFieldProps {
  value: string;
  label: string;
}

function CopyField({ value, label }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-muted border border-border">
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="text-xs font-mono-data text-foreground truncate">{value}</p>
      </div>
      <button
        onClick={handleCopy}
        className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
        aria-label={`Copy ${label}`}
      >
        {copied ? <Check size={13} className="text-success" /> : <Copy size={13} />}
      </button>
    </div>
  );
}

interface AuthFormProps {
  onGuestClick: () => void;
}

export default function AuthForm({ onGuestClick }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('choose');
  const [isLoading, setIsLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const emailForm = useForm<EmailForm>();
  const otpForm = useForm<OTPForm>();

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    // TODO: Connect Supabase Google OAuth — supabase.auth.signInWithOAuth({ provider: 'google' })
    await new Promise((r) => setTimeout(r, 1200));
    setIsLoading(false);
    toast.success('Signed in with Google!');
    router.push('/');
  };

  const handleEmailSubmit = async (data: EmailForm) => {
    setIsLoading(true);
    // TODO: Connect Supabase email OTP — supabase.auth.signInWithOtp({ email: data.email })
    await new Promise((r) => setTimeout(r, 900));
    setIsLoading(false);
    toast.success(`OTP sent to ${data.email}`);
    setMode('otp-verify');
  };

  const handleOTPVerify = async (data: OTPForm) => {
    setIsLoading(true);
    // TODO: Connect Supabase OTP verify — supabase.auth.verifyOtp({ email, token: data.otp, type: 'email' })
    await new Promise((r) => setTimeout(r, 900));
    setIsLoading(false);
    if (data.otp === '123456') {
      toast.success('Email verified! Welcome to GateMathics.');
      router.push('/');
    } else {
      toast.error('Invalid OTP — use the demo code 123456');
      otpForm.setError('otp', { message: 'Invalid OTP. Demo code: 123456' });
    }
  };

  return (
    <div className="w-full max-w-sm">
      {/* Mobile logo */}
      <div className="flex items-center gap-2.5 mb-8 lg:hidden">
        <AppLogo size={32} />
        <span className="font-extrabold text-xl tracking-tight text-gradient-primary">GateMathics</span>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-foreground">
          {mode === 'choose' && 'Sign in to train'}
          {mode === 'email-otp' && 'Enter your email'}
          {mode === 'otp-verify' && 'Check your inbox'}
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          {mode === 'choose' && 'Choose how you want to access GateMathics'}
          {mode === 'email-otp' && "We'll send a one-time passcode — no password needed"}
          {mode === 'otp-verify' && 'Enter the 6-digit code we sent to your email'}
        </p>
      </div>

      {/* AUTH METHOD: CHOOSE */}
      {mode === 'choose' && (
        <div className="flex flex-col gap-3">
          {/* Google OAuth */}
          <button
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="btn-secondary flex items-center justify-center gap-3 w-full py-3 text-sm font-semibold relative"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin-slow" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            Continue with Google
          </button>

          {/* Email OTP */}
          <button
            onClick={() => setMode('email-otp')}
            className="btn-secondary flex items-center justify-center gap-3 w-full py-3 text-sm font-semibold"
          >
            <Mail size={16} />
            Continue with Email OTP
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Guest Access */}
          <button
            onClick={onGuestClick}
            className="w-full py-3 text-sm font-semibold rounded-lg border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all duration-150"
          >
            🎮 Continue as Guest
          </button>

          <p className="text-[11px] text-muted-foreground text-center mt-1">
            Guest sessions are temporary and cannot save LP or rank progress.
          </p>
        </div>
      )}

      {/* AUTH METHOD: EMAIL OTP */}
      {mode === 'email-otp' && (
        <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              className="input-field"
              placeholder="arjun@example.com"
              {...emailForm.register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
              })}
            />
            {emailForm.formState.errors.email && (
              <p className="text-danger text-xs mt-1.5">{emailForm.formState.errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex items-center justify-center gap-2 w-full py-3 text-sm"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin-slow" /> : null}
            {isLoading ? 'Sending OTP...' : 'Send OTP'}
          </button>

          <button
            type="button"
            onClick={() => setMode('choose')}
            className="text-sm text-muted-foreground hover:text-foreground text-center transition-colors"
          >
            ← Back to sign-in options
          </button>
        </form>
      )}

      {/* AUTH METHOD: OTP VERIFY */}
      {mode === 'otp-verify' && (
        <form onSubmit={otpForm.handleSubmit(handleOTPVerify)} className="flex flex-col gap-4">
          <div className="p-3 rounded-lg bg-info/10 border border-info/20 text-xs text-info">
            OTP sent to <strong>{emailForm.getValues('email')}</strong>. Check your inbox — valid for 10 minutes.
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="otp">
              6-digit OTP code
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className="input-field font-mono-data text-center text-xl tracking-[0.5em] py-3"
              placeholder="• • • • • •"
              {...otpForm.register('otp', {
                required: 'OTP is required',
                pattern: { value: /^\d{6}$/, message: 'Enter the 6-digit code' },
              })}
            />
            {otpForm.formState.errors.otp && (
              <p className="text-danger text-xs mt-1.5">{otpForm.formState.errors.otp.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex items-center justify-center gap-2 w-full py-3 text-sm"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin-slow" /> : null}
            {isLoading ? 'Verifying...' : 'Verify & Sign In'}
          </button>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMode('email-otp')}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Change email
            </button>
            <button
              type="button"
              onClick={() => emailForm.handleSubmit(handleEmailSubmit)()}
              className="text-xs text-primary hover:text-primary/80 transition-colors"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      {/* Demo credentials */}
      <div className="mt-6">
        <button
          onClick={() => setShowDemo(!showDemo)}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
        >
          <div className="flex-1 h-px bg-border" />
          <span className="flex items-center gap-1 px-2 flex-shrink-0">
            Demo credentials
            {showDemo ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </span>
          <div className="flex-1 h-px bg-border" />
        </button>

        {showDemo && (
          <div className="mt-3 p-3 rounded-xl bg-muted/50 border border-border/50 flex flex-col gap-2">
            <p className="text-[11px] text-muted-foreground mb-1">Use these to explore the app:</p>
            <CopyField label="Email" value={DEMO_EMAIL} />
            <CopyField label="OTP (demo code)" value="123456" />
            <p className="text-[10px] text-muted-foreground mt-1">
              Enter the email above → use OTP code 123456 to sign in.
            </p>
          </div>
        )}
      </div>

      {/* Terms */}
      <p className="text-[11px] text-muted-foreground text-center mt-6 leading-relaxed">
        By signing in, you agree to our{' '}
        <a href="#" className="text-primary hover:underline">Terms of Service</a> and{' '}
        <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
      </p>
    </div>
  );
}