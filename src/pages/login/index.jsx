import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from './components/LoginForm';
import TrustSignals from './components/TrustSignals';
import LoginHeader from './components/LoginHeader';

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (credentials) => {
    setIsLoading(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Store user data in localStorage (in real app, this would be handled by auth context)
      localStorage.setItem('user', JSON.stringify({
        email: credentials?.email,
        role: credentials?.role,
        loginTime: new Date()?.toISOString(),
        rememberMe: credentials?.rememberMe
      }));
      
      // Navigate to dashboard
      navigate('/real-time-dashboard');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <LoginHeader />
      
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <LoginForm onLogin={handleLogin} isLoading={isLoading} />
        </div>
      </main>
      
      {/* Trust Signals Footer */}
      <TrustSignals />
    </div>
  );
};

export default LoginPage;