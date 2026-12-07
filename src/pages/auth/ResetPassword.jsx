import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Input, Button } from '../../components/ui';
import { Lock, Mail, ShieldCheck } from 'lucide-react';

export default function ResetPassword() {
  const { resetPasswordWithOtp, updatePassword, session } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  // If a magic-link landed us here, session already exists — skip the code step
  const [hasSession] = useState(!!session);
  const { register, handleSubmit, formState: { errors }, watch } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (hasSession) {
        await updatePassword(data.password);
      } else {
        await resetPasswordWithOtp(data.email, data.otp, data.password);
      }
      toast.success('Password updated — you can now sign in.');
      navigate('/signin', { replace: true });
    } catch (err) {
      toast.error(
        err.message?.includes('invalid')
          ? 'Invalid code. Please request a new one.'
          : err.message || 'Failed to update password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-brand-500 text-white mb-4">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            {hasSession
              ? 'Choose a new password'
              : 'Enter the 8-digit code from your email + new password'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
          {!hasSession && (
            <>
              <Input
                label="Email" type="email" icon={Mail}
                placeholder="you@otml.com.pg"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                })}
              />
              <Input
                label="8-Digit Code" inputMode="numeric" maxLength={8}
                placeholder="• • • • • • • •"
                className="[&_input]:text-center [&_input]:text-lg [&_input]:tracking-[0.4em] [&_input]:font-mono"
                error={errors.otp?.message}
                {...register('otp', {
                  required: 'Code is required',
                  pattern: { value: /^\d{8}$/, message: 'Must be 8 digits' },
                })}
              />
            </>
          )}
          <Input
            label="New Password" type="password" icon={Lock}
            placeholder="Minimum 8 characters"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'At least 8 characters' },
            })}
          />
          <Input
            label="Confirm Password" type="password" icon={Lock}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm password',
              validate: (v) => v === watch('password') || 'Passwords do not match',
            })}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </div>
    </div>
  );
}