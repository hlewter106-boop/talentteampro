import { supabase, DatabaseClient, DatabaseClientAddress, ClientWithAddresses } from '../lib/supabase';
import { Client } from '../types';

export class ClientService {
  // Create a new client with addresses
  async createClient(clientData: {
    name: string;
    email: string;
    phone?: string;
    title?: string;
    company?: string;
    birthday?: string;
    category: string;
    status: string;
  }): Promise<{ success: boolean; client?: Client; error?: string }> {
    try {
      const { data: clientResult, error: clientError } = await supabase
        .from('clients')
        .insert({
          'First Name': clientData.name,
          'E-mail': clientData.email,
          'Phone': clientData.phone,
          'Birthday': clientData.birthday,
          'Category': clientData.category,
          'Notes': `Title: ${clientData.title || ''}, Company: ${clientData.company || ''}, Status: ${clientData.status}`,
        })
        .select()
        .single();

      if (clientError) {
        throw new Error(clientError.message);
      }

      // Format the created client
      const fullClient: Client = {
        id: clientResult['First Name'], // Using First Name as ID based on schema
        name: clientResult['First Name'],
        email: clientResult['E-mail'] || '',
        phone: clientResult['Phone'] || '',
        title: clientData.title || '',
        company: clientData.company || '',
        birthday: clientResult['Birthday'] || '',
        category: clientResult['Category'] || 'General',
        status: clientData.status,
        joinDate: new Date().toISOString(),
        totalBookings: 0,
        totalEarnings: 0,
        rating: 0,
        addresses: [],
      };
      
      return {
        success: true,
        client: fullClient,
      };
    } catch (error) {
      console.error('Error creating client:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create client',
      };
    }
  }

  // Get all clients with their addresses
  async getAllClients(): Promise<{ success: boolean; clients?: Client[]; error?: string }> {
    try {
      // First get all clients
      const { data: clients, error: clientsError } = await supabase
        .from('clients')
        .select('*');

      if (clientsError) {
        throw new Error(clientsError.message);
      }

      // For now, format clients without addresses since the relationship doesn't exist yet
      const formattedClients: Client[] = clients.map(client => ({
        id: client['First Name'], // Using First Name as ID based on schema
        name: client['First Name'] || 'Unknown',
        email: client['E-mail'] || '',
        phone: client['Phone'] || '',
        title: this.extractFromNotes(client['Notes'], 'Title') || '',
        company: this.extractFromNotes(client['Notes'], 'Company') || '',
        birthday: client['Birthday'] || '',
        category: client['Category'] || 'General',
        status: this.extractFromNotes(client['Notes'], 'Status') || 'Active',
        joinDate: new Date().toISOString(), // Default since no created_at column
        totalBookings: 0,
        totalEarnings: 0,
        rating: 0,
        addresses: [], // Empty for now until relationship is established
      }));

      return {
        success: true,
        clients: formattedClients,
      };
    } catch (error) {
      console.error('Error fetching clients:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch clients',
      };
    }
  }

  // Get a single client by ID
  async getClientById(id: string): Promise<Client | null> {
    try {
      const { data: client, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      // Format client data to match expected structure
      return {
        id: client['First Name'],
        name: client['First Name'] || 'Unknown',
        email: client['E-mail'] || '',
        phone: client['Phone'] || '',
        title: this.extractFromNotes(client['Notes'], 'Title') || '',
        company: this.extractFromNotes(client['Notes'], 'Company') || '',
        birthday: client['Birthday'] || '',
        category: client['Category'] || 'General',
        status: this.extractFromNotes(client['Notes'], 'Status') || 'Active',
        joinDate: new Date().toISOString(),
        totalBookings: 0,
        totalEarnings: 0,
        rating: 0,
        addresses: [], // Empty for now
      };
    } catch (error) {
      console.error('Error fetching client:', error);
      return null;
    }
  }

  // Update a client
  async updateClient(id: string, updates: any): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('clients')
        .update(updates)
        .eq('First Name', id);

      if (error) {
        throw new Error(error.message);
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating client:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update client',
      };
    }
  }

  // Delete a client
  async deleteClient(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('First Name', id);

      if (error) {
        throw new Error(error.message);
      }

      return { success: true };
    } catch (error) {
      console.error('Error deleting client:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete client',
      };
    }
  }

  // Helper method to extract data from Notes field
  private extractFromNotes(notes: string | null, field: string): string {
    if (!notes) return '';
    
    const regex = new RegExp(`${field}:\\s*([^,]+)`, 'i');
    const match = notes.match(regex);
    return match ? match[1].trim() : '';
  }
}

export const clientService = new ClientService();