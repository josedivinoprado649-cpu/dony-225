/**
 * Author: José Divino Prado
 */

// FIX: Export OrderStatusValue type for use in other components.
export type OrderStatusValue = 'queue' | 'preparing' | 'delivering' | 'delivered';

export interface OrderStatus {
    id: string;
    items: string[];
    customerName: string;
    // FIX: Use the exported OrderStatusValue type.
    status: OrderStatusValue;
    eta: number; // minutes
    updates?: string[];
}

const DELIVERY_ORDERS_STORAGE_KEY = 'donyburguers-delivery-orders';

// Mantém alguns pedidos iniciais para demonstração se o localStorage estiver vazio.
const initialOrders: OrderStatus[] = [
    { id: '#1001', items: ['X-Salada'], customerName: 'Ana Silva', status: 'delivering', eta: 5, updates: ["Seu pedido saiu para entrega! Fique de olho. 👀"] },
    { id: '#1002', items: ['kikao', 'Ref. 1L'], customerName: 'Daniela Souza', status: 'preparing', eta: 15, updates: ["Já estamos preparando seu pedido com muito carinho! 👨‍🍳"] },
    { id: '#1003', items: ['pastel'], customerName: 'Bruno Santos', status: 'queue', eta: 25, updates: ["Seu pedido foi confirmado e já está na fila de preparo!"] },
];

const loadOrders = (): OrderStatus[] => {
    try {
        const storedOrders = localStorage.getItem(DELIVERY_ORDERS_STORAGE_KEY);
        if (storedOrders) {
            const parsedOrders = JSON.parse(storedOrders);

            // Validate data structure and migrate if necessary.
            if (Array.isArray(parsedOrders)) {
                let needsSave = false;
                const migratedOrders = parsedOrders
                    .filter(order => order && typeof order.id === 'string') // Filter out invalid entries
                    .map(order => {
                        // If 'updates' field is missing, add it.
                        if (!('updates' in order)) {
                            needsSave = true;
                            return { ...order, updates: [] };
                        }
                        return order;
                    });
                
                // Save back to localStorage if data was cleaned or migrated.
                if (needsSave || migratedOrders.length !== parsedOrders.length) {
                    saveOrders(migratedOrders);
                }
                return migratedOrders;
            }
        }
        // If no orders are stored, or data is invalid, initialize with default orders.
        saveOrders(initialOrders);
        return initialOrders;
    } catch (error) {
        console.error("Error loading orders from local storage, resetting to initial state.", error);
        // On a catastrophic parsing error, reset to a known good state to make the app usable.
        saveOrders(initialOrders);
        return initialOrders;
    }
};

const saveOrders = (orders: OrderStatus[]) => {
    try {
        localStorage.setItem(DELIVERY_ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (error) {
        console.error("Error saving orders to local storage", error);
    }
};

const getOrderStatus = async (searchTerm: string): Promise<OrderStatus | null> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 700));
    const orders = loadOrders();
    const term = searchTerm.toLowerCase().trim();

    // First, try to find by exact order ID match (e.g., "#1001")
    let foundOrder = orders.find(order => order.id.toLowerCase() === term);

    // If not found by ID, try to find by customer name (partial match)
    if (!foundOrder) {
        foundOrder = orders.find(order => order.customerName.toLowerCase().includes(term));
    }

    return foundOrder || null;
};


const addOrder = (items: string[], customerName: string): OrderStatus[] => {
    const orders = loadOrders();
    const newOrderIdNumber = (orders.length > 0 ? Math.max(...orders.map(o => parseInt(o.id.replace('#', '')))) : 1000) + 1;

    const newOrder: OrderStatus = {
        id: `#${newOrderIdNumber}`,
        items,
        customerName,
        status: 'queue',
        eta: 25, // Default ETA
        updates: [],
    };
    
    const updatedOrders = [newOrder, ...orders];
    return updatedOrders;
};

// FIX: Use the exported OrderStatusValue type in the function signature.
const updateOrderStatus = (orderId: string, status: OrderStatusValue): OrderStatus[] => {
    const orders = loadOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex > -1) {
        orders[orderIndex].status = status;
        // Update ETA based on status
        if (status === 'queue') orders[orderIndex].eta = 25;
        if (status === 'preparing') orders[orderIndex].eta = 15;
        if (status === 'delivering') orders[orderIndex].eta = 8;
        if (status === 'delivered') orders[orderIndex].eta = 0;
    }
    return orders;
};

const addOrderUpdate = (orderId: string, update: string): OrderStatus[] => {
    const orders = loadOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex > -1) {
        if (!orders[orderIndex].updates) {
            orders[orderIndex].updates = [];
        }
        // Add to the beginning of the array so new updates appear on top
        orders[orderIndex].updates!.unshift(update);
    }
    return orders;
};

const deleteOrder = (orderId: string): OrderStatus[] => {
    const orders = loadOrders();
    const updatedOrders = orders.filter(o => o.id !== orderId);
    saveOrders(updatedOrders);
    return updatedOrders;
};

const clearAllOrders = (): OrderStatus[] => {
    const emptyOrders: OrderStatus[] = [];
    return emptyOrders;
};


export const deliveryService = {
    loadOrders,
    saveOrders,
    getOrderStatus,
    addOrder,
    updateOrderStatus,
    addOrderUpdate,
    deleteOrder,
    clearAllOrders,
};