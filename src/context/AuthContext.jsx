import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) loadProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) loadProfile(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      if (error) throw error;
      // If the row is missing, synthesize from the session so the UI never blanks out
      setProfile(
        data || {
          id: userId,
          email: session?.user?.email,
          full_name: session?.user?.user_metadata?.full_name,
          role: 'staff',
        }
      );
    } catch (err) {
      console.error('Profile load error:', err);
      setProfile({
        id: userId,
        email: session?.user?.email,
        full_name: session?.user?.user_metadata?.full_name,
        role: 'staff',
      });
    } finally {
      setLoading(false);
    }
  }

  async function signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    // Session is null when "Confirm signup" is ON — stash email for the verify page
    if (!data.session && data.user) {
      sessionStorage.setItem('verify_email', data.user.email);
    }
    return data;
  }

  // 8-digit OTP confirmation (type: 'signup')
  async function verifyEmail(email, otp) {
    const { error } = await supabase.auth.verifyOtp({
      email, token: otp, type: 'signup',
    });
    if (error) throw error;
    sessionStorage.removeItem('verify_email');
  }

  // Resend the 8-digit code
  async function resendCode(email) {
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) throw error;
  }

  // Sends the 8-digit reset code email (Reset Password template)
  async function resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  }

  // OTP-based reset: verify recovery code, then set new password
  async function resetPasswordWithOtp(email, otp, newPassword) {
    const { error: vErr } = await supabase.auth.verifyOtp({
      email, token: otp, type: 'recovery',
    });
    if (vErr) throw vErr;
    const { error: uErr } = await supabase.auth.updateUser({ password: newPassword });
    if (uErr) throw uErr;
  }

  // Magic-link fallback (if user clicked the link in email instead of typing code)
  async function updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null); setProfile(null);
  }

  const value = {
    session, profile, loading,
    user: session?.user,
    isAdmin: profile?.role === 'admin',
    signUp, signIn, signOut,
    verifyEmail, resendCode,
    resetPassword, resetPasswordWithOtp, updatePassword,
    refreshProfile: () => profile && loadProfile(profile.id),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}