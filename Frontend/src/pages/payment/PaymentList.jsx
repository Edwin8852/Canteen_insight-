import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Search, Calendar, Filter, FileText, Download, 
  RotateCw, Eye, Printer, IndianRupee, HandCoins,
  AlertCircle, ArrowRightLeft, CreditCard, Clock
} from 'lucide-react';
import { paymentService } from '../../services/payment.service';
import PaymentCard from '../../components/payments/PaymentCard';
import PaymentStatusBadge from '../../components/payments/PaymentStatusBadge';
import PaymentMethodBadge from '../../components/payments/PaymentMethodBadge';
import PaymentDetailsModal from '../../components/payments/PaymentDetailsModal';
import ReceiptModal from '../../components/payments/ReceiptModal';
import toast from 'react-hot-toast';

const PaymentList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);

  // Poll every 20 seconds
  const { data: payments = [], isLoading, refetch, isFetching } = useQuery({
    queryKey: ['payments'],
    queryFn: paymentService.getAll,
    refetchInterval: 20000,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['paymentStats', payments],
    queryFn: () => paymentService.getStats(payments),
    enabled: !!payments.length
  });

  // Filtering Logic
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchesSearch = 
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.transactionId?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter ? p.status === statusFilter : true;
      const matchesMethod = methodFilter ? p.paymentMethod === methodFilter : true;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, searchTerm, statusFilter, methodFilter]);

  const handlePrintReceipt = (payment, order) => {
    setSelectedPayment(null);
    setReceiptPayment(payment);
    setReceiptOrder(order);
  };

  const handleExport = (type) => {
    toast.success(`Exporting as ${type}...`);
    // Placeholder for actual export functionality
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-border">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight">Payment Management</h1>
          <p className="text-textLight mt-1 font-medium">Monitor all customer payments and transaction history.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleExport('PDF')}
            className="px-4 py-2 bg-surface text-secondary hover:bg-gray-100 font-semibold rounded-xl border border-border transition-colors flex items-center gap-2"
          >
            <FileText size={18} />
            PDF
          </button>
          <button 
            onClick={() => handleExport('Excel')}
            className="px-4 py-2 bg-surface text-secondary hover:bg-gray-100 font-semibold rounded-xl border border-border transition-colors flex items-center gap-2"
          >
            <Download size={18} />
            Excel
          </button>
          <button 
            onClick={() => refetch()}
            className={`p-2.5 bg-primary text-white hover:bg-orangeDark rounded-xl transition-all shadow-sm ${isFetching ? 'animate-spin' : ''}`}
            title="Refresh"
          >
            <RotateCw size={20} />
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <PaymentCard 
          title="Today's Revenue" 
          amount={`₹${stats?.todaysRevenue?.toFixed(2) || '0.00'}`} 
          description="Total collected today"
          icon={IndianRupee}
          colorClass={{ bg: 'bg-green-100', text: 'text-green-600' }}
          isLoading={isLoading || statsLoading}
        />
        <PaymentCard 
          title="Today's Payments" 
          amount={stats?.todaysPayments || 0} 
          description="Successful transactions"
          icon={HandCoins}
          colorClass={{ bg: 'bg-blue-100', text: 'text-blue-600' }}
          isLoading={isLoading || statsLoading}
        />
        <PaymentCard 
          title="Pending Payments" 
          amount={stats?.pendingPayments || 0} 
          description="Awaiting processing"
          icon={Clock}
          colorClass={{ bg: 'bg-orange-100', text: 'text-orange-600' }}
          isLoading={isLoading || statsLoading}
        />
        <PaymentCard 
          title="Total Revenue" 
          amount={`₹${stats?.totalRevenue?.toFixed(2) || '0.00'}`} 
          description="Lifetime revenue"
          icon={CreditCard}
          colorClass={{ bg: 'bg-purple-100', text: 'text-purple-600' }}
          isLoading={isLoading || statsLoading}
        />
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-border flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[250px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textLight" size={20} />
          <input 
            type="text" 
            placeholder="Search by Payment ID or Transaction ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-secondary"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none font-medium text-secondary cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select 
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none font-medium text-secondary cursor-pointer"
          >
            <option value="">All Methods</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
            <option value="Wallet">Wallet</option>
          </select>

          {(searchTerm || statusFilter || methodFilter) && (
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setMethodFilter('');
              }}
              className="px-4 py-2.5 text-textLight hover:text-red-500 font-medium transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Table Area */}
      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden relative min-h-[400px]">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col p-6 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
            <div className="w-48 h-48 mb-6 relative">
              <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-20"></div>
              <div className="w-full h-full bg-orange-50 rounded-full flex items-center justify-center text-primary">
                <AlertCircle size={64} className="opacity-50" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-secondary mb-2">No Payments Found</h3>
            <p className="text-textLight max-w-sm mx-auto">
              We couldn't find any payments matching your current filters. Try adjusting your search or clearing the filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full whitespace-nowrap">
              <thead>
                <tr className="bg-surface/50 border-b border-border">
                  <th className="text-left py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Payment ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Date</th>
                  <th className="text-left py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Method</th>
                  <th className="text-right py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Amount</th>
                  <th className="text-center py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Status</th>
                  <th className="text-right py-4 px-6 font-semibold text-textLight text-sm uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayments.map((payment) => (
                  <tr 
                    key={payment.id} 
                    className="hover:bg-orange-50/50 transition-colors group cursor-pointer"
                    onClick={() => setSelectedPayment(payment)}
                  >
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-mono font-medium text-secondary">
                          {payment.id.split('-')[0].toUpperCase()}
                        </span>
                        {payment.transactionId && (
                          <span className="text-xs text-textLight">TXN: {payment.transactionId}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-secondary font-medium">
                          {new Date(payment.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-textLight">
                          {new Date(payment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <PaymentMethodBadge method={payment.paymentMethod} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="font-bold text-secondary">₹{Number(payment.amount).toFixed(2)}</span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPayment(payment);
                        }}
                        className="p-2 text-textLight hover:text-primary hover:bg-orange-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedPayment && (
        <PaymentDetailsModal 
          payment={selectedPayment} 
          onClose={() => setSelectedPayment(null)} 
          onPrintReceipt={handlePrintReceipt}
        />
      )}

      {receiptPayment && receiptOrder && (
        <ReceiptModal 
          payment={receiptPayment}
          order={receiptOrder}
          onClose={() => {
            setReceiptPayment(null);
            setReceiptOrder(null);
          }}
        />
      )}
    </div>
  );
};

export default PaymentList;
