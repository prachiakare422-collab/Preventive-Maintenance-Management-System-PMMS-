import React, { useState, useEffect } from 'react';
import { 
  User, Shield, Palette, Bell, Building, Users, Save, Upload, ToggleLeft, ToggleRight, 
  Search, X, Trash2, Plus, Check, Terminal, Database, Key, Copy, Download, RefreshCw 
} from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [backupStatus, setBackupStatus] = useState(null);
  const fileInputRef = React.useRef(null);
  
  const [settings, setSettings] = useState({
    profile: { fullName: '', email: '' },
    security: { twoFactor: false, twoFactorMethod: 'authenticator', sessionTimeout: '30m', loginAlerts: true, whitelistedIps: [], passwordExpiry: '90d', requireComplexPasswords: true, failedLoginLockout: 5 },
    appearance: { darkMode: true, layout: 'Comfortable', accentColor: '#8b5cf6', reducedMotion: false },
    notifications: { emailNotifications: true, auditReminders: true, taskAlerts: true, slackWebhook: '', dailyDigest: false, smsAlerts: false },
    organization: { companyName: '', timeZone: '', locations: [], departments: [], currency: 'USD', dataRetention: '1 year', ssoEnabled: false, ssoProvider: 'Azure AD' },
    developer: { apiKey: 'pmms_live_9a8b7c6d5e4f3g2h1', webhookUrl: '', apiUsageLimit: 10000 }
  });

  const [users, setUsers] = useState([]);
  const [newLocation, setNewLocation] = useState('');
  const [newIp, setNewIp] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Viewer' });
  const [showAddUser, setShowAddUser] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, usersRes] = await Promise.all([
          fetch('http://localhost:5000/api/settings'),
          fetch('http://localhost:5000/api/users')
        ]);
        
        const settingsData = await settingsRes.json();
        const usersData = await usersRes.json();
        
        if (settingsData && !settingsData.error) {
          setSettings(prev => ({ ...prev, ...settingsData }));
          applyAppearance(settingsData.appearance);
        }
        if (usersData && !usersData.error) {
          setUsers(usersData);
        }
      } catch (err) {
        console.error('Error fetching settings/users:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const applyAppearance = (appearanceSettings) => {
    if (!appearanceSettings) return;
    document.body.className = appearanceSettings.darkMode ? 'dark-theme' : 'light-theme';
    if (appearanceSettings.accentColor) {
      document.documentElement.style.setProperty('--accent-primary', appearanceSettings.accentColor);
    }
    if (appearanceSettings.reducedMotion) {
      document.documentElement.style.setProperty('--transition-fast', '0s');
      document.documentElement.style.setProperty('--transition-normal', '0s');
    } else {
      document.documentElement.style.removeProperty('--transition-fast');
      document.documentElement.style.removeProperty('--transition-normal');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('http://localhost:5000/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      applyAppearance(settings.appearance);
      setTimeout(() => setSaving(false), 500);
    } catch (err) {
      console.error('Error saving settings:', err);
      setSaving(false);
    }
  };

  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email) return;
    try {
      const res = await fetch('http://localhost:5000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const createdUser = await res.json();
      setUsers([...users, createdUser]);
      setNewUser({ name: '', email: '', role: 'Viewer' });
      setShowAddUser(false);
    } catch (err) {
      console.error('Error adding user:', err);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/users/${id}`, { method: 'DELETE' });
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(settings.developer?.apiKey || '');
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const regenerateApiKey = () => {
    const newKey = 'pmms_live_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    updateDeveloper('apiKey', newKey);
  };

  const initiateBackup = () => {
    setBackupStatus('generating');
    setTimeout(() => {
      setBackupStatus('complete');
      setTimeout(() => setBackupStatus(null), 3000);
    }, 2500);
  };

  const updateProfile = (field, value) => setSettings(prev => ({ ...prev, profile: { ...prev.profile, [field]: value } }));
  const updateSecurity = (field, value) => setSettings(prev => ({ ...prev, security: { ...prev.security, [field]: value } }));
  const updateAppearance = (field, value) => {
    const newAppearance = { ...settings.appearance, [field]: value };
    setSettings(prev => ({ ...prev, appearance: newAppearance }));
    applyAppearance(newAppearance);
  };
  const updateNotifications = (field, value) => setSettings(prev => ({ ...prev, notifications: { ...prev.notifications, [field]: value } }));
  const updateOrganization = (field, value) => setSettings(prev => ({ ...prev, organization: { ...prev.organization, [field]: value } }));
  const updateDeveloper = (field, value) => setSettings(prev => ({ ...prev, developer: { ...prev.developer, [field]: value } }));

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfile('photo', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTagAdd = (e, value, setter, field, groupUpdateFn, existingTags) => {
    if (e.key === 'Enter' && value.trim()) {
      groupUpdateFn(field, [...(existingTags || []), value.trim()]);
      setter('');
    }
  };

  const handleTagRemove = (idx, field, groupUpdateFn, existingTags) => {
    const newTags = [...(existingTags || [])];
    newTags.splice(idx, 1);
    groupUpdateFn(field, newTags);
  };

  if (loading) return <div className="settings-container"><p style={{padding: '40px', color: 'var(--text-muted)'}}>Loading settings...</p></div>;

  const accentColors = ['#8b5cf6', '#3b82f6', '#10b981', '#f97316', '#ef4444'];

  return (
    <div className="settings-container">
      <div className="settings-sidebar">
        <h3 className="settings-title">System Settings</h3>
        <nav className="settings-nav">
          <button className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <User size={18} /> Profile
          </button>
          <button className={`nav-btn ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>
            <Shield size={18} /> Security
          </button>
          <button className={`nav-btn ${activeTab === 'appearance' ? 'active' : ''}`} onClick={() => setActiveTab('appearance')}>
            <Palette size={18} /> Appearance
          </button>
          <button className={`nav-btn ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => setActiveTab('notifications')}>
            <Bell size={18} /> Notifications
          </button>
          <button className={`nav-btn ${activeTab === 'organization' ? 'active' : ''}`} onClick={() => setActiveTab('organization')}>
            <Building size={18} /> Organization
          </button>
          <button className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <Users size={18} /> User Management
          </button>
          
          <div style={{ margin: '15px 0', height: '1px', background: 'var(--glass-border)' }}></div>
          <h4 style={{ margin: '0 0 10px 10px', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Advanced</h4>
          
          <button className={`nav-btn ${activeTab === 'developer' ? 'active' : ''}`} onClick={() => setActiveTab('developer')}>
            <Terminal size={18} /> Developer / API
          </button>
          <button className={`nav-btn ${activeTab === 'data' ? 'active' : ''}`} onClick={() => setActiveTab('data')}>
            <Database size={18} /> Data Management
          </button>
        </nav>
      </div>

      <div className="settings-content">
        {activeTab === 'profile' && (
          <div className="settings-panel">
            <h2>Profile Settings</h2>
            <p className="settings-desc">Manage your account details and profile photo.</p>
            
            <div className="profile-photo-section">
              {settings.profile?.photo ? (
                <img src={settings.profile.photo} alt="Profile" className="photo-circle" style={{ objectFit: 'cover' }} />
              ) : (
                <div className="photo-circle">{(settings.profile?.fullName || 'RK').substring(0,2).toUpperCase()}</div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handlePhotoUpload} 
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={16} /> Upload Photo
                </button>
                {settings.profile?.photo && (
                  <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger-subtle)' }} onClick={() => updateProfile('photo', null)}>
                    <Trash2 size={16} /> Remove
                  </button>
                )}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={settings.profile?.fullName || ''} onChange={e => updateProfile('fullName', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={settings.profile?.email || ''} onChange={e => updateProfile('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <input type="text" value="System Administrator" disabled style={{ opacity: 0.7 }} />
              </div>
            </div>
            
            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="settings-panel">
            <h2>Security Settings</h2>
            <p className="settings-desc">Protect your account, configure SSO, and review login activity.</p>
            
            <div className="security-card">
              <div className="security-info">
                <h4>Single Sign-On (SSO) Enterprise</h4>
                <p>Allow users to log in using corporate credentials via SAML/OAuth.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateOrganization('ssoEnabled', !settings.organization?.ssoEnabled)}>
                {settings.organization?.ssoEnabled ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            {settings.organization?.ssoEnabled && (
              <div className="form-grid mb-20" style={{ marginBottom: '20px', padding: '15px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '8px' }}>
                <div className="form-group">
                  <label>Identity Provider (IdP)</label>
                  <select value={settings.organization?.ssoProvider || 'Azure AD'} onChange={e => updateOrganization('ssoProvider', e.target.value)}>
                    <option value="Azure AD">Microsoft Azure AD</option>
                    <option value="Okta">Okta</option>
                    <option value="Google Workspace">Google Workspace</option>
                    <option value="Auth0">Auth0</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>SAML Metadata URL</label>
                  <input type="text" placeholder="https://..." />
                </div>
              </div>
            )}

            <div className="security-card">
              <div className="security-info">
                <h4>Two-Factor Authentication (2FA)</h4>
                <p>Add an extra layer of security to your account.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateSecurity('twoFactor', !settings.security?.twoFactor)}>
                {settings.security?.twoFactor ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            {settings.security?.twoFactor && (
              <div className="form-grid mb-20" style={{ marginBottom: '20px', padding: '15px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '8px' }}>
                <div className="form-group">
                  <label>Primary 2FA Method</label>
                  <select value={settings.security?.twoFactorMethod || 'authenticator'} onChange={e => updateSecurity('twoFactorMethod', e.target.value)}>
                    <option value="authenticator">Authenticator App (TOTP)</option>
                    <option value="sms">SMS Text Message</option>
                    <option value="email">Email Verification</option>
                    <option value="hardware">Hardware Key (YubiKey)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="security-card">
              <div className="security-info">
                <h4>New Login Alerts</h4>
                <p>Get notified when someone logs in from an unrecognized device.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateSecurity('loginAlerts', !settings.security?.loginAlerts)}>
                {settings.security?.loginAlerts ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            <div className="security-card">
              <div className="security-info">
                <h4>Enforce Complex Passwords</h4>
                <p>Require minimum 12 characters, numbers, and special symbols.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateSecurity('requireComplexPasswords', !settings.security?.requireComplexPasswords)}>
                {settings.security?.requireComplexPasswords ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            <div className="form-grid mt-20">
              <div className="form-group">
                <label>Session Timeout</label>
                <select value={settings.security?.sessionTimeout || '30m'} onChange={e => updateSecurity('sessionTimeout', e.target.value)}>
                  <option value="15m">15 Minutes</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="never">Never</option>
                </select>
              </div>
              <div className="form-group">
                <label>Password Expiry</label>
                <select value={settings.security?.passwordExpiry || '90d'} onChange={e => updateSecurity('passwordExpiry', e.target.value)}>
                  <option value="30d">Every 30 Days</option>
                  <option value="60d">Every 60 Days</option>
                  <option value="90d">Every 90 Days</option>
                  <option value="never">Never Expire</option>
                </select>
              </div>
              <div className="form-group">
                <label>Failed Login Lockout</label>
                <select value={settings.security?.failedLoginLockout || 5} onChange={e => updateSecurity('failedLoginLockout', parseInt(e.target.value))}>
                  <option value={3}>After 3 attempts</option>
                  <option value={5}>After 5 attempts</option>
                  <option value={10}>After 10 attempts</option>
                  <option value={0}>Disabled</option>
                </select>
              </div>
            </div>

            <div className="form-group mt-20">
              <label>Whitelisted IP Addresses</label>
              <div className="tags-input">
                {settings.security?.whitelistedIps?.map((ip, idx) => (
                  <span className="tag" key={idx}>{ip} <X size={14} onClick={() => handleTagRemove(idx, 'whitelistedIps', updateSecurity, settings.security?.whitelistedIps)} /></span>
                ))}
                <input 
                  type="text" 
                  placeholder="Enter IP & press Enter..." 
                  value={newIp}
                  onChange={e => setNewIp(e.target.value)}
                  onKeyDown={e => handleTagAdd(e, newIp, setNewIp, 'whitelistedIps', updateSecurity, settings.security?.whitelistedIps)}
                />
              </div>
            </div>
            
            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Security Policies'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="settings-panel">
            <h2>Appearance</h2>
            <p className="settings-desc">Customize the look and feel of your dashboard.</p>
            
            <div className="security-card">
              <div className="security-info">
                <h4>Dark Mode</h4>
                <p>Switch between light and dark themes.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateAppearance('darkMode', !settings.appearance?.darkMode)}>
                {settings.appearance?.darkMode ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            <div className="security-card">
              <div className="security-info">
                <h4>Reduced Motion</h4>
                <p>Disable animations for a simpler, faster experience.</p>
              </div>
              <button className="toggle-btn" onClick={() => updateAppearance('reducedMotion', !settings.appearance?.reducedMotion)}>
                {settings.appearance?.reducedMotion ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
              </button>
            </div>

            <div className="form-group mt-20">
              <label>Accent Color</label>
              <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                {accentColors.map(color => (
                  <button
                    key={color}
                    onClick={() => updateAppearance('accentColor', color)}
                    style={{
                      width: '36px', height: '36px', borderRadius: '50%', background: color, border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: settings.appearance?.accentColor === color ? `0 0 0 3px var(--bg-primary), 0 0 0 5px ${color}` : 'none'
                    }}
                  >
                    {settings.appearance?.accentColor === color && <Check size={18} color="white" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group mt-20" style={{ width: '50%' }}>
              <label>Dashboard Layout</label>
              <select value={settings.appearance?.layout || 'Comfortable'} onChange={e => updateAppearance('layout', e.target.value)}>
                <option value="Compact">Compact</option>
                <option value="Comfortable">Comfortable</option>
                <option value="Spacious">Spacious</option>
              </select>
            </div>

            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Appearance'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="settings-panel">
            <h2>Notification Preferences</h2>
            <p className="settings-desc">Control what alerts you receive and how.</p>
            
            <div className="notification-list">
              <div className="security-card">
                <div className="security-info">
                  <h4>Email Notifications</h4>
                  <p>Receive daily summaries and critical alerts via email.</p>
                </div>
                <button className="toggle-btn" onClick={() => updateNotifications('emailNotifications', !settings.notifications?.emailNotifications)}>
                  {settings.notifications?.emailNotifications ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
                </button>
              </div>

              <div className="security-card">
                <div className="security-info">
                  <h4>Audit Reminders</h4>
                  <p>Get notified 7 days before an audit is due.</p>
                </div>
                <button className="toggle-btn" onClick={() => updateNotifications('auditReminders', !settings.notifications?.auditReminders)}>
                  {settings.notifications?.auditReminders ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
                </button>
              </div>

              <div className="security-card">
                <div className="security-info">
                  <h4>Daily Digest Report</h4>
                  <p>Receive a morning email with the day's tasks.</p>
                </div>
                <button className="toggle-btn" onClick={() => updateNotifications('dailyDigest', !settings.notifications?.dailyDigest)}>
                  {settings.notifications?.dailyDigest ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
                </button>
              </div>

              <div className="security-card">
                <div className="security-info">
                  <h4>Critical SMS Alerts</h4>
                  <p>Text message notifications for priority-critical equipment failures.</p>
                </div>
                <button className="toggle-btn" onClick={() => updateNotifications('smsAlerts', !settings.notifications?.smsAlerts)}>
                  {settings.notifications?.smsAlerts ? <ToggleRight size={36} color="#10b981" /> : <ToggleLeft size={36} color="#64748b" />}
                </button>
              </div>
            </div>

            <div className="form-group mt-20">
              <label>Slack Webhook URL (Optional)</label>
              <input type="text" placeholder="https://hooks.slack.com/services/..." value={settings.notifications?.slackWebhook || ''} onChange={e => updateNotifications('slackWebhook', e.target.value)} />
            </div>

            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Notification Config'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'organization' && (
          <div className="settings-panel">
            <h2>Organization Settings</h2>
            <p className="settings-desc">Manage company-wide settings (Admin Only).</p>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Company Name</label>
                <input type="text" value={settings.organization?.companyName || ''} onChange={e => updateOrganization('companyName', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Time Zone</label>
                <select value={settings.organization?.timeZone || ''} onChange={e => updateOrganization('timeZone', e.target.value)}>
                  <option value="UTC+00:00 (London)">UTC+00:00 (London)</option>
                  <option value="UTC-05:00 (New York)">UTC-05:00 (New York)</option>
                  <option value="UTC+05:30 (India Standard Time)">UTC+05:30 (India Standard Time)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Default Currency</label>
                <select value={settings.organization?.currency || 'USD'} onChange={e => updateOrganization('currency', e.target.value)}>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Data Retention Policy</label>
                <select value={settings.organization?.dataRetention || '1 year'} onChange={e => updateOrganization('dataRetention', e.target.value)}>
                  <option value="90 days">90 Days</option>
                  <option value="1 year">1 Year</option>
                  <option value="5 years">5 Years</option>
                  <option value="infinite">Infinite (Keep Forever)</option>
                </select>
              </div>
            </div>
            
            <div className="form-group mt-20">
              <label>Business Locations</label>
              <div className="tags-input">
                {settings.organization?.locations?.map((loc, idx) => (
                  <span className="tag" key={idx}>{loc} <X size={14} onClick={() => handleTagRemove(idx, 'locations', updateOrganization, settings.organization?.locations)} /></span>
                ))}
                <input 
                  type="text" 
                  placeholder="Type & press Enter to add location..." 
                  value={newLocation}
                  onChange={e => setNewLocation(e.target.value)}
                  onKeyDown={e => handleTagAdd(e, newLocation, setNewLocation, 'locations', updateOrganization, settings.organization?.locations)}
                />
              </div>
            </div>

            <div className="form-group mt-20">
              <label>Departments / Tags</label>
              <div className="tags-input">
                {settings.organization?.departments?.map((dept, idx) => (
                  <span className="tag" key={idx}>{dept} <X size={14} onClick={() => handleTagRemove(idx, 'departments', updateOrganization, settings.organization?.departments)} /></span>
                ))}
                <input 
                  type="text" 
                  placeholder="Type & press Enter to add department..." 
                  value={newDept}
                  onChange={e => setNewDept(e.target.value)}
                  onKeyDown={e => handleTagAdd(e, newDept, setNewDept, 'departments', updateOrganization, settings.organization?.departments)}
                />
              </div>
            </div>
            
            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Organization Details'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="settings-panel">
            <div className="flex-between">
              <h2>User Management</h2>
              <button className="btn btn-primary" onClick={() => setShowAddUser(!showAddUser)}>
                {showAddUser ? <X size={16} /> : <Plus size={16} />} {showAddUser ? 'Cancel' : 'Add User'}
              </button>
            </div>
            <p className="settings-desc">Manage roles, permissions, and team members.</p>
            
            {showAddUser && (
              <div className="security-card" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '15px'}}>
                <h4 style={{margin:0, color: 'var(--text-primary)'}}>Add New User</h4>
                <div className="form-grid" style={{width: '100%'}}>
                  <div className="form-group">
                    <input type="text" placeholder="Full Name" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <input type="email" placeholder="Email Address" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                      <option value="Admin">Admin</option>
                      <option value="Compliance Officer">Compliance Officer</option>
                      <option value="Technician">Technician</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary mt-10" onClick={handleAddUser}>Create User</button>
              </div>
            )}

            <div className="search-bar mt-20">
              <Search size={18} />
              <input type="text" placeholder="Search users by name or email..." />
            </div>

            <table className="data-table mt-20">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{textAlign: 'right'}}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <br/><small style={{color: 'var(--text-muted)'}}>{u.email || `${u.name.split(' ')[0].toLowerCase()}@techcorp.com`}</small>
                    </td>
                    <td>{u.role}</td>
                    <td>
                      <span className={`status-badge ${u.id % 3 === 0 ? 'offline' : 'operational'}`}>
                        {u.id % 3 === 0 ? 'Inactive' : 'Active'}
                      </span>
                    </td>
                    <td style={{textAlign: 'right'}}>
                      <button className="btn btn-danger" onClick={() => handleDeleteUser(u.id)}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{textAlign: 'center', color: 'var(--text-muted)', padding: '30px'}}>
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'developer' && (
          <div className="settings-panel">
            <h2>Developer & API</h2>
            <p className="settings-desc">Integrate PMMS with external systems and applications.</p>
            
            <div className="form-group">
              <label>Master API Key</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  readOnly 
                  value={settings.developer?.apiKey || ''} 
                  style={{ fontFamily: 'monospace', letterSpacing: '0.05em', color: 'var(--accent-primary)' }} 
                />
                <button className="btn btn-secondary" onClick={copyApiKey}>
                  {copiedKey ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
                </button>
                <button className="btn btn-secondary" onClick={regenerateApiKey} title="Regenerate Key">
                  <RefreshCw size={16} />
                </button>
              </div>
              <small style={{ color: 'var(--warning)', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Shield size={12} /> Keep this key secret. It provides full administrative access to the API.
              </small>
            </div>

            <div className="form-group mt-40">
              <label>Global Webhook URL</label>
              <input 
                type="url" 
                placeholder="https://your-server.com/webhook" 
                value={settings.developer?.webhookUrl || ''} 
                onChange={e => updateDeveloper('webhookUrl', e.target.value)} 
              />
              <small style={{ color: 'var(--text-muted)', marginTop: '5px' }}>
                We will send POST requests here when Assets fail or Work Orders are completed.
              </small>
            </div>

            <div className="security-card mt-40">
              <div className="security-info">
                <h4>API Rate Limiting</h4>
                <p>Current usage: <strong style={{ color: 'var(--accent-primary)' }}>1,432</strong> / {settings.developer?.apiUsageLimit} req/mo</p>
              </div>
              <div style={{ width: '150px' }}>
                <div className="progress-bar" style={{ height: '8px', background: 'var(--bg-primary)' }}>
                  <div className="progress-bar-fill orange" style={{ width: '14%' }}></div>
                </div>
              </div>
            </div>

            <div className="settings-action-row">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Developer Settings'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="settings-panel">
            <h2>Data Management</h2>
            <p className="settings-desc">Securely backup, export, and manage your system data.</p>
            
            <div className="security-card" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '15px' }}>
              <div className="security-info" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Database size={24} color="var(--accent-primary)" />
                <div>
                  <h4>Manual Database Backup</h4>
                  <p>Generate a complete snapshot of all assets, work orders, and history.</p>
                </div>
              </div>
              
              {backupStatus === 'generating' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--info)' }}>
                  <RefreshCw size={16} className="spin" /> Generating encrypted zip archive...
                </div>
              ) : backupStatus === 'complete' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--success)' }}>
                  <Check size={16} /> Backup complete. Downloading...
                </div>
              ) : (
                <button className="btn btn-primary" onClick={initiateBackup}>
                  <Download size={16} /> Generate & Download Backup
                </button>
              )}
            </div>

            <div className="security-card mt-20" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '15px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              <div className="security-info">
                <h4 style={{ color: 'var(--danger)' }}>Danger Zone: Factory Reset</h4>
                <p>Permanently delete all data and reset the system to factory defaults. This action cannot be undone.</p>
              </div>
              <button className="btn btn-danger">
                Initiate Factory Reset
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Settings;
