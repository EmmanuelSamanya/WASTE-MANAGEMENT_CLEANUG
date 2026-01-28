"use client";

import { Role } from "@/lib/types";
import React, {
  createContext,
  useReducer,
  useContext,
  useEffect,
  ReactNode,
} from "react";

// Define the shape of a user
export interface User {
  user_id: string;
  username: string;
  email: string;
  password?: string;
  role: Role;
  profile?: Profile;
  profile_id: string;
}

export interface Profile {
  id?: string;
  full_name?: string;
  role: Role;
  phone: string;
}

// Define the shape of the authentication state
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}

// Define the actions that can be dispatched
type AuthAction =
  | { type: "LOGIN_SUCCESS"; payload: User }
  | { type: "LOGOUT" }
  | { type: "INITIALIZE" };

// Define the initial state
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  isLoading: true,
};

// Create the reducer function to handle state changes
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "INITIALIZE":
      // In a real app, you would check for a token in localStorage here
      return { ...state, isLoading: false };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload,
        isLoading: false,
      };
    case "LOGOUT":
      // In a real app, you would clear the token from localStorage here
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        isLoading: false,
      };
    default:
      return state;
  }
};

// Create the Auth Context
const AuthContext = createContext<
  | {
      state: AuthState;
      dispatch: React.Dispatch<AuthAction>;
    }
  | undefined
>(undefined);

// Create the Auth Provider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // This simulates checking for an existing session when the app loads
    dispatch({ type: "INITIALIZE" });
  }, []);

  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};

// Create a custom hook for easy access to the Auth Context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
