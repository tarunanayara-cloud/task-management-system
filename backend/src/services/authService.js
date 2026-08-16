import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as userRepository from '../repositories/userRepository.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' } // Token expires in 1 day
  );
};

export const registerUser = async (name, email, password) => {
  // 1. Check if user already exists
  const existingUser = await userRepository.findUserByEmail(email);
  if (existingUser) {
    throw new Error('Email is already registered');
  }

  // 2. Hash the password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // 3. Create the user in the database
  const user = await userRepository.createUser(name, email, hashedPassword);

  // 4. Generate JWT
  const token = generateToken(user);

  return { user, token };
};

export const loginUser = async (email, password) => {
  // 1. Find user
  const user = await userRepository.findUserByEmail(email);
  if (!user || !user.password) {
    throw new Error('Invalid email or password'); // Vague message for security
  }

  // 2. Compare passwords
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  // 3. Generate JWT
  const token = generateToken(user);

  // Remove password from the user object before returning
  delete user.password;
  
  return { user, token };
};

