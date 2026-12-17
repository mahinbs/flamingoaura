import React, { createContext, useCallback, useContext, useState } from "react";

const ServiceQueryContext = createContext({
  isOpen: false,
  selectedCategory: "",
  selectedService: "",
  openServiceQuery: () => {},
  closeServiceQuery: () => {},
});

export function ServiceQueryProvider({ children }) {
  const [state, setState] = useState({
    isOpen: false,
    selectedCategory: "",
    selectedService: "",
  });

  const openServiceQuery = useCallback(
    ({ category = "", serviceName = "" } = {}) => {
      setState({
        isOpen: true,
        selectedCategory: category,
        selectedService: serviceName,
      });
    },
    []
  );

  const closeServiceQuery = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <ServiceQueryContext.Provider
      value={{
        ...state,
        openServiceQuery,
        closeServiceQuery,
      }}
    >
      {children}
    </ServiceQueryContext.Provider>
  );
}

export function useServiceQuery() {
  return useContext(ServiceQueryContext);
}
