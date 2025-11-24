
// Os tipos relacionados a pedidos foram movidos para services/deliveryService.ts
// para centralizar a lógica de negócios e a estrutura de dados em um único local.

export interface TranscriptEntry {
    id: string;
    role: 'user' | 'model' | 'tool';
    text: string;
}

// FIX: Define and export the Client interface to be used in other components.
export interface Client {
    id: number;
    name: string;
    phone: string;
    email?: string;
    purchases: number;
    username: string;
    password: string;
}
