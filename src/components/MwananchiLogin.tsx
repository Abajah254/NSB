import { useState } from 'react';
import { User, Lock, Eye, EyeOff, Camera, Users } from 'lucide-react';

interface MwananchiLoginProps {
  onLogin: (username: string, password: string) => void;
  onBackToAdmin: () => void;
}

export function MwananchiLogin({ onLogin, onBackToAdmin }: MwananchiLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate authentication delay
    setTimeout(() => {
      // Simple authentication for individual users
      if (username && password) {
        onLogin(username, password);
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="card p-8">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 bg-success-100 rounded-xl mb-4">
              <Camera className="w-8 h-8 text-success-600" />
            </div>
            <h1 className="text-title-sm text-gray-900 mb-2">Mwananchi Spot</h1>
            <p className="text-body-sm text-gray-500">Citizen Reporting Portal</p>
          </div>

          {/* User Type Selection */}
          <div className="mb-6">
            <div className="bg-success-50 border border-success-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-success-600" />
                <div>
                  <p className="text-body-sm font-medium text-success-800">Individual Citizen Access</p>
                  <p className="text-xs text-success-600">Report waste issues in your area</p>
                </div>
              </div>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block text-body-sm font-medium text-gray-700 mb-2">
                Your Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input pl-10"
                  placeholder="Enter your name"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-body-sm font-medium text-gray-700 mb-2">
                Phone Number (as password)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 pr-10"
                  placeholder="Enter your phone number"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !username || !password}
              className="btn btn-success w-full btn-sm"
            >
              {isLoading ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : (
                'Access Reporting Portal'
              )}
            </button>
          </form>

          {/* Demo Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-body-sm text-gray-600 mb-2">Demo Access:</p>
            <div className="text-xs text-gray-500">
              <p>Name: John Citizen</p>
              <p>Phone: 0712345678</p>
            </div>
          </div>

          {/* Back to Admin */}
          <div className="mt-6 text-center">
            <button
              onClick={onBackToAdmin}
              className="text-body-sm text-primary-600 hover:text-primary-500"
            >
              ← Back to Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
