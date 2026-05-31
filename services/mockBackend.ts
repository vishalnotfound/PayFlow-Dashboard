import { User, Transaction, AuthResponse } from '../types';

// Storage Keys
const DB_USERS_KEY = 'payflow_db_users';
const DB_TRANSACTIONS_KEY = 'payflow_db_transactions';

// Initial Data Helper
const getStorage = <T>(key: string, initial: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) return initial;
  try {
    return JSON.parse(stored);
  } catch {
    return initial;
  }
};

const setStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Types for internal DB
interface DbUser extends User {
  password_hash: string;
}

interface DbTransaction {
  id: string;
  sender_id: string;
  receiver_id: string;
  amount: number;
  timestamp: string;
}

// SIMULATE DELAY
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Safe random UUID generator for both secure and insecure contexts (e.g. HTTP, IP address)
const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const mockBackend = {

  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    await delay(800);
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);

    if (users.find(u => u.username === username || u.email === email)) {
      throw new Error("Username or email already registered");
    }

    const newUser: DbUser = {
      id: generateUUID(),
      username,
      email,
      balance: 1000.00, // Sign up bonus
      password_hash: btoa(password), // MOCK HASHING (Do not use in prod)
    };

    users.push(newUser);
    setStorage(DB_USERS_KEY, users);

    // Initial Deposit Transaction
    const transactions = getStorage<DbTransaction[]>(DB_TRANSACTIONS_KEY, []);
    transactions.push({
      id: generateUUID(),
      sender_id: 'SYSTEM',
      receiver_id: newUser.id,
      amount: 1000.00,
      timestamp: new Date().toISOString()
    });
    setStorage(DB_TRANSACTIONS_KEY, transactions);

    return {
      access_token: `jwt-mock-${newUser.id}`,
      token_type: 'bearer',
      user: { id: newUser.id, username: newUser.username, email: newUser.email, balance: newUser.balance }
    };
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    await delay(600);
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);
    const user = users.find(u => u.username === username && u.password_hash === btoa(password));

    if (!user) {
      throw new Error("Invalid credentials");
    }

    return {
      access_token: `jwt-mock-${user.id}`,
      token_type: 'bearer',
      user: { id: user.id, username: user.username, email: user.email, balance: user.balance }
    };
  },

  async getBalance(token: string): Promise<number> {
    await delay(300);
    const userId = token.replace('jwt-mock-', '');
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);
    const user = users.find(u => u.id === userId);

    if (!user) throw new Error("Unauthorized");
    return user.balance;
  },

  async transfer(token: string, recipientUsername: string, amount: number): Promise<Transaction> {
    await delay(1000);
    const senderId = token.replace('jwt-mock-', '');
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);

    const senderIndex = users.findIndex(u => u.id === senderId);
    const receiverIndex = users.findIndex(u => u.username === recipientUsername);

    if (senderIndex === -1) throw new Error("Unauthorized");
    if (receiverIndex === -1) throw new Error("Recipient not found");
    if (senderId === users[receiverIndex].id) throw new Error("Cannot send money to yourself");
    if (amount <= 0) throw new Error("Amount must be positive");
    if (users[senderIndex].balance < amount) throw new Error("Insufficient funds");

    // ATOMIC TRANSACTION SIMULATION
    users[senderIndex].balance -= amount;
    users[receiverIndex].balance += amount;

    setStorage(DB_USERS_KEY, users);

    const transactions = getStorage<DbTransaction[]>(DB_TRANSACTIONS_KEY, []);
    const newTx: DbTransaction = {
      id: generateUUID(),
      sender_id: senderId,
      receiver_id: users[receiverIndex].id,
      amount,
      timestamp: new Date().toISOString()
    };
    transactions.push(newTx);
    setStorage(DB_TRANSACTIONS_KEY, transactions);

    return {
      id: newTx.id,
      sender_id: senderId,
      sender_username: users[senderIndex].username,
      receiver_id: users[receiverIndex].id,
      receiver_username: users[receiverIndex].username,
      amount: newTx.amount,
      type: 'debit',
      timestamp: newTx.timestamp
    };
  },

  async getHistory(token: string): Promise<Transaction[]> {
    await delay(500);
    const userId = token.replace('jwt-mock-', '');
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);
    const allTransactions = getStorage<DbTransaction[]>(DB_TRANSACTIONS_KEY, []);

    // Filter and Map
    return allTransactions
      .filter(t => t.sender_id === userId || t.receiver_id === userId)
      .map(t => {
        const isSender = t.sender_id === userId;
        const otherId = isSender ? t.receiver_id : t.sender_id;
        const otherUser = users.find(u => u.id === otherId);
        const otherName = otherId === 'SYSTEM' ? 'System Deposit' : (otherUser?.username || 'Unknown');
        const myName = users.find(u => u.id === userId)?.username || 'Me';

        return {
          id: t.id,
          sender_id: t.sender_id,
          sender_username: isSender ? myName : otherName,
          receiver_id: t.receiver_id,
          receiver_username: isSender ? otherName : myName,
          amount: t.amount,
          type: (isSender ? 'debit' : 'credit') as 'credit' | 'debit',
          timestamp: t.timestamp
        };
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  async addMoney(token: string, amount: number): Promise<number> {
    await delay(500);
    const userId = token.replace('jwt-mock-', '');
    const users = getStorage<DbUser[]>(DB_USERS_KEY, []);
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) throw new Error("Unauthorized");

    users[userIndex].balance += amount;
    setStorage(DB_USERS_KEY, users);

    const transactions = getStorage<DbTransaction[]>(DB_TRANSACTIONS_KEY, []);
    transactions.push({
      id: generateUUID(),
      sender_id: 'SYSTEM',
      receiver_id: userId,
      amount,
      timestamp: new Date().toISOString()
    });
    setStorage(DB_TRANSACTIONS_KEY, transactions);

    return users[userIndex].balance;
  }
};