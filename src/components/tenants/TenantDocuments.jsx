import React, { useState, useEffect } from 'react';
import { uploadDocument, deleteDocument, getTenant } from '../../api/tenants';

const TenantDocuments = ({ tenantId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async () => {
    if (!tenantId) {
      setDocuments([]);
      setLoading(false);
      return;
    }
    try {
      const response = await getTenant(tenantId);
      setDocuments(response.data.data.documents || []);
    } catch (err) {
      console.error('Failed to fetch documents', err);
      setError('Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [tenantId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = e.target.file.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('title', e.target.title.value || file.name);
    formData.append('document_type', e.target.document_type.value);
    formData.append('file', file);
    setUploading(true);
    try {
      await uploadDocument(tenantId, formData);
      fetchDocuments();
      e.target.reset();
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || 'Unknown error'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    if (window.confirm('Delete this document?')) {
      await deleteDocument(docId);
      fetchDocuments();
    }
  };

  if (!tenantId) return <div className="empty">Select a tenant to manage documents.</div>;
  if (loading) return <div className="loading">Loading documents...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="card">
      <h3><i className="fas fa-file"></i> Tenant Documents</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Title</th><th>Type</th><th>Uploaded</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {documents.length === 0 ? (
              <tr><td colSpan="4" className="empty">No documents.</td></tr>
            ) : (
              documents.map(doc => (
                <tr key={doc.id}>
                  <td>{doc.title}</td>
                  <td>{doc.document_type}</td>
                  <td>{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-outline btn-sm"><i className="fas fa-download"></i></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc.id)}><i className="fas fa-trash"></i></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #2a2a35' }}>
        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'end' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '120px' }}>
            <label>Title</label>
            <input type="text" name="title" placeholder="Document title" />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '120px' }}>
            <label>Type</label>
            <select name="document_type">
              <option value="lease">Lease Agreement</option>
              <option value="id">Identification</option>
              <option value="application">Application</option>
              <option value="income">Income Verification</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>File</label>
            <input type="file" name="file" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={uploading}>
            <i className="fas fa-upload"></i> {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TenantDocuments;