import React from 'react';

import { Button } from '@/components/shadcn-ui/button';

interface LogoutButtonProps {
  logout: () => void;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ logout }) => {
  return <Button onClick={logout}>Logout</Button>;
};

export default LogoutButton;
