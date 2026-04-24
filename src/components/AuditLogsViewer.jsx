import React, { useState, useEffect } from 'react';
import GenericTable from './GenericTable';
import { auditLogService } from '../services/auditLogService';
import '../styles/AuditLogsViewer.css';

const AuditLogsViewer = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    pageNumber: 1,
    pageSize: 10,
    userId: '',
    action: '',
    entityType: ''
  });
  const [paginationInfo, setPaginationInfo] = useState({});
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    fetchAuditLogs();
  }, [filters]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await auditLogService.getAuditLogs(filters);
      setAuditLogs(result.data || []);
      setPaginationInfo({
        totalCount: result.totalCount,
        pageNumber: result.pageNumber,
        pageSize: result.pageSize,
        totalPages: result.totalPages
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch audit logs');
      setAuditLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
      pageNumber: 1 // Reset to first page when filter changes
    });
  };

  const handlePageChange = (newPageNumber) => {
    setFilters({
      ...filters,
      pageNumber: newPageNumber
    });
  };

  const handleRowClick = (log) => {
    setSelectedLog(log);
  };

  const closeDetails = () => {
    setSelectedLog(null);
  };

  // Helper function to parse changes JSON and extract first change
  const parseChanges = (changesJson, action = '') => {
    try {
      if (!changesJson) return { field: '-', previousValue: '-', currentValue: '-' };
      
      let changes = typeof changesJson === 'string' ? JSON.parse(changesJson) : changesJson;
      
      // Handle object format with 'changes' property: { changes: [{ field, oldValue, newValue }, ...] }
      if (changes && typeof changes === 'object' && changes.changes && Array.isArray(changes.changes)) {
        changes = changes.changes;
      }
      
      // Handle array format: [{ field, oldValue, newValue }, ...]
      if (Array.isArray(changes) && changes.length > 0) {
        const firstChange = changes[0];
        
        // For CREATE action, show newValue as currentValue
        if (action?.toUpperCase() === 'CREATE') {
          return {
            field: firstChange.field || '-',
            previousValue: 'N/A',
            currentValue: firstChange.newValue !== undefined ? String(firstChange.newValue) : '-'
          };
        }
        
        // For DELETE action, show oldValue as previousValue
        if (action?.toUpperCase() === 'DELETE') {
          return {
            field: firstChange.field || '-',
            previousValue: firstChange.oldValue !== undefined ? String(firstChange.oldValue) : '-',
            currentValue: 'N/A'
          };
        }
        
        // For UPDATE action, show both old and new values
        return {
          field: firstChange.field || '-',
          previousValue: firstChange.oldValue !== undefined ? String(firstChange.oldValue) : '-',
          currentValue: firstChange.newValue !== undefined ? String(firstChange.newValue) : '-'
        };
      }
      
      return { field: '-', previousValue: '-', currentValue: '-' };
    } catch (error) {
      console.error('Error parsing changes:', error);
      return { field: '-', previousValue: '-', currentValue: '-' };
    }
  };

  // Helper function to get all changes from JSON
  const getAllChanges = (changesJson) => {
    try {
      if (!changesJson) return [];
      
      let changes = typeof changesJson === 'string' ? JSON.parse(changesJson) : changesJson;
      
      // Handle object format with 'changes' property
      if (changes && typeof changes === 'object' && changes.changes && Array.isArray(changes.changes)) {
        changes = changes.changes;
      }
      
      // Handle array format
      if (Array.isArray(changes)) {
        return changes;
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing all changes:', error);
      return [];
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="id-badge">{value}</span>
    },
    {
      key: 'userId',
      label: 'User ID'
    },
    {
      key: 'action',
      label: 'Action',
      render: (value) => <span className={`action-badge action-${value?.toLowerCase()}`}>{value}</span>
    },
    {
      key: 'entityType',
      label: 'Entity Type'
    },
    {
      key: 'entityId',
      label: 'Entity ID'
    },
    {
      key: 'fieldName',
      label: 'Field Name',
      render: (value, row) => {
        const parsed = parseChanges(row.changes, row.action);
        return <span className="field-name-badge">{parsed.field}</span>;
      }
    },
    {
      key: 'previousValue',
      label: 'Previous Value',
      render: (value, row) => {
        const parsed = parseChanges(row.changes, row.action);
        const displayClass = parsed.previousValue === 'N/A' ? 'na-value' : 'previous-value-text';
        return <span className={displayClass} title={parsed.previousValue}>{parsed.previousValue}</span>;
      }
    },
    {
      key: 'currentValue',
      label: 'Current Value',
      render: (value, row) => {
        const parsed = parseChanges(row.changes, row.action);
        const displayClass = parsed.currentValue === 'N/A' ? 'na-value' : 'current-value-text';
        return <span className={displayClass} title={parsed.currentValue}>{parsed.currentValue}</span>;
      }
    },
    {
      key: 'createdAt',
      label: 'Date/Time',
      render: (value) => new Date(value).toLocaleString()
    },
    {
      key: 'statusCode',
      label: 'Status Code',
      render: (value) => <span className={`status-badge status-${value}`}>{value}</span>
    }
  ];

  return (
    <div className="audit-logs-viewer">
      <div className="header">
        <h1>Audit Logs Viewer</h1>
        <p>Browse and filter audit logs from the system</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label htmlFor="userId">User ID:</label>
          <input
            type="text"
            id="userId"
            name="userId"
            placeholder="Filter by User ID"
            value={filters.userId}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="action">Action:</label>
          <select
            id="action"
            name="action"
            value={filters.action}
            onChange={handleFilterChange}
          >
            <option value="">All Actions</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="VIEW">View</option>
            <option value="EXPORT">Export</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="entityType">Entity Type:</label>
          <input
            type="text"
            id="entityType"
            name="entityType"
            placeholder="Filter by Entity Type"
            value={filters.entityType}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="pageSize">Page Size:</label>
          <select
            id="pageSize"
            name="pageSize"
            value={filters.pageSize}
            onChange={handleFilterChange}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="200">200</option>
            <option value="500">500</option>
            <option value="1000">1000</option>
          </select>
        </div>

        <button 
          className="reset-button"
          onClick={() => setFilters({ pageNumber: 1, pageSize: 10, userId: '', action: '', entityType: '' })}
        >
          Reset Filters
        </button>
      </div>

      <GenericTable
        data={auditLogs}
        columns={columns}
        loading={loading}
        error={error}
        onRowClick={handleRowClick}
      />

      {/* Pagination */}
      {paginationInfo.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={paginationInfo.pageNumber === 1}
            onClick={() => handlePageChange(paginationInfo.pageNumber - 1)}
          >
            Previous
          </button>
          <span>
            Page {paginationInfo.pageNumber} of {paginationInfo.totalPages}
          </span>
          <button
            disabled={paginationInfo.pageNumber === paginationInfo.totalPages}
            onClick={() => handlePageChange(paginationInfo.pageNumber + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Details Modal */}
      {selectedLog && (
        <div className="modal-overlay" onClick={closeDetails}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={closeDetails}>×</button>
            <h2>Audit Log Details</h2>
            <div className="details-grid">
              <div className="detail-item">
                <label>ID:</label>
                <span>{selectedLog.id}</span>
              </div>
              <div className="detail-item">
                <label>User ID:</label>
                <span>{selectedLog.userId}</span>
              </div>
              <div className="detail-item">
                <label>Action:</label>
                <span>{selectedLog.action}</span>
              </div>
              <div className="detail-item">
                <label>Entity Type:</label>
                <span>{selectedLog.entityType}</span>
              </div>
              <div className="detail-item">
                <label>Entity ID:</label>
                <span>{selectedLog.entityId}</span>
              </div>
              <div className="detail-item">
                <label>IP Address:</label>
                <span>{selectedLog.ipAddress}</span>
              </div>
              <div className="detail-item">
                <label>Status Code:</label>
                <span>{selectedLog.statusCode}</span>
              </div>
              <div className="detail-item">
                <label>Date/Time:</label>
                <span>{new Date(selectedLog.createdAt).toLocaleString()}</span>
              </div>
              <div className="detail-item full-width">
                <label>Field Changes:</label>
                <div className="changes-table">
                  {(() => {
                    try {
                      const changes = getAllChanges(selectedLog.changes);
                      const action = selectedLog.action || '';
                      
                      if (changes && changes.length > 0) {
                        return (
                          <table className="changes-detail-table">
                            <thead>
                              <tr>
                                <th>Field Name</th>
                                <th>Previous Value</th>
                                <th>Current Value</th>
                              </tr>
                            </thead>
                            <tbody>
                              {changes.map((change, index) => {
                                let prevValue = change.oldValue !== undefined ? String(change.oldValue) : '-';
                                let currValue = change.newValue !== undefined ? String(change.newValue) : '-';
                                
                                // Special handling for CREATE action
                                if (action.toUpperCase() === 'CREATE') {
                                  prevValue = 'N/A';
                                }
                                
                                // Special handling for DELETE action
                                if (action.toUpperCase() === 'DELETE') {
                                  currValue = 'N/A';
                                }
                                
                                return (
                                  <tr key={index}>
                                    <td className="field-col">{change.field || '-'}</td>
                                    <td className={`prev-col ${prevValue === 'N/A' ? 'na-value' : ''}`}>{prevValue}</td>
                                    <td className={`curr-col ${currValue === 'N/A' ? 'na-value' : ''}`}>{currValue}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        );
                      } else {
                        return <p className="no-changes">No changes recorded</p>;
                      }
                    } catch (error) {
                      console.error('Error parsing changes:', error);
                      return <p className="error-text">Error parsing changes data</p>;
                    }
                  })()}
                </div>
              </div>
              <div className="detail-item full-width">
                <label>Raw Changes (JSON):</label>
                <pre>{JSON.stringify(typeof selectedLog.changes === 'string' ? JSON.parse(selectedLog.changes || '{}') : selectedLog.changes || {}, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsViewer;
