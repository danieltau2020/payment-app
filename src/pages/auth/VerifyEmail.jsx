import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Input, Button } from '../../components/ui';
import { ShieldCheck, RotateCw } from 'lucide-react';

export default function VerifyEmail() {
  const { verifyEmail, resendCode, session } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState(
    sessionStorage.getItem('verify_email') || session?.user?.email || ''
  );
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (!email) navigate('/signup'); // no email to verify
  }, [email, navigate]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await verifyEmail(email, data.otp);
      toast.success('Email verified — welcome to Payment App!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(
        err.message?.includes('expired')
          ? 'Code expired. Please resend and try again.'
          : 'Invalid code. Check the 8 digits and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendCode(email);
      toast.success('New code sent to ' + email);
    } catch (err) {
      toast.error(err.message || 'Could not resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500 text-white mb-4">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Verify Email</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter the <strong>8-digit code</strong> sent to<br />
            <span className="font-medium text-slate-700">{email}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
          <Input
            label="Verification Code"
            placeholder="• • • • • • • •"
            inputMode="numeric"
            maxLength={8}
            className="[&_input]:text-center [&_input]:text-xl [&_input]:tracking-[0.5em] [&_input]:font-mono"
            error={errors.otp?.message}
            {...register('otp', {
              required: 'Code is required',
              pattern: {
                value: /^\d{8}$/,
                message: 'Code must be exactly 8 digits',
              },
            })}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Email'}
          </Button>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="w-full flex items-center justify-center gap-2 text-sm text-brand-600 hover:underline disabled:opacity-50"
          >
            <RotateCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
            {resending ? 'Sending new code...' : 'Resend code'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Code expires in 1 hour · Ok Tedi Mining Limited · CMCA
        </p>
      </div>
    </div>
  );
}