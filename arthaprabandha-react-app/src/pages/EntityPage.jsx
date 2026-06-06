import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function EntityPage() {
  const { 
    entities, 
    activeEntityId, 
    switchProfile, 
    addEntity, 
    deleteEntity,
    updateEntity
  } = useContext(AppContext);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'individual',
    pan: '',
    notes: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleClose = () => {
    setShowAddModal(false);
    setEditingEntity(null);
    setFormData({ name: '', type: 'individual', pan: '', notes: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.pan) return;
    if (editingEntity) {
      updateEntity(editingEntity.id, {
        name: formData.name,
        type: formData.type,
        pan: formData.pan.toUpperCase(),
        notes: formData.notes
      });
    } else {
      addEntity(formData.name, formData.type, formData.pan.toUpperCase(), formData.notes);
    }
    setShowAddModal(false);
    setEditingEntity(null);
    setFormData({ name: '', type: 'individual', pan: '', notes: '' });
  };

  return (
    <section className="page active" id="page-entity">
      <div className="page-header">
        <div>
          <div className="page-title">Manage Profiles & Entities</div>
          <div className="page-subtitle">Add or switch between family members, joint accounts, and business/HUF portfolios.</div>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setEditingEntity(null);
          setFormData({ name: '', type: 'individual', pan: '', notes: '' });
          setShowAddModal(true);
        }}>
          ➕ Add New Profile
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '24px' }}>
        {entities.map(ent => (
          <div 
            key={ent.id} 
            className={`card ${ent.id === activeEntityId ? 'active-profile-card' : ''}`}
            style={{ 
              borderColor: ent.id === activeEntityId ? ent.color : 'var(--border)',
              borderWidth: ent.id === activeEntityId ? '2px' : '1px',
              position: 'relative'
            }}
          >
            {ent.id === activeEntityId && (
              <span className="badge badge-green" style={{ position: 'absolute', top: '16px', right: '16px' }}>
                Active Profile
              </span>
            )}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
              <div 
                style={{ 
                  width: '48px', 
                  height: '48px', 
                  borderRadius: '12px', 
                  background: `${ent.color}15`, 
                  color: ent.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '18px'
                }}
              >
                {ent.initials}
              </div>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600' }}>{ent.name}</h4>
                <span className="badge badge-gray" style={{ textTransform: 'capitalize', marginTop: '4px' }}>
                  {ent.type}
                </span>
              </div>
            </div>

            <div className="kv-list" style={{ margin: '16px 0 24px' }}>
              <span className="k">PAN Number</span>
              <span className="v" style={{ fontFamily: 'monospace', letterSpacing: '0.5px' }}>{ent.pan || 'N/A'}</span>
              <span className="k">Notes</span>
              <span className="v">{ent.notes || 'No description'}</span>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {ent.id !== activeEntityId ? (
                <button className="btn btn-secondary btn-sm" style={{ flex: '1 1 auto', minWidth: '100px' }} onClick={() => switchProfile(ent.id)}>
                  Switch Profile
                </button>
              ) : (
                <button className="btn btn-outline btn-sm" style={{ flex: '1 1 auto', minWidth: '100px' }} disabled>
                  Active
                </button>
              )}
              <button 
                className="btn btn-outline btn-sm" 
                style={{ flex: '0 0 auto', width: '30px', height: '30px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}
                onClick={() => {
                  setEditingEntity(ent);
                  setFormData({ name: ent.name, type: ent.type, pan: ent.pan, notes: ent.notes || '' });
                  setShowAddModal(true);
                }}
                title="Edit Profile"
              >
                ✏️
              </button>
              {entities.length > 1 && (
                <button 
                  className="btn btn-outline btn-sm" 
                  style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)', flex: '0 0 auto', width: '30px', height: '30px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}
                  onClick={() => deleteEntity(ent.id)}
                  title="Delete Profile"
                >
                  🗑️
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <div className="modal-hdr">
              <h3>{editingEntity ? 'Edit Profile Details' : 'Create New Profile Entity'}</h3>
              <button className="modal-close" onClick={handleClose}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-field">
                    <label>Full Name / Title <span className="req">*</span></label>
                    <input 
                      type="text" 
                      name="name" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      placeholder="e.g. Jayshri Kolhe or Kolhe HUF" 
                      required 
                    />
                  </div>

                  <div className="form-field">
                    <label>Profile Category <span className="req">*</span></label>
                    <select name="type" value={formData.type} onChange={handleInputChange}>
                      <option value="individual">Individual</option>
                      <option value="family">Family (Joint)</option>
                      <option value="huf">HUF (Hindu Undivided Family)</option>
                      <option value="business">Business Entity</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label>PAN Number <span className="req">*</span></label>
                    <input 
                      type="text" 
                      name="pan" 
                      value={formData.pan} 
                      onChange={handleInputChange} 
                      placeholder="e.g. APZPK3684C" 
                      maxLength="10"
                      pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                      title="Invalid PAN format (e.g. APZPK3684C)"
                      required 
                    />
                  </div>

                  <div className="form-field">
                    <label>Notes / Context</label>
                    <textarea 
                      name="notes" 
                      value={formData.notes} 
                      onChange={handleInputChange} 
                      placeholder="Specify account owner or purpose..." 
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEntity ? 'Save Changes' : 'Create Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
