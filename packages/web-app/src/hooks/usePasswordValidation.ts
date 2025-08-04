import { useState } from 'react';

export const usePasswordValidation = () => {
  const [passwordErrors, setPasswordErrors] = useState<string[] | null>(null);
  //TODO check if it's best practice to set the initial value optimistically to true
  //NOTE : current reason is for the register form to show a enabled register button in the first user attempt to register
  const [isPasswordValid, setIsPasswordValid] = useState<boolean>(true);

  const validatePassword = (password: string) => {
    const newErrors: string[] = [];

    if (password.length < 8)
      newErrors.push('Password must be at least 8 characters');
    if (!/[A-Z]/.test(password))
      newErrors.push('At least one uppercase letter required');
    if (!/[a-z]/.test(password))
      newErrors.push('At least one lowercase letter required');
    if (!/[0-9]/.test(password)) newErrors.push('At least one number required');
    if (!/[^A-Za-z0-9]/.test(password))
      newErrors.push('At least one special character required');

    const valid = newErrors.length === 0;
    setIsPasswordValid(valid);

    setPasswordErrors(valid ? null : newErrors);
    return valid;
  };

  return {
    passwordErrors,
    isPasswordValid,
    validatePassword,
  };
};
