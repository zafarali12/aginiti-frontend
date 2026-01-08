'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/context/AuthContext';
import * as z from 'zod';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

// Define validation schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  secretKey: z.string().refine(val => val.replace(/-/g, '').length === 16, {
    message: 'Secret key must be 16 characters (without hyphens)'
  })
});

type LoginFormData = z.infer<typeof loginSchema>;

type AuthSuccessPayload = {
  access_token: string;
  token_type?: string;
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  contactNumber?: string;
  accountCreated?: string;
};

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useAuth();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  const secretKeyValue = watch('secretKey') || '';

  // Handle secret key formatting
  useEffect(() => {
    const formattedKey = secretKeyValue
      .replace(/[^a-zA-Z0-9]/g, '')
      .replace(/(\w{4})(?=\w)/g, '$1-')
      .toUpperCase()
      .substring(0, 19);

    if (secretKeyValue !== formattedKey) {
      setValue('secretKey', formattedKey);
    }
  }, [secretKeyValue, setValue]);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const oauthStateKey = 'google_oauth_state';
  const oauthVerifierKey = 'google_oauth_verifier';

  const persistSession = useCallback((payload: AuthSuccessPayload) => {
    if (!payload?.access_token) {
      throw new Error('Authentication payload missing access token');
    }
    localStorage.setItem('auth_token', payload.access_token);
    const userData = {
      userId: payload._id,
      firstName: payload.firstName ?? '',
      lastName: payload.lastName ?? '',
      email: payload.email,
      contactNumber: payload.contactNumber ?? '',
      accountCreated: payload.accountCreated ?? '',
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    router.push('/dashboard');
  }, [router, setUser]);

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        email: data.email,
        password: data.password,
        secret_key: data.secretKey.replace(/-/g, '')
      };
      const token = localStorage.getItem("auth_token");
      const response = await axios.post(`${API_BASE_URL}/auth/login`, payload, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.data && response.data.access_token) {
        persistSession(response.data);
      } else {
        setError("Invalid response from server.");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || "Login failed.");
      } else {
        setError(err instanceof Error ? err.message : "Login failed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const clearGoogleOAuthArtifacts = () => {
    if (typeof window === 'undefined') {
      return;
    }
    sessionStorage.removeItem(oauthStateKey);
    sessionStorage.removeItem(oauthVerifierKey);
  };

  const startGoogleOAuth = async () => {
    if (!googleClientId) {
      setError('Google sign-in is not configured.');
      return;
    }
    if (typeof window === 'undefined') {
      return;
    }

    try {
      setError(null);
      setIsGoogleLoading(true);

      const generateRandomString = (length = 64) => {
        const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
        const randomValues = new Uint8Array(length);
        window.crypto.getRandomValues(randomValues);
        return Array.from(randomValues, (v) => charset[v % charset.length]).join('');
      };

      const base64UrlEncode = (arrayBuffer: ArrayBuffer) => {
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        bytes.forEach((b) => {
          binary += String.fromCharCode(b);
        });
        return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      };

      const createCodeChallenge = async (verifier: string) => {
        const encoder = new TextEncoder();
        const data = encoder.encode(verifier);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return base64UrlEncode(digest);
      };

      const state = generateRandomString(16);
      const codeVerifier = generateRandomString(64);
      const codeChallenge = await createCodeChallenge(codeVerifier);

      sessionStorage.setItem(oauthStateKey, state);
      sessionStorage.setItem(oauthVerifierKey, codeVerifier);

      const redirectUri = `${window.location.origin}/auth/login`;
      const params = new URLSearchParams({
        client_id: googleClientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        access_type: 'offline',
        prompt: 'select_account',
        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
      });

      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    } catch (err) {
      clearGoogleOAuthArtifacts();
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Unable to start Google sign-in.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to start Google sign-in.');
      }
      setIsGoogleLoading(false);
    }
  };

  const codeParam = searchParams?.get('code');
  const stateParam = searchParams?.get('state');
  const oauthError = searchParams?.get('error');

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (oauthError) {
      if (oauthError === 'access_denied') {
        setError('Google sign-in was cancelled.');
      } else {
        setError('Google sign-in failed. Please try again.');
      }
      clearGoogleOAuthArtifacts();
      router.replace('/auth/login');
      return;
    }

    if (codeParam) {
      const performExchange = async () => {
        if (typeof window === 'undefined') {
          return;
        }

        const storedState = sessionStorage.getItem(oauthStateKey);
        const codeVerifier = sessionStorage.getItem(oauthVerifierKey);

        if (!storedState || !codeVerifier || storedState !== stateParam) {
          clearGoogleOAuthArtifacts();
          setError('Google sign-in validation failed. Please try again.');
          router.replace('/auth/login');
          return;
        }

        let redirectedToDashboard = false;

        try {
          setIsGoogleLoading(true);

          const redirectUri = `${window.location.origin}/auth/login`;
          const response = await axios.post(`${API_BASE_URL}/auth/google/exchange`, {
            code: codeParam,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier
          });

          if (response.data && response.data.access_token) {
            persistSession(response.data);
            redirectedToDashboard = true;
            router.replace('/dashboard');
            return;
          }

          setError('Invalid response from server.');
        } catch (err: unknown) {
          if (axios.isAxiosError(err)) {
            setError(err.response?.data?.detail || 'Google login failed.');
          } else {
            setError(err instanceof Error ? err.message : 'Google login failed.');
          }
        } finally {
          clearGoogleOAuthArtifacts();
          setIsGoogleLoading(false);
          if (!redirectedToDashboard) {
            router.replace('/auth/login');
          }
        }
      };

      performExchange();
    }
  }, [codeParam, stateParam, oauthError, router, persistSession]);

  const googleSection = !googleClientId ? (
    <div className="mt-6 text-center text-sm text-indigo-200/70">
      Google sign-in is temporarily unavailable. Please contact an administrator.
    </div>
  ) : (
    <div className="mt-6">
      <div className="relative flex items-center justify-center">
        <span className="w-full border-t border-gray-800"></span>
        <span className="px-4 text-xs uppercase tracking-widest text-indigo-200">
          or continue with
        </span>
        <span className="w-full border-t border-gray-800"></span>
      </div>
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={startGoogleOAuth}
          disabled={isGoogleLoading}
          className={`w-full flex items-center justify-center gap-3 border border-gray-700 text-white py-3 rounded-lg hover:border-indigo-400 transition ${isGoogleLoading ? 'opacity-60 cursor-not-allowed' : ''
            }`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 11h11c0 1.6-.3 3-.8 4.3A11 11 0 0 1 12 22 11 11 0 1 1 12 2c3 0 5.6 1.1 7.6 3l-3 3a6.2 6.2 0 1 0 1.8 6H12v-3z" />
          </svg>
          <span>{isGoogleLoading ? 'Connecting…' : 'Continue with Google'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>

      <div className="pt-19 min-h-screen flex items-center justify-center p-4 dark">
        <div className="glass-card mt-10 max-w-md w-full rounded-2xl overflow-hidden shadow-2xl glow-effect">
          <div className="gradient-header p-6 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-purple-500 rounded-full filter blur-3xl opacity-20"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-indigo-500 rounded-full filter blur-3xl opacity-20"></div>
            <div className="flex items-center justify-between z-10 relative">
              <div>
                <h1 className="text-2xl font-bold text-white">Aginiti Access</h1>
                <p className="text-indigo-300 text-sm mt-1">Dual-factor verification</p>
              </div>
              <div className="p-2 bg-indigo-600/20 rounded-lg">
                <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-5">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-indigo-300 mb-1">Aginiti ID</label>
                  <input
                    type="email"
                    className={`bg-gray-800/50 border ${errors.email ? 'border-red-500' : 'border-gray-700'
                      } text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                    placeholder="agent@yourdomain.com"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-sm font-medium text-indigo-300 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      className={`bg-gray-800/50 border ${errors.password ? 'border-red-500' : 'border-gray-700'
                        } text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10`}
                      placeholder="••••••••"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-3 text-gray-400 hover:text-indigo-300"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {showPassword ? (
                          <>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                          </>
                        ) : (
                          <>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
                  )}
                </div>

                {/* Secret Key Field */}
                <div>
                  <label className="block text-sm font-medium text-indigo-300 mb-1 flex items-center justify-between">
                    <span>Aginiti Secret Key</span>
                    <button type="button" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Where to find?
                    </button>
                  </label>
                  <input
                    type="text"
                    className={`secret-key-input bg-gray-800/50 border ${errors.secretKey ? 'border-red-500' : 'border-gray-700'
                      } text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    {...register('secretKey')}
                  />
                  {errors.secretKey && (
                    <p className="mt-1 text-sm text-red-400">{errors.secretKey.message}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <a href="/auth/login/forgot-password">
                    <button type="button" className="text-s cursor-pointer text-indigo-400 hover:text-indigo-300 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Forgot Password?
                    </button>
                  </a>
                </div>

                {/* Error message */}
                {error && (
                  <div className="p-3 bg-red-900/30 text-red-300 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium py-3 px-4 rounded-lg transition-all transform hover:scale-[1.01] flex items-center justify-center mt-6 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <span>Authenticate</span>
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>
                {googleSection}
              </div>
            </form>

            {/* Security Footer */}
            <div className="mt-8 pt-6 border-t border-gray-800">
              <div className="flex flex-col sm:flex-row justify-between items-center text-center sm:text-left gap-3">
                <div className="flex items-center text-indigo-300 text-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>256-bit AES Encryption</span>
                </div>
                <a href="/contact" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">Need help accessing?</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        body {
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #f8fafc;
        }
        
        .glass-card {
          backdrop-filter: blur(16px);
          background: rgba(15, 23, 42, 0.7);
          border: 1px solid rgba(55, 65, 81, 0.3);
        }
        
        .gradient-header {
          background: linear-gradient(90deg, rgba(99, 102, 241, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%);
        }
        
        .secret-key-input {
          font-family: monospace;
          letter-spacing: 0.1em;
        }
        
        .glow-effect {
          animation: glow-pulse 4s infinite;
        }
        
        @keyframes glow-pulse {
          0% { box-shadow: 0 0 10px rgba(124, 58, 237, 0); }
          50% { box-shadow: 0 0 20px rgba(124, 58, 237, 0.3); }
          100% { box-shadow: 0 0 10px rgba(124, 58, 237, 0); }
        }
      `}</style>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-white">
          <p>Loading secure login…</p>
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
