import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  FileText,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  Send,
  Receipt
} from 'lucide-react';

export default function Accounting() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'invoices' | 'reports'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [dateRange, setDateRange] = useState<string>('30d');

  const transactionTypes = ['All', 'Payment', 'Commission', 'Residual', 'Invoice', 'Reimbursement', 'Fee', 'Expense'];
  const statuses = ['All', 'Pending', 'Paid', 'Overdue', 'Cancelled'];
  const dateRanges = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  // Empty arrays - will be replaced with real data from database
  const filteredTransactions: any[] = [];
  const filteredInvoices: any[] = [];

  // Calculate summary metrics
  const totalRevenue = 0;
  const pendingPayments = 0;
  const overdueAmount = 0;
  const monthlyCommissions = 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      case 'sent':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'payment':
        return <DollarSign className="w-4 h-4" />;
      case 'commission':
        return <TrendingUp className="w-4 h-4" />;
      case 'residual':
        return <Receipt className="w-4 h-4" />;
      case 'invoice':
        return <FileText className="w-4 h-4" />;
      case 'reimbursement':
        return <CreditCard className="w-4 h-4" />;
      case 'fee':
        return <AlertCircle className="w-4 h-4" />;
      case 'expense':
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'transactions', label: 'Transactions', icon: DollarSign },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'reports', label: 'Reports', icon: Download }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accounting</h1>
          <p className="mt-1 text-gray-600">Manage payments, commissions, invoices, and financial reporting</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
            <Plus className="w-4 h-4 mr-2" />
            New Transaction
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium">
            <FileText className="w-4 h-4 mr-2" />
            Create Invoice
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-royal-blue-500 text-royal-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 inline mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total Revenue</p>
                  <p className="text-xl font-semibold text-gray-900">{formatCurrency(totalRevenue)}</p>
                  <div className="flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 text-green-600 mr-1" />
                    <span className="text-xs text-green-600">+12% vs last month</span>
                  </div>
                </div>
                <div className="p-2 bg-green-100 rounded">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Pending Payments</p>
                  <p className="text-xl font-semibold text-gray-900">{formatCurrency(pendingPayments)}</p>
                  <div className="flex items-center mt-1">
                    <Clock className="w-3 h-3 text-yellow-600 mr-1" />
                    <span className="text-xs text-yellow-600">5 transactions</span>
                  </div>
                </div>
                <div className="p-2 bg-yellow-100 rounded">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Overdue Amount</p>
                  <p className="text-xl font-semibold text-gray-900">{formatCurrency(overdueAmount)}</p>
                  <div className="flex items-center mt-1">
                    <AlertCircle className="w-3 h-3 text-red-600 mr-1" />
                    <span className="text-xs text-red-600">Requires attention</span>
                  </div>
                </div>
                <div className="p-2 bg-red-100 rounded">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Monthly Commissions</p>
                  <p className="text-xl font-semibold text-gray-900">{formatCurrency(monthlyCommissions)}</p>
                  <div className="flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 text-royal-blue-600 mr-1" />
                    <span className="text-xs text-royal-blue-600">+8% vs last month</span>
                  </div>
                </div>
                <div className="p-2 bg-sapphire-100 rounded">
                  <TrendingUp className="w-5 h-5 text-royal-blue-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">Recent Transactions</h3>
                <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm">View All</button>
              </div>
              <div className="space-y-3">
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <DollarSign className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500">No recent transactions</p>
                  <p className="text-xs text-gray-400 mt-1">Transactions will appear here once you start adding them</p>
                </div>
              </div>
            </div>

            {/* Outstanding Invoices */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">Outstanding Invoices</h3>
                <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm">View All</button>
              </div>
              <div className="space-y-3">
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500">No outstanding invoices</p>
                  <p className="text-xs text-gray-400 mt-1">Outstanding invoices will appear here</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {transactionTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {dateRanges.map(range => (
                    <option key={range.value} value={range.value}>{range.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Description</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Client</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 bg-gray-100 rounded">
                            {getTypeIcon(transaction.type)}
                          </div>
                          <span className="text-sm font-medium text-gray-900 capitalize">{transaction.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm text-gray-900">{transaction.description}</p>
                          {transaction.projectTitle && (
                            <p className="text-xs text-gray-500">{transaction.projectTitle}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{transaction.clientName}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(transaction.amount)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getStatusColor(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-gray-900">{new Date(transaction.date).toLocaleDateString()}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <button className="text-gray-400 hover:text-gray-600">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-gray-400 hover:text-gray-600">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Invoices Tab */}
      {activeTab === 'invoices' && (
        <div className="space-y-6">
          {/* Invoice Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              </div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
              >
                <option value="All">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <button className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
              <Plus className="w-4 h-4 mr-2" />
              New Invoice
            </button>
          </div>

          {/* Invoices Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInvoices.map((invoice) => (
              <div key={invoice.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">#{invoice.invoiceNumber}</h3>
                    <p className="text-sm text-gray-600">{invoice.clientName}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Issue Date:</span>
                    <span className="text-gray-900">{new Date(invoice.issueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Due Date:</span>
                    <span className="text-gray-900">{new Date(invoice.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-gray-900">Total:</span>
                    <span className="text-gray-900">{formatCurrency(invoice.total)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                  {invoice.status === 'draft' && (
                    <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm font-medium">
                      <Send className="w-3 h-3 inline mr-1" />
                      Send
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Financial Reports */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-sapphire-100 rounded mr-3">
                  <TrendingUp className="w-5 h-5 text-royal-blue-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Revenue Report</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Comprehensive revenue analysis by client, project, and time period.</p>
              <button className="w-full px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-green-100 rounded mr-3">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Commission Report</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Track commission earnings and payment status across all clients.</p>
              <button className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-purple-100 rounded mr-3">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Tax Report</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Year-end tax documentation and 1099 preparation.</p>
              <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-red-100 rounded mr-3">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Overdue Report</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Track overdue payments and outstanding invoices.</p>
              <button className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-yellow-100 rounded mr-3">
                  <Users className="w-5 h-5 text-yellow-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Client Performance</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Analyze client profitability and payment patterns.</p>
              <button className="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-indigo-100 rounded mr-3">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Monthly Summary</h3>
              </div>
              <p className="text-sm text-gray-600 mb-4">Monthly financial summary and trend analysis.</p>
              <button className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium">
                Generate Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}