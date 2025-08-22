import { useEffect, useState } from 'react';

import { authApi } from '@/lib/api';
import { API_URL } from '@/lib/constants';

import { useDebounce } from './useDebounce';

export type SubdomainStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'taken'
  | 'error';

export function useSubdomainAvailability(
  subdomain: string,
  originalSubdomain?: string,
): SubdomainStatus {
  const [status, setStatus] = useState<SubdomainStatus>('idle');
  const debouncedSubdomain = useDebounce(subdomain, 500); // 500ms delay

  useEffect(() => {
    const checkAvailability = async () => {
      if (debouncedSubdomain === originalSubdomain) {
        setStatus('available');
        return;
      }
      // Don't check if the input is too short or empty
      if (debouncedSubdomain.length < 3) {
        setStatus('idle');
        return;
      }

      setStatus('checking');

      try {
        const response = await authApi.get(
          `${API_URL}/company/check-subdomain`,
          {
            params: { subdomain: debouncedSubdomain },
          },
        );
        setStatus(response.data.data.available ? 'available' : 'taken');
      } catch (error) {
        console.error('Subdomain check failed:', error);

        setStatus('error');
      }
    };

    checkAvailability();
  }, [debouncedSubdomain, originalSubdomain]); //only runs when the debounced value changes

  return status;
}
