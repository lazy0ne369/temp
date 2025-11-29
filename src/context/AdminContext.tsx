import React, { createContext, useState, useContext, ReactNode } from "react";

export interface UserRequest {
  id: string;
  email: string;
  name: string;
  phone: string;
  propertyType: string;
  improvementType: string;
  budget: string;
  timestamp: string;
}

interface AdminContextType {
  isAdminAuthenticated: boolean;
  adminLogin: (username: string, password: string) => boolean;
  adminLogout: () => void;
  userRequests: UserRequest[];
  addUserRequest: (request: UserRequest) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin@123";

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [userRequests, setUserRequests] = useState<UserRequest[]>([
    {
      id: "1",
      email: "john@example.com",
      name: "John Doe",
      phone: "+1 (555) 123-4567",
      propertyType: "House",
      improvementType: "Kitchen Remodel",
      budget: "$25,000 - $35,000",
      timestamp: "2025-11-29 10:30 AM",
    },
    {
      id: "2",
      email: "sarah@example.com",
      name: "Sarah Smith",
      phone: "+1 (555) 234-5678",
      propertyType: "Apartment",
      improvementType: "Bathroom Renovation",
      budget: "$8,000 - $15,000",
      timestamp: "2025-11-29 2:15 PM",
    },
    {
      id: "3",
      email: "mike@example.com",
      name: "Mike Johnson",
      phone: "+1 (555) 345-6789",
      propertyType: "Condo",
      improvementType: "Energy Efficiency",
      budget: "$5,000 - $10,000",
      timestamp: "2025-11-29 4:45 PM",
    },
  ]);

  const adminLogin = (username: string, password: string): boolean => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
  };

  const addUserRequest = (request: UserRequest) => {
    setUserRequests([...userRequests, request]);
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminAuthenticated,
        adminLogin,
        adminLogout,
        userRequests,
        addUserRequest,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return context;
};
