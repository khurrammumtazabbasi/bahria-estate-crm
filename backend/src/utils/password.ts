import bcrypt from 'bcryptjs';

/**
 * Hashes a plain-text password using bcrypt with 10 salt rounds.
 */
export const hashPassword = async (plainPassword: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};
