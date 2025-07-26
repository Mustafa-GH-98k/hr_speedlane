'use client';

import { useRouter } from "next/navigation";
import { useEffect } from "react";


const AuthSuccess = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');

  }, [router]);


  return (
    <div className='container relative min-w-full'>
      Successfully logged in , redirecting...
    </div>
  );
};

export default AuthSuccess;
