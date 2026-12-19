import React, { createContext, useContext, useState } from "react";

const DesignModeContext = createContext({
  designMode: "redesigned",
  setDesignMode: () => {},
});

export function DesignModeProvider({ children, initialMode = "redesigned" }) {
  const [designMode, setDesignMode] = useState(initialMode);

  return (
    <DesignModeContext.Provider value={{ designMode, setDesignMode }}>
      <div
        className={
          designMode === "redesigned"
            ? "fa-redesigned"
            : "fa-design-original"
        }
      >
        {children}
      </div>
    </DesignModeContext.Provider>
  );
}

export function useDesignMode() {
  return useContext(DesignModeContext);
}
