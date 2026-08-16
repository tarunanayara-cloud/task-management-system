import { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        // FIXED: Access user and token directly from response.data, not .data.data
        login(response.data.user, response.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <p className="text-center text-gray-600 mb-6 font-medium">Sign in to start your session</p>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <Input 
          id="email" 
          label="Email Address" 
          type="email" 
          placeholder="admin@example.com" 
          required 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
        />
        
        <Input 
          id="password" 
          label="Password" 
          type="password" 
          placeholder="••••••••" 
          required 
          value={password} 
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" variant="primary" fullWidth disabled={isLoading}>
          {isLoading ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-gray-600">New to TaskAdmin? </span>
        <Link to="/register" className="text-blue-600 hover:underline font-medium">
          Register a new membership
        </Link>
      </div>
    </div>
  );
};

export default Login;