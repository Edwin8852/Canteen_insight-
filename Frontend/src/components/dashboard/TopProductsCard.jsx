import React from 'react';
import { TrendingUp } from 'lucide-react';

const TopProductsCard = ({ products }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <TrendingUp size={20} className="text-primary" />
          Top Products
        </h3>
      </div>
      
      {products && products.length > 0 ? (
        <div className="space-y-4">
          {products.map((product, index) => (
            <div key={product.id || index} className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-lg bg-surface overflow-hidden flex-shrink-0">
                <img 
                  src={product.image ? `http://localhost:5000/${product.image.replace(/\\/g, '/')}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=random`} 
                  alt={product.name}
                  onError={(e) => { e.target.src = '/images/default-food.png'; }}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-secondary truncate">{product.name}</h4>
                <p className="text-xs text-textLight">₹{product.price}</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-primary">#{index + 1}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-48 text-textLight text-sm">
          No top products found
        </div>
      )}
    </div>
  );
};

export default TopProductsCard;
