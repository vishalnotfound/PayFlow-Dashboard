export interface User {
  id: string;
  username: string;
  email: string;
  balance: number;
}

export interface Transaction {
  id: string;
  sender_id: string;
  sender_username: string;
  receiver_id: string;
  receiver_username: string;
  amount: number;
  type: 'credit' | 'debit';
  timestamp: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface WalletBalanceResponse {
  balance: number;
  currency: string;
}

export interface ApiError {
  detail: string;
}