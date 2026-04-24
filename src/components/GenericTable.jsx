import React, { useState, useEffect } from 'react';
import '../styles/GenericTable.css';

const GenericTable = ({ 
  data = [], 
  columns = [], 
  loading = false, 
  error = null,
  onRowClick = null,
  rowKey = 'id'
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filteredData, setFilteredData] = useState(data);

  useEffect(() => {
    setFilteredData(data);
  }, [data]);

  const handleSort = (columnKey) => {
    let direction = 'asc';
    if (sortConfig.key === columnKey && sortConfig.direction === 'asc') {
      direction = 'desc';
    }

    const sorted = [...filteredData].sort((a, b) => {
      const aValue = a[columnKey];
      const bValue = b[columnKey];

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === 'string') {
        return direction === 'asc' 
          ? aValue.localeCompare(bValue) 
          : bValue.localeCompare(aValue);
      }

      return direction === 'asc' 
        ? aValue - bValue 
        : bValue - aValue;
    });

    setFilteredData(sorted);
    setSortConfig({ key: columnKey, direction });
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return '-';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    if (value instanceof Date) {
      return value.toLocaleString();
    }

    if (typeof value === 'string' && value.startsWith('{')) {
      try {
        return JSON.stringify(JSON.parse(value), null, 2);
      } catch (e) {
        return value;
      }
    }

    return String(value);
  };

  if (error) {
    return <div className="table-error">Error: {error}</div>;
  }

  if (loading) {
    return <div className="table-loading">Loading...</div>;
  }

  if (filteredData.length === 0) {
    return <div className="table-empty">No data available</div>;
  }

  return (
    <div className="table-container">
      <table className="generic-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th 
                key={column.key}
                onClick={() => handleSort(column.key)}
                className={`sortable ${sortConfig.key === column.key ? `sort-${sortConfig.direction}` : ''}`}
              >
                <div className="header-content">
                  <span>{column.label}</span>
                  {sortConfig.key === column.key && (
                    <span className="sort-indicator">
                      {sortConfig.direction === 'asc' ? '▲' : '▼'}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredData.map((row, rowIndex) => (
            <tr 
              key={row[rowKey] || rowIndex}
              onClick={() => onRowClick && onRowClick(row)}
              className={onRowClick ? 'clickable' : ''}
            >
              {columns.map((column) => (
                <td key={column.key} className={`col-${column.key}`}>
                  {column.render 
                    ? column.render(row[column.key], row) 
                    : formatValue(row[column.key])
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GenericTable;
