import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Checkbox } from '../../../components/ui/Checkbox';
import Icon from '../../../components/AppIcon';

const LoginForm = ({ onLogin, isLoading }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const navigate = useNavigate();

  // Mock credentials for different user types
  const mockCredentials = [
    { email: 'manager@neuorial.com', password: 'Manager123!', role: 'Sales Manager' },
    { email: 'rep@neuorial.com', password: 'Rep123!', role: 'Sales Representative' },
    { email: 'executive@neuorial.com', password: 'Exec123!', role: 'Executive' },
    { email: 'operations@neuorial.com', password: 'Ops123!', role: 'Operations Manager' }
  ];

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'email':
        if (!value) {
          newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/?.test(value)) {
          newErrors.email = 'Please enter a valid email address';
        } else {
          delete newErrors?.email;
        }
        break;
      case 'password':
        if (!value) {
          newErrors.password = 'Password is required';
        } else if (value?.length < 6) {
          newErrors.password = 'Password must be at least 6 characters';
        } else {
          delete newErrors?.password;
        }
        break;
      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e?.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));

    if (touched?.[name] && name !== 'rememberMe') {
      validateField(name, fieldValue);
    }
  };

  const handleInputBlur = (e) => {
    const { name, value } = e?.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    
    // Validate all fields
    const isEmailValid = validateField('email', formData?.email);
    const isPasswordValid = validateField('password', formData?.password);
    
    if (!isEmailValid || !isPasswordValid) {
      setTouched({ email: true, password: true });
      return;
    }

    // Check credentials
    const validCredential = mockCredentials?.find(
      cred => cred?.email === formData?.email && cred?.password === formData?.password
    );

    if (!validCredential) {
      setErrors({
        submit: 'Invalid email or password. Please check your credentials and try again.'
      });
      return;
    }

    // Clear any previous errors
    setErrors({});

    // Call parent login handler
    onLogin({
      email: formData?.email,
      role: validCredential?.role,
      rememberMe: formData?.rememberMe
    });
  };

  const handleForgotPassword = () => {
    // In a real app, this would navigate to forgot password page
    alert('Password reset functionality would be implemented here. Please contact your system administrator.');
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-card border border-border rounded-lg shadow-card p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path 
                d="M12 2L2 7L12 12L22 7L12 2Z" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
              <path 
                d="M2 17L12 22L22 17" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
              <path 
                d="M2 12L12 17L22 12" 
                stroke="white" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-card-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to your NeuorialAI dashboard</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Submit Error */}
          {errors?.submit && (
            <div className="bg-error/10 border border-error/20 rounded-lg p-3 flex items-center space-x-2">
              <Icon name="AlertCircle" size={16} className="text-error flex-shrink-0" />
              <p className="text-sm text-error">{errors?.submit}</p>
            </div>
          )}

          {/* Email Field */}
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData?.email}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            error={touched?.email ? errors?.email : ''}
            required
            className="w-full"
          />

          {/* Password Field */}
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData?.password}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            error={touched?.password ? errors?.password : ''}
            required
            className="w-full"
          />

          {/* Remember Me */}
          <div className="flex items-center justify-between">
            <Checkbox
              label="Remember me"
              name="rememberMe"
              checked={formData?.rememberMe}
              onChange={handleInputChange}
            />
            
            <Button
              variant="link"
              onClick={handleForgotPassword}
              type="button"
              className="text-sm text-primary hover:text-primary/80 p-0 h-auto"
            >
              Forgot password?
            </Button>
          </div>

          {/* Sign In Button */}
          <Button
            type="submit"
            variant="default"
            size="lg"
            fullWidth
            loading={isLoading}
            disabled={isLoading}
            className="mt-8"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        {/* Demo Credentials Info */}
        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center mb-3">Demo Credentials:</p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Manager:</span>
              <span className="font-mono">manager@neuorial.com / Manager123!</span>
            </div>
            <div className="flex justify-between">
              <span>Sales Rep:</span>
              <span className="font-mono">rep@neuorial.com / Rep123!</span>
            </div>
            <div className="flex justify-between">
              <span>Executive:</span>
              <span className="font-mono">executive@neuorial.com / Exec123!</span>
            </div>
            <div className="flex justify-between">
              <span>Operations:</span>
              <span className="font-mono">operations@neuorial.com / Ops123!</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;