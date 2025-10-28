import { useState, useEffect } from 'react';
import { Client } from '../types';
import { clientService } from '../services/clientService';

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const loadClients = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const result = await clientService.getAllClients();
      
      if (result.success && result.clients) {
        setClients(result.clients);
      } else {
        setClients([]);
        setError(result.error || 'Failed to load clients');
      }
    } catch (err) {
      console.error('Error loading clients:', err);
      setClients([]);
      setError('Failed to load clients - please check your database connection');
    } finally {
      setIsLoading(false);
    }
  };

  const addClient = async (clientData: {
    name: string;
    email: string;
    phone?: string;
    title?: string;
    company?: string;
    birthday?: string;
    category: string;
    status: string;
    addresses: Array<{
      type: string;
      address: string;
      isPrimary: boolean;
    }>;
  }) => {
    const result = await clientService.createClient(clientData);
    
    if (result.success && result.client) {
      setClients(prev => [result.client!, ...prev]);
    }
    
    return result;
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    const result = await clientService.updateClient(id, updates as any);
    
    if (result.success) {
      setClients(prev => prev.map(c => 
        c.id === id ? { ...c, ...updates } : c
      ));
    }
    
    return result;
  };

  const deleteClient = async (id: string) => {
    const result = await clientService.deleteClient(id);
    
    if (result.success) {
      setClients(prev => prev.filter(c => c.id !== id));
    }
    
    return result;
  };

  useEffect(() => {
    loadClients();
  }, []);

  return {
    clients,
    isLoading,
    error,
    loadClients,
    addClient,
    updateClient,
    deleteClient,
  };
}