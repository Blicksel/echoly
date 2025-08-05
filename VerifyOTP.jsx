import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Mail, ArrowRight, RefreshCw } from 'lucide-react';

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP, sendOTP, error, clearError, user } = useAuth();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState(location.state?.email || '');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Redirect if already verified
  useEffect(() => {
    if (user?.is_verified) {
      navigate('/creator/dashboard');
    }
  }, [user, navigate]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !code) return;

    setLoading(true);
    clearError();

    try {
      await verifyOTP(email, code);
      // Navigation will be handled by the auth context/App component
    } catch (error) {
      console.error('OTP verification failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email || resendCooldown > 0) return;

    setResendLoading(true);
    clearError();

    try {
      await sendOTP(email);
      setResendCooldown(60); // 60 second cooldown
    } catch (error) {
      console.error('Failed to resend OTP:', error);
    } finally {
      setResendLoading(false);
    }
  };

  const handleCodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8 echoly-fade-in">
          <div className="echoly-float mb-4">
            <Shield className="w-12 h-12 mx-auto text-accent echoly-pulse" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="echoly-gradient-text">Verify Your Email</span>
          </h1>
          <p className="text-muted-foreground">
            We've sent a verification code to your email
          </p>
        </div>

        {/* Verification Form */}
        <Card className="echoly-card echoly-fade-in">
          <CardHeader className="text-center">
            <CardTitle>Enter Verification Code</CardTitle>
            <CardDescription>
              {email ? (
                <>
                  Check your email at <strong>{email}</strong> for a 6-digit code
                </>
              ) : (
                'Please enter your email and the verification code'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                {!email && (
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        id="email"
                        type="email"
                        required
                        className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="code" className="block text-sm font-medium mb-2">
                    Verification Code
                  </label>
                  <input
                    id="code"
                    type="text"
                    required
                    maxLength={6}
                    className="w-full px-4 py-3 text-center text-2xl font-mono tracking-widest border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="000000"
                    value={code}
                    onChange={handleCodeChange}
                  />
                  <p className="text-xs text-muted-foreground mt-1 text-center">
                    Enter the 6-digit code from your email
                  </p>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={loading || !email || code.length !== 6}
                className="w-full echoly-button py-3 text-lg"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    Verify Email
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                )}
              </Button>

              {/* Resend OTP */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Didn't receive the code?
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={resendLoading || resendCooldown > 0 || !email}
                  onClick={handleResendOTP}
                  className="text-primary hover:text-primary/80"
                >
                  {resendLoading ? (
                    <div className="flex items-center">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </div>
                  ) : resendCooldown > 0 ? (
                    `Resend in ${resendCooldown}s`
                  ) : (
                    <div className="flex items-center">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Resend Code
                    </div>
                  )}
                </Button>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Need to use a different email?{' '}
                  <a href="/register" className="text-primary hover:underline font-medium">
                    Start over
                  </a>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>
            Email verification helps us ensure the security of your account and 
            enables us to send you important updates about your content.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;

