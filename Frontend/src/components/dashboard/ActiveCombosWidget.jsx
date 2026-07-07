import React from 'react';
import { UtensilsCrossed, Tag, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const ActiveCombosWidget = ({ combos }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <UtensilsCrossed size={20} className="text-primary" />
          Active Combos
        </h3>
        <Link to="/admin/combos" className="text-sm font-semibold text-primary hover:underline">
          View All
        </Link>
      </div>

      <div className="flex-1 overflow-hidden">
        {combos && combos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {combos.slice(0, 4).map(combo => (
              <div key={combo.id} className="bg-surface rounded-xl p-4 flex flex-col justify-between border border-transparent hover:border-primary transition-colors cursor-pointer group">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-secondary">{combo.name}</h4>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                    <Tag size={12} /> {Math.round(100 - (combo.price / combo.originalPrice) * 100)}% OFF
                  </span>
                </div>
                <div className="text-xs text-textLight mb-4 line-clamp-2">
                  {combo.products && combo.products.map(p => p.name).join(', ')}
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex flex-col">
                    <span className="text-xs text-textLight line-through">₹{combo.originalPrice}</span>
                    <span className="text-lg font-bold text-primary">₹{combo.price}</span>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-white rounded text-secondary border border-border">
                    {combo.availableQuantity} Left
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="p-4 bg-orange-100 rounded-full mb-3">
              <Info size={32} className="text-primary" />
            </div>
            <h4 className="text-md font-bold text-secondary">No Active Combos Today</h4>
            <p className="text-sm text-textLight mt-1 mb-4">Create exciting combos to boost your sales.</p>
            <Link to="/admin/combos/new" className="text-sm font-semibold text-white bg-primary px-4 py-2 rounded-lg hover:bg-orangeDark transition-colors">
              Create Combo
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveCombosWidget;
