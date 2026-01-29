'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface GpContainerContextType {
  isLoaded: boolean;
  gpContainer: typeof window.gpContainer | null;
}

const GpContainerContext = createContext<GpContainerContextType>({
  isLoaded: false,
  gpContainer: null,
});

export function GpContainerProvider({ children }: { children: ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [gpContainer, setGpContainer] = useState<typeof window.gpContainer | null>(null);

  useEffect(() => {
    const handleScriptLoad = () => {
      if (typeof window !== 'undefined' && window.gpContainer) {
        setGpContainer(window.gpContainer);
        setIsLoaded(true);
      }
    };

    // Check if already loaded
    if (typeof window !== 'undefined' && window.gpContainer) {
      handleScriptLoad();
    } else {
      // Listen for custom event
      window.addEventListener('gpContainerLoaded', handleScriptLoad);
    }

    return () => {
      window.removeEventListener('gpContainerLoaded', handleScriptLoad);
    };
  }, []);

  return (
    <GpContainerContext.Provider value={{ isLoaded, gpContainer }}>
      {children}
    </GpContainerContext.Provider>
  );
}

export function useGpContainer() {
  return useContext(GpContainerContext);
}
