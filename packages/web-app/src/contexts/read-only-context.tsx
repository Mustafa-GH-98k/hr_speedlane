import React, { createContext, useContext } from 'react';

interface ReadOnlyContextProps {
  viewOnly: boolean;
}

const ReadOnlyContext = createContext<ReadOnlyContextProps>({
  viewOnly: false,
});

export const ReadOnlyProvider: React.FC<{
  viewOnly: boolean;
  children: React.ReactNode;
}> = ({ viewOnly, children }) => {
  return (
    <ReadOnlyContext.Provider value={{ viewOnly }}>
      {children}
    </ReadOnlyContext.Provider>
  );
};

export const useReadOnly = (): ReadOnlyContextProps =>
  useContext(ReadOnlyContext);
