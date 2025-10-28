import React, { useState } from 'react';
import { useEffect } from 'react';
import { Search, Plus, Star, TrendingUp, Mail, Phone, Filter, MapPin, Building, Calendar, User, Users, Briefcase, Crown, Palette, ChevronLeft, X, MoreVertical, Trash2, Archive, Share2 } from 'lucide-react';
import { Client, TalentProfile } from '../types';
import TalentProfileComponent from './TalentProfile';
import { clientService } from '../services/clientService';

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedCategoryView, setSelectedCategoryView] = useState<string | null>(null);
  const [talentProfiles, setTalentProfiles] = useState<Record<string, TalentProfile>>({});
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedContactForAction, setSelectedContactForAction] = useState<Client | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    company: '',
    birthday: '',
    category: 'Client',
    status: 'Active',
    addresses: [{ type: 'Home', address: '', isPrimary: true }]
  });

  // Load clients on component mount
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const result = await clientService.getAllClients();
      
      if (result.success && result.clients) {
        setClients(result.clients);
      } else {
        setClients([]);
        setError(result.error || 'Failed to load contacts - please check your database connection');
      }
    } catch (err) {
      console.error('Error loading clients:', err);
      setClients([]);
      setError('Failed to load contacts - please check your database connection');
    } finally {
      setIsLoading(false);
    }
  };

  const categories = ['All', 'Agency', 'Agent', 'Agent Assistant', 'Business Manager', 'Casting', 'Choreographer', 'Client', 'Director', 'General Manager', 'Legal', 'Management Company', 'Manager', 'Production Company', 'Production Office', 'Publicist', 'Rehearsal Studio', 'Stylist', 'Photographer', 'Theater'];
  const statuses = ['All', 'Active', 'Inactive', 'Pending'];

  // Group contacts by main categories
  const groupedContacts = {
    Clients: clients.filter(client => ['Client'].includes(client.category)),
    Production: clients.filter(client => ['Production Company', 'Production Office', 'Casting', 'Director', 'Choreographer', 'Photographer'].includes(client.category)),
    Executives: clients.filter(client => ['Agency', 'Agent', 'Agent Assistant', 'Management Company', 'Manager', 'General Manager', 'Business Manager', 'Legal'].includes(client.category)),
    Creatives: clients.filter(client => ['Publicist', 'Stylist', 'Theater', 'Rehearsal Studio'].includes(client.category))
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || client.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || client.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-red-100 text-red-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const handleClientClick = (client: Client) => {
    setSelectedClient(client);
  };

  const handleBackToClients = () => {
    setSelectedClient(null);
  };

  const handleSaveProfile = (profile: TalentProfile) => {
    setTalentProfiles(prev => ({
      ...prev,
      [profile.clientId]: profile
    }));
  };

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategoryView(categoryName);
  };

  const handleBackToCategories = () => {
    setSelectedCategoryView(null);
  };

  const handleAddContact = () => {
    setShowAddContactModal(true);
  };

  const handleCloseAddContactModal = () => {
    setShowAddContactModal(false);
    setNewContact({
      name: '',
      email: '',
      phone: '',
      title: '',
      company: '',
      birthday: '',
      category: 'Client',
      status: 'Active',
      addresses: [{ type: 'Home', address: '', isPrimary: true }]
    });
  };

  const handleSaveContact = async () => {
    if (!newContact.name || !newContact.email) {
      alert('Please fill in required fields (Name and Email)');
      return;
    }

    setIsSaving(true);
    
    try {
      const result = await clientService.createClient({
        name: newContact.name,
        email: newContact.email,
        phone: newContact.phone,
        title: newContact.title,
        company: newContact.company,
        birthday: newContact.birthday,
        category: newContact.category,
        status: newContact.status,
        addresses: newContact.addresses.map(addr => ({
          type: addr.type,
          address: addr.address,
          isPrimary: addr.isPrimary,
        })),
      });

      if (result.success && result.client) {
        // Add the new client to our local state
        setClients(prev => [result.client!, ...prev]);
        handleCloseAddContactModal();
        alert('Contact added successfully!');
      } else {
        throw new Error(result.error || 'Failed to save contact');
      }
    } catch (err) {
      console.error('Error saving contact:', err);
      alert(`Failed to save contact: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddressChange = (index: number, field: string, value: string | boolean) => {
    const updatedAddresses = [...newContact.addresses];
    updatedAddresses[index] = { ...updatedAddresses[index], [field]: value };
    setNewContact(prev => ({ ...prev, addresses: updatedAddresses }));
  };

  const addNewAddress = () => {
    setNewContact(prev => ({
      ...prev,
      addresses: [...prev.addresses, { type: 'Office', address: '', isPrimary: false }]
    }));
  };

  const removeAddress = (index: number) => {
    if (newContact.addresses.length > 1) {
      const updatedAddresses = newContact.addresses.filter((_, i) => i !== index);
      setNewContact(prev => ({ ...prev, addresses: updatedAddresses }));
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Clients':
        return Users;
      case 'Production':
        return Briefcase;
      case 'Executives':
        return Crown;
      case 'Creatives':
        return Palette;
      default:
        return Users;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Clients':
        return 'bg-blue-50 border-blue-200';
      case 'Production':
        return 'bg-green-50 border-green-200';
      case 'Executives':
        return 'bg-purple-50 border-purple-200';
      case 'Creatives':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getIconColor = (category: string) => {
    switch (category) {
      case 'Clients':
        return 'text-royal-blue-600';
      case 'Production':
        return 'text-green-600';
      case 'Executives':
        return 'text-purple-600';
      case 'Creatives':
        return 'text-orange-600';
      default:
        return 'text-gray-600';
    }
  };

  const handleContactAction = (action: 'delete' | 'archive' | 'share', client: Client) => {
    setSelectedContactForAction(client);
    setOpenDropdownId(null);
    
    switch (action) {
      case 'delete':
        setShowDeleteModal(true);
        break;
      case 'archive':
        setShowArchiveModal(true);
        break;
      case 'share':
        setShowShareModal(true);
        break;
    }
  };

  const handleDeleteContact = async () => {
    if (!selectedContactForAction) return;

    try {
      const result = await clientService.deleteClient(selectedContactForAction.id);
      
      if (result.success) {
        // Remove from local state
        setClients(prev => prev.filter(c => c.id !== selectedContactForAction.id));
        setShowDeleteModal(false);
        setSelectedContactForAction(null);
        alert('Contact deleted successfully');
      } else {
        throw new Error(result.error || 'Failed to delete contact');
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
      alert(`Failed to delete contact: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleArchiveContact = async () => {
    if (!selectedContactForAction) return;

    try {
      const result = await clientService.updateClient(selectedContactForAction.id, {
        status: 'Inactive',
      });
      
      if (result.success) {
        // Update local state
        setClients(prev => prev.map(c => 
          c.id === selectedContactForAction.id 
            ? { ...c, status: 'Inactive' }
            : c
        ));
        setShowArchiveModal(false);
        setSelectedContactForAction(null);
        alert('Contact archived successfully');
      } else {
        throw new Error(result.error || 'Failed to archive contact');
      }
    } catch (err) {
      console.error('Error archiving contact:', err);
      alert(`Failed to archive contact: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleShareContact = (method: 'email' | 'copy' | 'export') => {
    const contact = selectedContactForAction;
    if (!contact) return;

    switch (method) {
      case 'email':
        const subject = encodeURIComponent(`Contact Information: ${contact.name}`);
        const body = encodeURIComponent(`
Name: ${contact.name}
Email: ${contact.email}
Phone: ${contact.phone}
Title: ${contact.title || 'N/A'}
Company: ${contact.company || 'N/A'}
Category: ${contact.category}

Addresses:
${contact.addresses.map(addr => `${addr.type}: ${addr.address}`).join('\n')}
        `);
        window.open(`mailto:?subject=${subject}&body=${body}`);
        break;
      case 'copy':
        const contactText = `${contact.name}\n${contact.email}\n${contact.phone}`;
        navigator.clipboard.writeText(contactText);
        alert('Contact information copied to clipboard');
        break;
      case 'export':
        // Create a simple vCard
        const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${contact.name}
EMAIL:${contact.email}
TEL:${contact.phone}
ORG:${contact.company || ''}
TITLE:${contact.title || ''}
END:VCARD`;
        const blob = new Blob([vcard], { type: 'text/vcard' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${contact.name.replace(/\s+/g, '_')}.vcf`;
        a.click();
        URL.revokeObjectURL(url);
        break;
    }
    
    setShowShareModal(false);
    setSelectedContactForAction(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-royal-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading contacts...</p>
        </div>
      </div>
    );
  }

  if (selectedClient) {
    return (
      <TalentProfileComponent
        client={selectedClient}
        profile={talentProfiles[selectedClient.id]}
        onBack={handleBackToClients}
        onSave={handleSaveProfile}
      />
    );
  }

  // If a category is selected, show the contacts for that category
  if (selectedCategoryView) {
    const categoryContacts = groupedContacts[selectedCategoryView as keyof typeof groupedContacts] || [];
    const filteredCategoryContacts = categoryContacts.filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           client.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || client.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || client.status === selectedStatus;
      
      return matchesSearch && matchesCategory && matchesStatus;
    });

    return (
      <div className="space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBackToCategories}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{selectedCategoryView}</h1>
            <p className="mt-1 text-slate-600">{filteredCategoryContacts.length} contacts</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mac-card p-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mac-input w-full pl-10 pr-4 py-2 text-sm"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mac-input px-3 py-2 text-sm"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="mac-input px-3 py-2 text-sm"
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Contacts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCategoryContacts.map((client) => (
            <div 
              key={client.id} 
              className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md transition-all duration-200 group relative"
            >
              {/* Actions Dropdown */}
              <div className="absolute top-4 right-4">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenDropdownId(openDropdownId === client.id ? null : client.id);
                    }}
                    className="p-1 hover:bg-gray-100 rounded transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-500" />
                  </button>
                  
                  {openDropdownId === client.id && (
                    <div className="absolute right-0 top-8 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                      <div className="py-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleContactAction('share', client);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                        >
                          <Share2 className="w-4 h-4 mr-3" />
                          Share
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleContactAction('archive', client);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                        >
                          <Archive className="w-4 h-4 mr-3" />
                          Archive
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleContactAction('delete', client);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                        >
                          <Trash2 className="w-4 h-4 mr-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div 
                onClick={() => handleClientClick(client)}
                className="cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4 pr-8">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-royal-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">
                        {client.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900">{client.name}</h3>
                      <p className="text-sm text-slate-600">{client.category}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(client.status)}`}>
                    {client.status}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center text-sm text-slate-600">
                    <Mail className="w-4 h-4 mr-2" />
                    {client.email}
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Phone className="w-4 h-4 mr-2" />
                    {client.phone}
                  </div>
                  {client.title && (
                    <div className="flex items-center text-sm text-slate-600">
                      <User className="w-4 h-4 mr-2" />
                      {client.title}
                    </div>
                  )}
                  {client.company && (
                    <div className="flex items-center text-sm text-slate-600">
                      <Building className="w-4 h-4 mr-2" />
                      {client.company}
                    </div>
                  )}
                  {client.birthday && (
                    <div className="flex items-center text-sm text-slate-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      {new Date(client.birthday).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    </div>
                  )}
                  {client.addresses.length > 0 && (
                    <div className="space-y-1">
                      {client.addresses.map((address, index) => (
                        <div key={index} className="flex items-start text-sm text-slate-600">
                          <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium">{address.type}:</span>
                            <span className="ml-1">{address.address}</span>
                            {address.isPrimary && (
                              <span className="ml-2 px-1 py-0.5 bg-sapphire-100 text-royal-blue-800 text-xs rounded">Primary</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
            <div className="mt-1">
              <p className="text-slate-600">Manage your industry contacts and relationships</p>
              {error && (
                <p className="text-sm text-amber-600 mt-1">⚠️ {error}</p>
              )}
            </div>
          </div>
          <button 
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium"
            onClick={handleAddContact}
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Main Category Headings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(groupedContacts).map(([categoryName, contacts]) => {
          const Icon = getCategoryIcon(categoryName);
          const categoryColor = getCategoryColor(categoryName);
          const iconColor = getIconColor(categoryName);
          
          return (
            <div 
              key={categoryName} 
              onClick={() => handleCategoryClick(categoryName)}
              className={`mac-card p-8 ${categoryColor} border-2 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1`}
            >
              <div className="text-center">
                <div className="flex items-center space-x-3">
                  <div className={`p-4 bg-white rounded-xl shadow-md mx-auto mb-4`}>
                    <Icon className={`w-8 h-8 ${iconColor}`} />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{categoryName}</h2>
                <p className="text-lg text-slate-600">{contacts.length} contacts</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Contact Modal */}
      {showAddContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Add New Contact</h2>
                <button
                  onClick={handleCloseAddContactModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveContact(); }} className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={newContact.name}
                        onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Enter full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={newContact.email}
                        onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Enter email address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="tel"
                        value={newContact.phone}
                        onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                      <input
                        type="text"
                        value={newContact.title}
                        onChange={(e) => setNewContact(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Job title or role"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                      <input
                        type="text"
                        value={newContact.company}
                        onChange={(e) => setNewContact(prev => ({ ...prev, company: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Company or organization"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Birthday</label>
                      <input
                        type="date"
                        value={newContact.birthday}
                        onChange={(e) => setNewContact(prev => ({ ...prev, birthday: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Category and Status */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Classification</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <select
                        value={newContact.category}
                        onChange={(e) => setNewContact(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        {categories.slice(1).map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                      <select
                        value={newContact.status}
                        onChange={(e) => setNewContact(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Addresses */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Addresses</h3>
                    <button
                      type="button"
                      onClick={addNewAddress}
                      className="inline-flex items-center px-3 py-1 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Address
                    </button>
                  </div>
                  <div className="space-y-4">
                    {newContact.addresses.map((address, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">Address {index + 1}</h4>
                          {newContact.addresses.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAddress(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                              value={address.type}
                              onChange={(e) => handleAddressChange(index, 'type', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                            >
                              <option value="Home">Home</option>
                              <option value="Office">Office</option>
                              <option value="Mailing">Mailing</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                            <input
                              type="text"
                              value={address.address}
                              onChange={(e) => handleAddressChange(index, 'address', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                              placeholder="Enter full address"
                            />
                          </div>
                        </div>
                        <div className="mt-3">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={address.isPrimary}
                              onChange={(e) => handleAddressChange(index, 'isPrimary', e.target.checked)}
                              className="rounded border-gray-300 text-royal-blue-600 focus:ring-royal-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Primary address</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCloseAddContactModal}
                    className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      'Add Contact'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedContactForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-red-100 rounded-full mr-3">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Contact</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete <strong>{selectedContactForAction.name}</strong>? 
                This action cannot be undone and will remove all associated data.
              </p>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteContact}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Delete Contact
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Archive Confirmation Modal */}
      {showArchiveModal && selectedContactForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-yellow-100 rounded-full mr-3">
                  <Archive className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Archive Contact</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                Are you sure you want to archive <strong>{selectedContactForAction.name}</strong>? 
                This will move the contact to your archived contacts list.
              </p>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowArchiveModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleArchiveContact}
                  className="px-4 py-2 text-sm bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
                >
                  Archive Contact
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && selectedContactForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-sapphire-100 rounded-full mr-3">
                    <Share2 className="w-5 h-5 text-royal-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Share Contact</h3>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <p className="text-gray-600 mb-6">
                Share contact information for <strong>{selectedContactForAction.name}</strong>
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => handleShareContact('email')}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <Mail className="w-5 h-5 mr-3 text-royal-blue-600" />
                  <span className="font-medium">Share via Email</span>
                </button>
                
                <button
                  onClick={() => handleShareContact('copy')}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <User className="w-5 h-5 mr-3 text-green-600" />
                  <span className="font-medium">Copy to Clipboard</span>
                </button>
                
                <button
                  onClick={() => handleShareContact('export')}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <Calendar className="w-5 h-5 mr-3 text-purple-600" />
                  <span className="font-medium">Export as vCard</span>
                </button>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-full px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {openDropdownId && (
        <div 
          className="fixed inset-0 z-5"
          onClick={() => setOpenDropdownId(null)}
        />
      )}
    </div>
  );
}