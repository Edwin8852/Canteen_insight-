import React from 'react';
import { Edit2, Trash2, Tag, Clock, Eye, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';

const ComboCard = ({ combo, onEdit, onDelete, onView }) => {
  const isActive = combo.status === 'Active';
  const imageUrl = combo.image ? `http://localhost:5000${combo.image}` : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-border/60 hover:border-primary/30 transition-all duration-300 group flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img 
          src={imageUrl} 
          alt={combo.comboName}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
        />
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm backdrop-blur-md ${isActive ? 'bg-emerald-500/90 text-white' : 'bg-gray-500/90 text-white'}`}>
            {combo.status}
          </span>
        </div>
        {combo.discount > 0 && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-500/90 text-white shadow-sm backdrop-blur-md flex items-center gap-1">
              <Tag size={12} />
              {combo.discount}% OFF
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
          <button onClick={() => onView(combo)} className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-lg text-white transition-colors" title="View Details">
            <Eye size={18} />
          </button>
          <button onClick={() => onEdit(combo)} className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-lg text-white transition-colors" title="Edit">
            <Edit2 size={18} />
          </button>
          <button onClick={() => onDelete(combo.id)} className="p-2 bg-white/20 hover:bg-red-500/80 backdrop-blur-md rounded-lg text-white transition-colors" title="Delete">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-secondary group-hover:text-primary transition-colors line-clamp-1">{combo.comboName}</h3>
            <p className="text-sm text-textLight flex items-center gap-1 mt-1">
              {combo.category?.categoryName || 'Uncategorized'}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xl font-black text-secondary">₹{combo.price}</div>
            {combo.originalPrice > combo.price && (
              <div className="text-sm text-gray-400 line-through">₹{combo.originalPrice}</div>
            )}
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
          {combo.description || 'No description provided.'}
        </p>

        <div className="flex items-center justify-between text-xs font-medium text-gray-500 border-t border-gray-100 pt-4 mt-auto">
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
            <Clock size={14} className="text-primary" />
            {combo.preparationTime ? `${combo.preparationTime} mins` : 'N/A'}
          </div>
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
            {combo.products?.length || 0} Items
          </div>
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
             <span className={`w-1.5 h-1.5 rounded-full ${combo.availableQuantity > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            Qty: {combo.availableQuantity || 0}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ComboCard;
