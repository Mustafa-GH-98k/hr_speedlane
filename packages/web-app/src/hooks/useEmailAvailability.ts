'use client';

import { API_URL } from "@/lib/constants";
import { isValidEmail } from "@/lib/email-helper";
import axios from "axios";
import { useState, useEffect } from "react";
import { useDebounce } from "./useDebounce";
import { authApi, publicApi } from "@/lib/api";


export type EmailStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid_format' | 'error';

export function useEmailAvailability(email: string): EmailStatus {
  const [status, setStatus] = useState<EmailStatus>('idle');
  const debouncedEmail = useDebounce(email, 500); // 500ms delay

  useEffect(() => {
    const check = async () => {
      // 1. check for a valid email format
      if (!debouncedEmail) {
        setStatus('idle');
        return;
      }
      if (!isValidEmail(debouncedEmail)) {
        setStatus('invalid_format');
        return;
      }
      
      // 2. if the format is valid, check the backend
      setStatus('checking');
      try {
        const response = await publicApi.get(`${API_URL}/auth/check-email`, {
          params: { email: debouncedEmail },
        });
        setStatus(response.data.data.available ? 'available' : 'taken');
      } catch (error) {
        console.error("Email check failed:", error);
        setStatus('error'); 
      }
    };

    check();
  }, [debouncedEmail]);

  return status;
}