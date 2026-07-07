import React from 'react';

const DataTable = ({ title, columns, data, emptyMessage = "No data available" }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      {title && (
        <div className="px-6 py-4 border-b border-border bg-surface bg-opacity-20">
          <h3 className="text-lg font-bold text-secondary">{title}</h3>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-textLight text-sm uppercase tracking-wider">
              {columns.map((col, index) => (
                <th key={index} className="px-6 py-3 font-medium">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-8 text-center text-textLight">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50/80 transition-all duration-200 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:relative hover:z-10 group">
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="px-6 py-4 text-sm text-secondary whitespace-nowrap">
                      {col.render ? col.render(row) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
