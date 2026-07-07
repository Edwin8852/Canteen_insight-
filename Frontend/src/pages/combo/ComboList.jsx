import React, { useState, useEffect, useMemo } from 'react';
import { comboService } from '../../services/comboService';
import toast from 'react-hot-toast';
import { Package, CheckCircle2, XCircle, TrendingUp, IndianRupee, Activity, Star } from 'lucide-react';
import ComboHeader from './ComboHeader';
import ComboGrid from './ComboGrid';
import ComboModal from './ComboModal';

const ComboList = () => {
  const [combos, setCombos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);

  useEffect(() => {
    fetchCombos();
  }, []);

  const fetchCombos = async () => {
    setIsLoading(true);
    try {
      const data = await comboService.getAllCombos();
      setCombos(data || []);
    } catch (error) {
      toast.error('Failed to fetch combos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const isConfirmed = window.confirm("Are you sure you want to delete this combo? You won't be able to revert this!");

    if (isConfirmed) {
      try {
        await comboService.deleteCombo(id);
        toast.success('Combo deleted successfully');
        fetchCombos();
      } catch (error) {
        toast.error('Failed to delete combo');
      }
    }
  };

  const handleAdd = () => {
    setEditingCombo(null);
    setIsModalOpen(true);
  };

  const handleEdit = (combo) => {
    setEditingCombo(combo);
    setIsModalOpen(true);
  };

  const handleView = (combo) => {
    // Implement view details logic (e.g. open a modal with full details)
    handleEdit(combo); // Reusing edit for now
  };

  const filteredCombos = useMemo(() => {
    return combos.filter(c => c.comboName.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [combos, searchTerm]);

  // Derived Stats
  const activeCount = combos.filter(c => c.status === 'Active').length;
  const inactiveCount = combos.filter(c => c.status === 'Inactive').length;
  const avgPrice = combos.length > 0 ? (combos.reduce((acc, c) => acc + parseFloat(c.price), 0) / combos.length).toFixed(0) : 0;
  
  const stats = [
    { label: 'Total Combos', value: combos.length, icon: Package, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
    { label: 'Active', value: activeCount, icon: CheckCircle2, color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-100' },
    { label: 'Inactive', value: inactiveCount, icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-100' },
    { label: 'Avg Price', value: `₹${avgPrice}`, icon: IndianRupee, color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-100' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ComboHeader 
        stats={stats} 
        onAdd={handleAdd} 
        onRefresh={fetchCombos} 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <ComboGrid 
        combos={filteredCombos}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
      />

      <ComboModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        combo={editingCombo}
        onSave={fetchCombos}
      />
    </div>
  );
};

export default ComboList;
