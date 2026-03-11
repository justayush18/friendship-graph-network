"use client"

import React, { createContext, useState, useContext, ReactNode } from 'react';

// Define what the "brain" holds
interface ServerStatusContextType {
  isServerOnline: boolean;
  setServerOnline: (isOnline: boolean) => void;
}

// Create the context with a default value
const ServerStatusContext = createContext<ServerStatusContextType | undefined>(undefined);

// Create the "Provider" component that will wrap your whole app
export const ServerStatusProvider = ({ children }: { children: ReactNode }) => {
  const [isServerOnline, setIsServerOnline] = useState(true); // Assume it's online at first

  return (
    <ServerStatusContext.Provider value={{ isServerOnline, setServerOnline: setIsServerOnline }}>
      {children}
    </ServerStatusContext.Provider>
  );
};

// Create a "hook" to easily use the context in any component
export const useServerStatus = () => {
  const context = useContext(ServerStatusContext);
  if (context === undefined) {
    throw new Error('useServerStatus must be used within a ServerStatusProvider');
  }
  return context;
};