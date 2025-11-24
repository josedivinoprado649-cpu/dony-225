// FIX: The 'Client' type was not exported from App.tsx. It is now defined in and imported from types.ts.
import type { Client } from '../types';

// This service simulates a backend API for authentication.
// In a real application, these functions would make network requests to a server.

const ADMIN_EMAIL = 'josedivinopradodalapa@gmail.com';
const ADMIN_BACKEND_PASSWORD = '12345678';


const loginAdmin = async ({ email, password }: { email: string, password: string }): Promise<{ success: boolean }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_BACKEND_PASSWORD) {
    return { success: true };
  } else {
    throw new Error('Email ou senha de administrador inválidos.');
  }
};

interface VipLoginParams {
  loginId: string;
  password: string; 
  clients: Client[];
}

const loginVip = async ({ loginId, password, clients }: VipLoginParams): Promise<{ success: boolean; isAdmin: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    const normalizedLoginId = loginId.toLowerCase().trim();

    // Find client by username
    const client = clients.find(c => c.username.toLowerCase() === normalizedLoginId);

    if (!client) {
        throw new Error('Cliente VIP não encontrado.');
    }

    // Check against the stored password
    if (password === client.password) {
        return { success: true, isAdmin: false };
    } else {
        throw new Error('Senha VIP incorreta.');
    }
};

export const authService = {
  loginAdmin,
  loginVip,
};