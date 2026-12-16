import React, { useState } from 'react';
import {
  Terminal,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import ModeToggle from '@/components/ModeToggle';

export default function DeveloperLoginScreen({ onDeveloperLogin, onGoLanding }) {
  const [email, setEmail] = useState('dev@hoteldeltadream.in');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Please enter the developer password.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await onDeveloperLogin({ email: email.trim(), password });
    setIsSubmitting(false);
    if (res && res.ok === false) {
      setErrorMsg(res.error || 'Invalid developer credentials.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-6 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 dark:bg-slate-800">
            <Terminal className="size-4" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none">Developer Portal</p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              Hotel Delta Dream • /developer
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onGoLanding && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onGoLanding}
              className="gap-1.5 text-xs"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Website</span>
            </Button>
          )}
          <ModeToggle />
        </div>
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6 space-y-2">
          <Badge variant="outline" className="gap-1.5 border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <ShieldAlert className="size-3" />
            Restricted System Access
          </Badge>
          <h1 className="text-xl font-bold tracking-tight">
            Developer Console Login
          </h1>
          <p className="text-xs text-muted-foreground">
            Inspect Redis cache keys, SQLite database tables, and fix live records.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="dev-email" className="flex items-center gap-1.5 text-xs">
              <Mail className="size-3.5 text-muted-foreground" />
              <span>Developer Email</span>
            </Label>
            <Input
              id="dev-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dev@hoteldeltadream.in"
              autoComplete="username"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dev-password" className="flex items-center gap-1.5 text-xs">
              <Lock className="size-3.5 text-muted-foreground" />
              <span>Developer Password *</span>
            </Label>
            <div className="relative">
              <Input
                id="dev-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter DEV_PASSWORD"
                className="pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {errorMsg}
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
            <span>{isSubmitting ? 'Verifying...' : 'Open Developer Console'}</span>
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Hidden Developer Route • Credentials verified via server .env
      </p>
    </div>
  );
}
