import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Input, Button } from '../../components/ui';
import { Mail, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await resetPassword(data.email);
      // Stash email so ResetPassword page can pre-fill it
      sessionStorage.setItem('reset_email', data.email);
      toast.success('8-digit code sent to ' + data.email);
      navigate('/reset-password');
    } catch (err) {
      toast.error(
        err.message?.includes('not found')
          ? 'No account found with that email address.'
          : err.message || 'Failed to send reset code'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-red-500 text-white mb-4">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Forgot Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            We'll send an 8-digit code to your email
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@otml.com.pg"
            icon={Mail}
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
            })}
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Sending code...' : 'Send Reset Code'}
          </Button>

          <div className="text-center">
            <Link
              to="/signin"
              className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-600"
            >
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </Link>
          </div>
        </form>

        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>What happens next?</strong> An 8-digit code will be sent to your email.
            Use it on the next screen together with your new password. The code expires in 1 hour.
          </p>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Ok Tedi Mining Limited · Payment App
        </p>
      </div>
    </div>
  );
}