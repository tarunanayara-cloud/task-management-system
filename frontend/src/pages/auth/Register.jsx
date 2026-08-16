import { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Basic password validation
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setIsLoading(true);

    try {
      const response = await api.post('/auth/register', { name, email, password });
      if (response.data.success) {
        // Automatically log the user in after successful registration
        login(response.data.data.user, response.data.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <p className="text-center text-gray-600 mb-6 font-medium">Register a new membership</p>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister}>
        <Input 
          id="name" 
          label="Full Name" 
          type="text" 
          placeholder="Alice Admin" 
          required 
          value={name} 
          onChange={(e) => setName(e.target.value)}
        />

        <Input 
          id="email" 
          label="Email Address" 
          type="email" 
          placeholder="alice@example.com" 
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

        <Input 
          id="confirmPassword" 
          label="Confirm Password" 
          type="password" 
          placeholder="••••••••" 
          required 
          value={confirmPassword} 
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <Button type="submit" variant="primary" fullWidth className="mt-4" disabled={isLoading}>
          {isLoading ? 'Registering...' : 'Register'}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-gray-600">Already have an account? </span>
        <Link to="/login" className="text-blue-600 hover:underline font-medium">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Register;