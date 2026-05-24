import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import * as Icons from '../assets/icons';

export default function OnboardingWizard() {
  const {
    saveOnboardingEntities,
    addRecord,
    updateRecord,
    records,
    deleteRecord,
    setOnboardingComplete,
    setShowSetupWizard,
    showSetupWizard,
    triggerToast,
    switchProfile,
    activeEntityId
  } = useContext(AppContext);

  // Wizard general state
  // Phase 1 (Entity setup): steps 1-4
  // Phase 2 (Financial data): steps 5-9 (represents bank, income, expense, assets, liabilities)
  const [currentStep, setCurrentStep] = useState(1);

  // Phase 1 Form States
  const [familyMembers, setFamilyMembers] = useState([]);
  const [selectedScopes, setSelectedScopes] = useState(['e1']); // Self (e1) is always selected
  const [addHuf, setAddHuf] = useState(false);

  // Toggles for adding member types
  const [showSpouseForm, setShowSpouseForm] = useState(false);
  const [showFatherForm, setShowFatherForm] = useState(false);
  const [showMotherForm, setShowMotherForm] = useState(false);
  const [showChildForm, setShowChildForm] = useState(false);

  // Temporary inputs for family members
  const [spouseInput, setSpouseInput] = useState({ name: '', dob: '', pan: '' });
  const [fatherInput, setFatherInput] = useState({ name: '', dob: '', pan: '' });
  const [motherInput, setMotherInput] = useState({ name: '', dob: '', pan: '' });
  const [childInput, setChildInput] = useState({ name: '', dob: '', pan: '' });

  // Multi-HUF dynamic states
  const [hufEntities, setHufEntities] = useState([]);
  const [showHufForm, setShowHufForm] = useState(false);
  const [hufFormInput, setHufFormInput] = useState({ name: '', karta: 'Yogesh Kolhe', pan: '', members: ['e1'] });
  const [editingHufId, setEditingHufId] = useState(null);

  // Auto-switch profile to 'e1' (Self) when OnboardingWizard mounts
  // to ensure all edits, creations, and deletes inside the wizard are allowed.
  React.useEffect(() => {
    if (activeEntityId !== 'e1') {
      switchProfile('e1');
    }
  }, []);

  // Helper to handle DOB input formatting to DD/MM/YYYY auto-inserting slashes
  const handleDOBInputChange = (value, setter) => {
    let digits = value.replace(/\D/g, '');
    let formatted = '';
    if (digits.length > 0) {
      formatted += digits.substring(0, 2);
      if (digits.length > 2) {
        formatted += '/' + digits.substring(2, 4);
        if (digits.length > 4) {
          formatted += '/' + digits.substring(4, 8);
        }
      }
    }
    setter(prev => ({ ...prev, dob: formatted }));
  };

  // Helper to add family member
  const handleAddMember = (relationship, input, resetFunc, toggleFunc) => {
    console.log("handleAddMember clicked. Relationship:", relationship, "Input data:", input);
    
    const nameValue = input.name ? input.name.trim() : '';
    let dobValue = input.dob ? input.dob.trim() : '';
    
    // Auto-convert native YYYY-MM-DD (e.g. from browser autofill) to DD/MM/YYYY
    if (/^\d{4}-\d{2}-\d{2}$/.test(dobValue)) {
      const parts = dobValue.split('-');
      dobValue = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    if (!nameValue || !dobValue) {
      console.warn("Validation failed: name or dob is empty.", { nameValue, dobValue });
      triggerToast('⚠️', 'Please enter both name and date of birth.');
      return;
    }

    const dobRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dobRegex.test(dobValue)) {
      console.warn("Validation failed: DOB format invalid.", dobValue);
      triggerToast('⚠️', 'Please enter a valid Date of Birth in DD/MM/YYYY format.');
      return;
    }

    const id = 'mem_' + Date.now();
    const newMember = {
      id,
      relationship,
      name: nameValue,
      dob: dobValue,
      pan: input.pan ? input.pan.trim().toUpperCase() : ''
    };
    
    console.log("Adding member succeeded. Member:", newMember);
    
    setFamilyMembers(prev => [...prev, newMember]);
    // Auto-select this member for financial scope by default
    setSelectedScopes(prev => [...prev, id]);
    resetFunc({ name: '', dob: '', pan: '' });
    toggleFunc(false);
    triggerToast('✓', `${relationship} registered successfully`);
  };

  const handleRemoveMember = (id, name) => {
    setFamilyMembers(prev => prev.filter(m => m.id !== id));
    setSelectedScopes(prev => prev.filter(s => s !== id));
    triggerToast('🗑', `Removed ${name}`);
  };

  const toggleScope = (id) => {
    if (id === 'e1') return; // Cannot toggle self
    setSelectedScopes(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  // Multi-HUF action handlers
  const handleAddHuf = () => {
    if (!hufFormInput.name || !hufFormInput.karta) {
      triggerToast('⚠️', 'Please enter HUF Name and select a Karta.');
      return;
    }
    
    // Resolve member details
    const allAvailable = [{ id: 'e1', name: 'Yogesh Kolhe', relationship: 'Self' }, ...familyMembers];
    const selectedMembers = allAvailable.filter(m => hufFormInput.members.includes(m.id));

    if (editingHufId) {
      // Edit existing HUF
      setHufEntities(prev => prev.map(h => h.id === editingHufId ? {
        ...h,
        name: hufFormInput.name,
        karta: hufFormInput.karta,
        pan: hufFormInput.pan || '',
        members: selectedMembers
      } : h));
      triggerToast('✓', 'HUF entity updated successfully');
      setEditingHufId(null);
    } else {
      // Add new HUF
      const newHuf = {
        id: 'huf_' + Date.now(),
        name: hufFormInput.name,
        karta: hufFormInput.karta,
        pan: hufFormInput.pan || '',
        members: selectedMembers
      };
      setHufEntities(prev => [...prev, newHuf]);
      triggerToast('✓', `HUF "${hufFormInput.name}" linked successfully`);
    }

    // Reset form
    setHufFormInput({
      name: '',
      karta: 'Yogesh Kolhe',
      pan: '',
      members: ['e1']
    });
    setShowHufForm(false);
  };

  const handleRemoveHuf = (id, name) => {
    setHufEntities(prev => prev.filter(h => h.id !== id));
    triggerToast('🗑', `Unlinked HUF "${name}"`);
  };

  const handleEditHuf = (huf) => {
    setEditingHufId(huf.id);
    setHufFormInput({
      name: huf.name,
      karta: huf.karta,
      pan: huf.pan,
      members: huf.members.map(m => m.id)
    });
    setShowHufForm(true);
  };

  const toggleHufMember = (memberId) => {
    setHufFormInput(prev => {
      const members = prev.members.includes(memberId)
        ? prev.members.filter(id => id !== memberId)
        : [...prev.members, memberId];
      return { ...prev, members };
    });
  };

  // Onboarding Confirmation & Finish
  const handleConfirmEntities = () => {
    if (addHuf && hufEntities.length === 0) {
      triggerToast('⚠️', 'Please add at least one HUF or uncheck the HUF Opt-in.');
      return;
    }
    saveOnboardingEntities(familyMembers, selectedScopes, addHuf, hufEntities);
    setOnboardingComplete(true);
    setShowSetupWizard(false);
    triggerToast('🚀', 'Onboarding completed successfully! Welcome to your dashboard.');
  };

  const handleCloseSetupWizard = () => {
    setShowSetupWizard(false);
    triggerToast('👋', 'Exited Setup Wizard.');
  };

  // Step calculations
  const totalPhaseSteps = 4;
  const progressPercent = Math.round((currentStep / totalPhaseSteps) * 100);

  return (
    <div className="onboarding-full-screen" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'var(--bg)',
      color: 'var(--text)',
      zIndex: 99999,
      overflowY: 'auto',
      fontFamily: 'var(--font)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      
      {/* HEADER W/ PROGRESS BAR */}
      <div style={{
        padding: '20px 40px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            F
          </div>
          <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--ink)', letterSpacing: '-0.5px' }}>FinCent Onboarding</span>
        </div>

        {/* Progress Tracker */}
        <div style={{ flex: '1 1 auto', maxWidth: '500px', margin: '0 auto', width: '100%', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text2)', marginBottom: '6px' }}>
            <span>Profile Setup (Step {currentStep} of 4)</span>
            <span>{progressPercent}% Complete</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}></div>
          </div>
        </div>

        {/* Revisit Close Option */}
        {showSetupWizard && (
          <button 
            onClick={handleCloseSetupWizard}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid var(--border2)',
              background: 'var(--surface)',
              color: 'var(--text2)',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >
            ✕ Exit Wizard
          </button>
        )}
      </div>

      {/* WIZARD CONTAINER */}
      <div style={{
        flex: 1,
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: '40px 20px 80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        
        {/* STEP 1: WELCOME */}
        {currentStep === 1 && (
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto', animation: 'fadeIn 0.6s ease' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>👋</div>
            <h1 style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '16px', color: 'var(--ink)' }}>
              Welcome to FinCent!
            </h1>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text2)', marginBottom: '32px' }}>
              Let's create your premium personal and family financial CFO. In just a few simple steps, we will build your family profiles, align entity scopes, and register your starting assets and bank records.
            </p>
            
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '24px',
              textAlign: 'left',
              marginBottom: '40px',
              boxShadow: 'var(--shadow)'
            }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '14px', color: 'var(--accent)' }}>What we'll do today:</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: 'var(--text)' }}>
                <div style={{ display: 'flex', gap: '10px' }}>✔️ <strong>Create Entity Tree</strong> — Add spouse, parents, or children portfolios.</div>
                <div style={{ display: 'flex', gap: '10px' }}>✔️ <strong>Form HUF Profile</strong> — Choose to opt-in to a Hindu Undivided Family scope.</div>
                <div style={{ display: 'flex', gap: '10px' }}>✔️ <strong>Input Financial Details</strong> — Enter start balances for accounts, salaries, and assets.</div>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              onClick={() => setCurrentStep(2)}
              style={{
                padding: '14px 40px',
                fontSize: '16px',
                fontWeight: '700',
                borderRadius: '30px',
                boxShadow: '0 4px 20px rgba(26, 107, 60, 0.2)'
              }}
            >
              Get Started →
            </button>
          </div>
        )}

        {/* STEP 2: FAMILY REGISTRATION */}
        {currentStep === 2 && (
          <div style={{ animation: 'fadeIn 0.5s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <span className="badge badge-accent" style={{ fontSize: '11px', textTransform: 'uppercase', marginBottom: '12px' }}>Step 2 of 4</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--ink)' }}>Register Family Members</h2>
              <p style={{ color: 'var(--text2)', maxWidth: '600px', margin: '8px auto 0' }}>
                Add your spouse, parents, and children to build a joint family financial tree. You can skip any type if not applicable.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
              
              {/* Left Side: Expandable Section Forms */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* SPOUSE SECTION */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', boxShadow: 'var(--shadow)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>💍</span>
                      <div>
                        <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>Spouse Profile</h4>
                        <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Add spouse's details</span>
                      </div>
                    </div>
                    {familyMembers.some(m => m.relationship === 'Spouse') ? (
                      <button 
                        className="btn btn-secondary btn-sm"
                        disabled
                        style={{ cursor: 'not-allowed', opacity: 0.6 }}
                      >
                        ✓ Details Added
                      </button>
                    ) : (
                      !showSpouseForm && (
                        <button 
                          className="btn btn-outline btn-sm"
                          onClick={() => setShowSpouseForm(true)}
                        >
                          + Add
                        </button>
                      )
                    )}
                  </div>
                  {showSpouseForm && (
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <div className="form-field">
                        <label>Spouse Full Name *</label>
                        <input type="text" value={spouseInput.name} onChange={e => setSpouseInput({...spouseInput, name: e.target.value})} placeholder="e.g. Jayshri Kolhe" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label>Date of Birth *</label>
                          <input type="text" placeholder="DD/MM/YYYY" maxLength="10" value={spouseInput.dob} onChange={e => handleDOBInputChange(e.target.value, setSpouseInput)} />
                        </div>
                        <div className="form-field">
                          <label>PAN (Optional)</label>
                          <input type="text" value={spouseInput.pan} onChange={e => setSpouseInput({...spouseInput, pan: e.target.value.toUpperCase()})} placeholder="e.g. APZPK1234F" maxLength="10" />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowSpouseForm(false)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddMember('Spouse', spouseInput, setSpouseInput, setShowSpouseForm)}>Confirm Spouse</button>
                      </div>
                    </div>
                  )}
                </div>

                {/* PARENTS SECTION */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', boxShadow: 'var(--shadow)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>👴👵</span>
                      <div>
                        <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>Parent Profiles</h4>
                        <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Add Father or Mother</span>
                      </div>
                    </div>
                    {!showFatherForm && !showMotherForm && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {familyMembers.some(m => m.relationship === 'Father') ? (
                          <button 
                            className="btn btn-secondary btn-sm"
                            disabled
                            style={{ cursor: 'not-allowed', opacity: 0.6 }}
                          >
                            ✓ Father Added
                          </button>
                        ) : (
                          <button 
                            className="btn btn-outline btn-sm"
                            onClick={() => setShowFatherForm(true)}
                          >
                            + Father
                          </button>
                        )}

                        {familyMembers.some(m => m.relationship === 'Mother') ? (
                          <button 
                            className="btn btn-secondary btn-sm"
                            disabled
                            style={{ cursor: 'not-allowed', opacity: 0.6 }}
                          >
                            ✓ Mother Added
                          </button>
                        ) : (
                          <button 
                            className="btn btn-outline btn-sm"
                            onClick={() => setShowMotherForm(true)}
                          >
                            + Mother
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Father form */}
                  {showFatherForm && (
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <div className="form-field">
                        <label>Father's Full Name *</label>
                        <input type="text" value={fatherInput.name} onChange={e => setFatherInput({...fatherInput, name: e.target.value})} placeholder="e.g. Raghunath Kolhe" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label>Date of Birth *</label>
                          <input type="text" placeholder="DD/MM/YYYY" maxLength="10" value={fatherInput.dob} onChange={e => handleDOBInputChange(e.target.value, setFatherInput)} />
                        </div>
                        <div className="form-field">
                          <label>PAN (Optional)</label>
                          <input type="text" value={fatherInput.pan} onChange={e => setFatherInput({...fatherInput, pan: e.target.value.toUpperCase()})} placeholder="e.g. ABCDE1234F" maxLength="10" />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowFatherForm(false)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddMember('Father', fatherInput, setFatherInput, setShowFatherForm)}>Confirm Father</button>
                      </div>
                    </div>
                  )}

                  {/* Mother form */}
                  {showMotherForm && (
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <div className="form-field">
                        <label>Mother's Full Name *</label>
                        <input type="text" value={motherInput.name} onChange={e => setMotherInput({...motherInput, name: e.target.value})} placeholder="e.g. Sunita Kolhe" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label>Date of Birth *</label>
                          <input type="text" placeholder="DD/MM/YYYY" maxLength="10" value={motherInput.dob} onChange={e => handleDOBInputChange(e.target.value, setMotherInput)} />
                        </div>
                        <div className="form-field">
                          <label>PAN (Optional)</label>
                          <input type="text" value={motherInput.pan} onChange={e => setMotherInput({...motherInput, pan: e.target.value.toUpperCase()})} placeholder="e.g. FGHIJ1234K" maxLength="10" />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowMotherForm(false)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddMember('Mother', motherInput, setMotherInput, setShowMotherForm)}>Confirm Mother</button>
                      </div>
                    </div>
                  )}
                </div>

                {/* CHILDREN SECTION */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', boxShadow: 'var(--shadow)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>👶🧸</span>
                      <div>
                        <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>Children Profiles</h4>
                        <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Add children</span>
                      </div>
                    </div>
                    {!showChildForm && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {familyMembers.filter(m => m.relationship === 'Child').length > 0 && (
                          <span style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: '600', background: 'var(--accent-light)', padding: '4px 10px', borderRadius: '12px' }}>
                            {familyMembers.filter(m => m.relationship === 'Child').length} child added
                          </span>
                        )}
                        <button 
                          className="btn btn-outline btn-sm"
                          onClick={() => setShowChildForm(true)}
                        >
                          + Child
                        </button>
                      </div>
                    )}
                  </div>
                  {showChildForm && (
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <div className="form-field">
                        <label>Child's Full Name *</label>
                        <input type="text" value={childInput.name} onChange={e => setChildInput({...childInput, name: e.target.value})} placeholder="e.g. Vaidehi Kolhe" />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label>Date of Birth *</label>
                          <input type="text" placeholder="DD/MM/YYYY" maxLength="10" value={childInput.dob} onChange={e => handleDOBInputChange(e.target.value, setChildInput)} />
                        </div>
                        <div className="form-field">
                          <label>PAN (Optional)</label>
                          <input type="text" value={childInput.pan} onChange={e => setChildInput({...childInput, pan: e.target.value.toUpperCase()})} placeholder="e.g. LMNO1234P" maxLength="10" />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowChildForm(false)}>Cancel</button>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddMember('Child', childInput, setChildInput, setShowChildForm)}>Confirm Child</button>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Right Side: Added Family Summary Cards */}
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '24px',
                minHeight: '360px',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow)'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '20px', color: 'var(--ink)' }}>
                  Registered Members ({familyMembers.length + 1})
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                  {/* Prefilled user self card */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--accent-light)', border: '1px solid rgba(26,107,60,0.2)', padding: '12px 16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>YK</div>
                      <div>
                        <h5 style={{ fontWeight: '700', fontSize: '13.5px', color: 'var(--ink)' }}>Yogesh Kolhe</h5>
                        <span style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase' }}>Self (Primary Account)</span>
                      </div>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 'bold' }}>Primary</span>
                  </div>

                  {familyMembers.map(m => {
                    const getInitials = (nameStr) => {
                      if (!nameStr) return '?';
                      const p = nameStr.trim().split(/\s+/);
                      if (p.length >= 2) {
                        return (p[0][0] + p[p.length - 1][0]).toUpperCase();
                      }
                      return nameStr.slice(0, 2).toUpperCase();
                    };
                    return (
                      <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface2)', border: '1px solid var(--border)', padding: '12px 16px', borderRadius: '8px', animation: 'fadeIn 0.3s ease' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: m.relationship === 'Spouse' ? '#ec4899' : m.relationship === 'Child' ? '#06b6d4' : '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {getInitials(m.name)}
                          </div>
                          <div>
                            <h5 style={{ fontWeight: '700', fontSize: '13.5px', color: 'var(--ink)' }}>{m.name}</h5>
                            <span style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase' }}>{m.relationship} • DOB: {m.dob}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleRemoveMember(m.id, m.name)}
                          style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}
                        >
                          🗑️
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                  <button className="btn btn-primary" onClick={() => setCurrentStep(3)} style={{ padding: '10px 24px', fontWeight: '600' }}>
                    Continue to Scope →
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STEP 3: SCOPE SELECTION */}
        {currentStep === 3 && (
          <div style={{ maxWidth: '640px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <span className="badge badge-accent" style={{ fontSize: '11px', textTransform: 'uppercase', marginBottom: '12px' }}>Step 3 of 4</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--ink)' }}>Assign Financial Management Scope</h2>
              <p style={{ color: 'var(--text2)', margin: '8px auto 0' }}>
                Which member's finances do you wish to actively manage? Selecting a member automatically creates a unique financial entity profile.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', margin: '24px 0 40px' }}>
              
              {/* Primary User Self */}
              <div 
                onClick={() => {}} // Non-toggled
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--accent-light)',
                  border: '2px solid var(--accent)',
                  padding: '18px 24px',
                  borderRadius: '12px',
                  cursor: 'default'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ fontSize: '20px' }}>👤</div>
                  <div>
                    <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>Yogesh Kolhe (Self)</h4>
                    <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Your primary profile (Always Active)</span>
                  </div>
                </div>
                <div style={{ fontSize: '14px', color: 'var(--accent)', fontWeight: '700' }}>🔒 Active</div>
              </div>

              {/* Other family members */}
              {familyMembers.length === 0 ? (
                <div style={{ background: 'var(--surface2)', border: '1px dashed var(--border)', padding: '24px', textAlign: 'center', borderRadius: '12px', color: 'var(--text3)', fontSize: '13.5px' }}>
                  No family members registered. (You can still create your consolidated scope next!)
                </div>
              ) : (
                familyMembers.map(m => {
                  const isSelected = selectedScopes.includes(m.id);
                  return (
                    <div 
                      key={m.id} 
                      onClick={() => toggleScope(m.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: isSelected ? 'var(--info-light)' : 'var(--surface)',
                        border: isSelected ? '2px solid var(--info)' : '1px solid var(--border)',
                        padding: '18px 24px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        transform: isSelected ? 'scale(1.01)' : 'none',
                        boxShadow: 'var(--shadow)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ fontSize: '20px' }}>
                          {m.relationship === 'Spouse' ? '💍' : m.relationship === 'Child' ? '🧸' : '👴'}
                        </div>
                        <div>
                          <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>{m.name} ({m.relationship})</h4>
                          <span style={{ fontSize: '12px', color: 'var(--text3)' }}>Create an isolated sub-entity scope</span>
                        </div>
                      </div>
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        border: isSelected ? 'none' : '2px solid var(--border2)',
                        background: isSelected ? 'var(--info)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '12px'
                      }}>
                        {isSelected ? '✓' : ''}
                      </div>
                    </div>
                  );
                })
              )}

            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={() => setCurrentStep(2)}>← Back</button>
              <button className="btn btn-primary" onClick={() => setCurrentStep(4)} style={{ padding: '10px 30px', fontWeight: '600' }}>
                Next: Confirm Tree →
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: TREE CONFIRMATION & HUF OPT-IN */}
        {currentStep === 4 && (
          <div style={{ maxWidth: '680px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <span className="badge badge-accent" style={{ fontSize: '11px', textTransform: 'uppercase', marginBottom: '12px' }}>Step 4 of 4</span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--ink)' }}>Confirm Scope & Entity Structure</h2>
              <p style={{ color: 'var(--text2)', margin: '8px auto 0' }}>
                Verify your final dashboard entity tree. We automatically construct the master consolidated Family Joint entity.
              </p>
            </div>

            {/* Tree Summary Box */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '32px', marginBottom: '32px', boxShadow: 'var(--shadow)', position: 'relative' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                
                {/* 1. Family Joint Entity Parent (Root) */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  background: 'var(--info-light)',
                  border: '2px solid var(--info)',
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-md)',
                  position: 'relative',
                  zIndex: 2,
                  maxWidth: '360px',
                  margin: '0 auto 20px'
                }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--info)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>FJ</div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontWeight: '800', fontSize: '14.5px', color: 'var(--ink)' }}>Family (Joint Portfolio)</h4>
                    <span className="badge badge-blue" style={{ fontSize: '10px', marginTop: '3px', background: 'rgba(30, 95, 168, 0.15)', color: 'var(--info)', fontWeight: '600' }}>Master Entity (Auto-Created)</span>
                  </div>
                </div>

                {/* Vertical Tree Connector Line */}
                <div style={{
                  position: 'absolute',
                  left: '50%',
                  top: '56px',
                  bottom: '12px',
                  width: '2px',
                  background: 'linear-gradient(to bottom, var(--info) 0%, var(--border2) 100%)',
                  transform: 'translateX(-50%)',
                  zIndex: 1
                }} />

                {/* Sub-Entities list */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  marginTop: '10px',
                  paddingLeft: '50%', // Right-hand side branches
                  position: 'relative',
                  zIndex: 2
                }}>
                  
                  {/* Self Entity Node */}
                  <div style={{ position: 'relative', paddingLeft: '24px', minHeight: '60px', display: 'flex', alignItems: 'center' }}>
                    {/* Curved L-connector stem */}
                    <div style={{
                      position: 'absolute',
                      left: '-2px', // Connects directly to the center vertical line
                      top: '0px',
                      width: '26px',
                      height: '50%',
                      borderLeft: '2px solid var(--border2)',
                      borderBottom: '2px solid var(--border2)',
                      borderBottomLeftRadius: '12px'
                    }} />

                    {/* Node Card */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderLeft: '4px solid var(--accent)',
                      padding: '12px 16px',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow)',
                      width: '100%',
                      maxWidth: '320px',
                      transition: 'all 0.2s'
                    }} className="tree-node-card">
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px' }}>S</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h5 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Yogesh Kolhe</h5>
                        <span style={{ fontSize: '10px', color: 'var(--text3)', textTransform: 'uppercase' }}>Self • APZPK3684C</span>
                      </div>
                      <span className="badge badge-accent" style={{ fontSize: '9px', padding: '2px 6px', background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 'bold' }}>Primary</span>
                    </div>
                  </div>

                  {/* Family Members in scope */}
                  {familyMembers.filter(m => selectedScopes.includes(m.id)).map(m => {
                    const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                    const colors = { Spouse: '#ec4899', Father: '#6366f1', Mother: '#8b5cf6', Child: '#06b6d4' };
                    const themeColor = colors[m.relationship] || '#64748b';
                    return (
                      <div key={m.id} style={{ position: 'relative', paddingLeft: '24px', minHeight: '60px', display: 'flex', alignItems: 'center' }}>
                        {/* Curved L-connector stem */}
                        <div style={{
                          position: 'absolute',
                          left: '-2px',
                          top: '0px',
                          width: '26px',
                          height: '50%',
                          borderLeft: '2px solid var(--border2)',
                          borderBottom: '2px solid var(--border2)',
                          borderBottomLeftRadius: '12px'
                        }} />

                        {/* Node Card */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderLeft: `4px solid ${themeColor}`,
                          padding: '12px 16px',
                          borderRadius: 'var(--radius)',
                          boxShadow: 'var(--shadow)',
                          width: '100%',
                          maxWidth: '320px'
                        }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `${themeColor}12`, color: themeColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px' }}>
                            {initials}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h5 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</h5>
                            <span style={{ fontSize: '10px', color: 'var(--text3)', textTransform: 'uppercase' }}>{m.relationship} • {m.pan || 'NO PAN'}</span>
                          </div>
                          <span className="badge" style={{ fontSize: '9px', padding: '2px 6px', background: 'var(--info-light)', color: 'var(--info)', fontWeight: 'bold' }}>Active</span>
                        </div>
                      </div>
                    );
                  })}

                  {/* HUF entities listed as branches in Step 4 */}
                  {addHuf && hufEntities.map(huf => {
                    const hufInitials = huf.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                    return (
                      <div key={huf.id} style={{ position: 'relative', paddingLeft: '24px', minHeight: '65px', display: 'flex', alignItems: 'center' }}>
                        {/* Curved L-connector stem */}
                        <div style={{
                          position: 'absolute',
                          left: '-2px',
                          top: '0px',
                          width: '26px',
                          height: '50%',
                          borderLeft: '2px solid var(--border2)',
                          borderBottom: '2px solid var(--border2)',
                          borderBottomLeftRadius: '12px'
                        }} />

                        {/* HUF Node Card */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderLeft: '4px solid var(--accent2)',
                          padding: '12px 16px',
                          borderRadius: 'var(--radius)',
                          boxShadow: 'var(--shadow)',
                          width: '100%',
                          maxWidth: '320px',
                          position: 'relative'
                        }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent2-light)', color: 'var(--accent2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px' }}>
                            {hufInitials || 'H'}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h5 style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{huf.name}</h5>
                            <span style={{ fontSize: '10px', color: 'var(--text2)', textTransform: 'uppercase' }}>Karta: {huf.karta} • {huf.pan || 'NO PAN'}</span>
                            
                            {/* Coparcener bubbles overlay */}
                            <div style={{ display: 'flex', gap: '4px', marginTop: '6px', flexWrap: 'wrap' }}>
                              {huf.members.map((mem) => (
                                <span key={mem.id} style={{
                                  fontSize: '8px',
                                  fontWeight: '700',
                                  background: 'var(--bg)',
                                  color: 'var(--text2)',
                                  padding: '2px 6px',
                                  borderRadius: '8px',
                                  border: '1px solid var(--border)'
                                }}>
                                  {mem.name.split(' ')[0]}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          {/* Mini Edit / Delete Action triggers */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexShrink: 0 }}>
                            <div className="has-tooltip">
                              <button
                                onClick={() => handleEditHuf(huf)}
                                style={{
                                  width: '22px',
                                  height: '22px',
                                  borderRadius: '50%',
                                  background: 'var(--surface2)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  border: 'none',
                                  color: 'var(--text2)',
                                  transition: 'all 0.15s',
                                  fontSize: '10px'
                                }}
                              >
                                ✏️
                              </button>
                              <span className="tooltip-text">Edit HUF</span>
                            </div>
                            <div className="has-tooltip">
                              <button
                                onClick={() => handleRemoveHuf(huf.id, huf.name)}
                                style={{
                                  width: '22px',
                                  height: '22px',
                                  borderRadius: '50%',
                                  background: 'var(--danger-light)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  border: 'none',
                                  color: 'var(--danger)',
                                  transition: 'all 0.15s',
                                  fontSize: '10px'
                                }}
                              >
                                🗑️
                              </button>
                              <span className="tooltip-text">Delete HUF</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                </div>

              </div>

            </div>

            {/* HUF Opt-in checkbox card */}
            <div 
              onClick={() => {
                const nextAddHuf = !addHuf;
                setAddHuf(nextAddHuf);
                if (nextAddHuf && hufEntities.length === 0) {
                  // Pre-fill standard family HUF name
                  setHufFormInput({
                    name: 'Kolhe HUF',
                    karta: 'Yogesh Kolhe',
                    pan: '',
                    members: ['e1']
                  });
                  setShowHufForm(true);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: addHuf ? 'var(--accent2-light)' : 'var(--surface)',
                border: addHuf ? '1px solid var(--accent2)' : '1px solid var(--border)',
                padding: '20px 24px',
                borderRadius: '12px',
                cursor: 'pointer',
                marginBottom: '20px',
                transition: 'all 0.2s',
                boxShadow: 'var(--shadow)'
              }}
            >
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ fontSize: '28px' }}>🏢</span>
                <div style={{ textAlign: 'left' }}>
                  <h4 style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)' }}>Opt-in to HUF Entity</h4>
                  <span style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '2px', display: 'block' }}>Hindu Undivided Family portfolio for tax advantages</span>
                </div>
              </div>
              <input type="checkbox" checked={addHuf} onChange={() => {}} style={{ pointerEvents: 'none', transform: 'scale(1.3)' }} />
            </div>

            {/* HUF Management Area */}
            {addHuf && (
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '40px',
                boxShadow: 'var(--shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--ink)' }}>Linked Hindu Undivided Families ({hufEntities.length})</h3>
                  {!showHufForm && (
                    <button 
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingHufId(null);
                        setHufFormInput({ name: '', karta: 'Yogesh Kolhe', pan: '', members: ['e1'] });
                        setShowHufForm(true);
                      }}
                      style={{ fontSize: '12.5px', padding: '6px 14px', borderRadius: '20px' }}
                    >
                      + Link Another HUF
                    </button>
                  )}
                </div>

                {/* Form to Link / Add HUF */}
                {showHufForm && (
                  <div style={{
                    background: 'var(--surface2)',
                    border: '1px solid var(--border2)',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '20px',
                    animation: 'fadeIn 0.3s ease'
                  }}>
                    <h4 style={{ fontSize: '14.5px', fontWeight: '700', marginBottom: '16px', color: 'var(--ink)' }}>
                      {editingHufId ? '✏️ Edit HUF Details' : '➕ Link HUF Account Details'}
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {/* Name input */}
                      <div className="form-field">
                        <label>HUF Entity Name *</label>
                        <input 
                          type="text" 
                          value={hufFormInput.name} 
                          onChange={e => setHufFormInput({ ...hufFormInput, name: e.target.value })} 
                          placeholder="e.g. Kolhe HUF or Yogesh Kolhe HUF" 
                        />
                      </div>

                      {/* Dropdown for Karta Name */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div className="form-field">
                          <label>HUF Karta Name *</label>
                          <select 
                            value={hufFormInput.karta} 
                            onChange={e => setHufFormInput({ ...hufFormInput, karta: e.target.value })}
                          >
                            <option value="Yogesh Kolhe">Yogesh Kolhe (Self)</option>
                            {familyMembers.map(m => (
                              <option key={m.id} value={m.name}>{m.name} ({m.relationship})</option>
                            ))}
                          </select>
                        </div>

                        {/* PAN field */}
                        <div className="form-field">
                          <label>HUF PAN (Optional)</label>
                          <input 
                            type="text" 
                            value={hufFormInput.pan} 
                            onChange={e => setHufFormInput({ ...hufFormInput, pan: e.target.value.toUpperCase() })} 
                            placeholder="e.g. HUFKK9923K" 
                            maxLength="10"
                          />
                        </div>
                      </div>

                      {/* Coparcener members check-list */}
                      <div className="form-field">
                        <label style={{ marginBottom: '8px', display: 'block' }}>Select HUF Coparceners / Members *</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                          
                          {/* Self */}
                          <div 
                            onClick={() => toggleHufMember('e1')}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '10px 14px',
                              borderRadius: '8px',
                              border: hufFormInput.members.includes('e1') ? '2px solid var(--accent)' : '1px solid var(--border)',
                              background: hufFormInput.members.includes('e1') ? 'var(--accent-light)' : 'var(--surface)',
                              cursor: 'pointer',
                              transition: 'all 0.15s'
                            }}
                          >
                            <input 
                              type="checkbox" 
                              checked={hufFormInput.members.includes('e1')} 
                              onChange={() => {}} 
                              style={{ pointerEvents: 'none', width: '16px', height: '16px', margin: 0, padding: 0, flexShrink: 0 }}
                            />
                            <div style={{ fontSize: '13px', fontWeight: '600' }}>Yogesh Kolhe (Self)</div>
                          </div>

                          {/* Family members */}
                          {familyMembers.map(m => {
                            const isIncluded = hufFormInput.members.includes(m.id);
                            return (
                              <div 
                                key={m.id}
                                onClick={() => toggleHufMember(m.id)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px',
                                  padding: '10px 14px',
                                  borderRadius: '8px',
                                  border: isIncluded ? '2px solid var(--accent)' : '1px solid var(--border)',
                                  background: isIncluded ? 'var(--accent-light)' : 'var(--surface)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s'
                                }}
                              >
                                <input 
                                  type="checkbox" 
                                  checked={isIncluded} 
                                  onChange={() => {}} 
                                  style={{ pointerEvents: 'none', width: '16px', height: '16px', margin: 0, padding: 0, flexShrink: 0 }}
                                />
                                <div style={{ fontSize: '13px', fontWeight: '600' }}>{m.name} ({m.relationship})</div>
                              </div>
                            );
                          })}

                        </div>
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => {
                            setShowHufForm(false);
                            setEditingHufId(null);
                          }}
                        >
                          Cancel
                        </button>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={handleAddHuf}
                        >
                          {editingHufId ? 'Save HUF Details' : 'Link HUF Portfolio'}
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* Linked HUFs List */}
                {!showHufForm && hufEntities.length === 0 && (
                  <div style={{
                    padding: '30px',
                    textAlign: 'center',
                    border: '1px dashed var(--border2)',
                    borderRadius: '12px',
                    color: 'var(--text3)',
                    fontSize: '13.5px'
                  }}>
                    🏢 Click "+ Link Another HUF" above to register details of your Hindu Undivided Family portfolio.
                  </div>
                )}

                {!showHufForm && hufEntities.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {hufEntities.map(h => (
                      <div 
                        key={h.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '14px 20px',
                          border: '1px solid var(--border)',
                          borderRadius: '10px',
                          background: 'var(--bg)',
                          animation: 'fadeIn 0.25s ease'
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0, paddingRight: '12px' }}>
                          <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--ink)' }}>{h.name}</h4>
                          <div style={{ fontSize: '12px', color: 'var(--text2)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            Karta: <strong>{h.karta}</strong> &nbsp;·&nbsp; PAN: <strong>{h.pan || 'N/A'}</strong> &nbsp;·&nbsp; Members: {h.members.map(m => m.name.split(' ')[0]).join(', ')}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                          <div className="has-tooltip">
                            <button
                              onClick={() => handleEditHuf(h)}
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: 'var(--surface2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: 'none',
                                color: 'var(--text2)',
                                transition: 'all 0.15s'
                              }}
                            >
                              ✏️
                            </button>
                            <span className="tooltip-text">Edit HUF</span>
                          </div>
                          <div className="has-tooltip">
                            <button
                              onClick={() => handleRemoveHuf(h.id, h.name)}
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: 'var(--danger-light)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                border: 'none',
                                color: 'var(--danger)',
                                transition: 'all 0.15s'
                              }}
                            >
                              🗑️
                            </button>
                            <span className="tooltip-text">Delete HUF</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={() => setCurrentStep(3)}>← Back</button>
              <button 
                className="btn btn-primary" 
                onClick={handleConfirmEntities}
                style={{ padding: '12px 40px', fontWeight: '700', fontSize: '15px' }}
              >
                Complete Profile Setup 🚀
              </button>
            </div>
          </div>
        )}


      </div>

    </div>
  );
}
