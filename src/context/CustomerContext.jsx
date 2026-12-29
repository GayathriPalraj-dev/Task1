import { createContext, useContext, useState } from "react";

export const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const [customers, setCustomers] = useState([]);

  function addCustomer(customer) {
    setCustomers((current) => [customer, ...current]);
  }

  function updateCustomer(id, updatedCustomer) {
    setCustomers((current) =>
      current.map((customer) =>
        customer._id === id ? updatedCustomer : customer,
      ),
    );
  }

  function deleteCustomer(id) {
    setCustomers((current) =>
      current.filter((customer) => customer._id !== id),
    );
  }

  return (
    <CustomerContext.Provider
      value={{ customers, setCustomers, addCustomer, updateCustomer, deleteCustomer }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error("useCustomer must be used inside CustomerProvider.");
  }
  return context;
}
