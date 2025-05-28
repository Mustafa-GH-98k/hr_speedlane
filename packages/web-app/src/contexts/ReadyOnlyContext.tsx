import React, { createContext, useContext } from 'react';

interface ReadonlyContextProps {
  viewOnly: boolean;
}

const ReadonlyContext = createContext<ReadonlyContextProps>({
  viewOnly: false,
});

export const ReadonlyProvider: React.FC<{
  viewOnly: boolean;
  children: React.ReactNode;
}> = ({ viewOnly, children }) => {
  return (
    <ReadonlyContext.Provider value={{ viewOnly }}>
      {children}
    </ReadonlyContext.Provider>
  );
};

export const useReadonly = (): ReadonlyContextProps =>
  useContext(ReadonlyContext);
