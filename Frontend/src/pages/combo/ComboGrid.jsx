import React from 'react';
import { motion } from 'framer-motion';
import ComboCard from './ComboCard';
import { PackageOpen } from 'lucide-react';

const ComboGrid = ({ combos, onEdit, onDelete, onView, isLoading }) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white rounded-3xl h-80 animate-pulse p-4 flex flex-col shadow-sm border border-border">
            <div className="w-full h-40 bg-gray-200 rounded-2xl mb-4"></div>
            <div className="h-6 bg-gray-200 rounded-lg w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded-lg w-1/2 mb-4"></div>
            <div className="mt-auto h-10 bg-gray-200 rounded-xl w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  if (combos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-3xl border border-border/50 shadow-sm">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-6">
          <PackageOpen size={48} strokeWidth={1.5} />
        </div>
        <h3 className="text-2xl font-bold text-secondary mb-2">No Combos Found</h3>
        <p className="text-textLight max-w-md mx-auto mb-8">
          It looks like you haven't created any combos yet or none match your search criteria. Let's create an amazing deal!
        </p>
      </div>
    );
  }

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
    >
      {combos.map((combo) => (
        <ComboCard 
          key={combo.id} 
          combo={combo} 
          onEdit={onEdit} 
          onDelete={onDelete}
          onView={onView}
        />
      ))}
    </motion.div>
  );
};

export default ComboGrid;
