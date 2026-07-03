import React from 'react';
import { Link } from 'react-router-dom';

const QuickActionCard = ({ title, icon: Icon, to, colorClass }) => {
  return (
    <Link 
      to={to}
      className={`flex items-center justify-between p-4 bg-white rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
          <Icon className={colorClass.replace('bg-', 'text-')} size={20} />
        </div>
        <span className="font-semibold text-secondary">{title}</span>
      </div>
      <div className="text-gray-300 group-hover:text-primary transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
    </Link>
  );
};

export default QuickActionCard;
