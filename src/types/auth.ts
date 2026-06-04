export interface User {
  id: string;
  name: string;
  email: string;
  title?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (name: string, email: string, password: string, title?: string) => Promise<void>;
  logout: () => void;
  deleteAccount: (password: string) => Promise<void>;
}
