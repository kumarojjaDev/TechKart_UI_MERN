import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword, getProfile, updateProfile } from "../services/api";
import Loader from "../Components/Loader";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: ""
  });
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Password Change State
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);

  // Profile Update State
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await getProfile();
      setUser(response.data);
    } catch (error) {
      console.error("Failed to fetch profile", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage("");
    setProfileError("");
    setIsProfileUpdating(true);

    try {
      await updateProfile({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone
      });
      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      setProfileError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (!oldPassword || !newPassword) {
      setPasswordError("Both fields are required.");
      return;
    }

    setIsPasswordLoading(true);

    try {
      await changePassword(user.email, oldPassword, newPassword);
      setPasswordMessage("Password updated successfully.");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Failed to update password.");
    } finally {
      setIsPasswordLoading(false);
    }
  };

  if (loadingProfile) return <div className="page"><Loader /></div>;

  return (
    <div className="page profile-page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          &larr; Home
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/my-orders')}>
          My Orders
        </button>
      </div>

      <div className="card" style={{ maxWidth: '700px', margin: '0 auto', background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', border: '1px solid var(--glass-border)', padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
        <h2 style={{ textAlign: 'center' }}>My Profile</h2>

        {/* General Information Form */}
        <form onSubmit={handleProfileUpdate} className="form" style={{ maxWidth: '100%' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="form-label">First Name</label>
              <input
                type="text"
                className="form-input"
                value={user.firstName || ""}
                onChange={(e) => setUser({ ...user, firstName: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Last Name</label>
              <input
                type="text"
                className="form-input"
                value={user.lastName || ""}
                onChange={(e) => setUser({ ...user, lastName: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={user.phone || ""}
              onChange={(e) => setUser({ ...user, phone: e.target.value })}
            />
          </div>

          <div style={{ marginTop: '1rem' }}>
            <label className="form-label">Email (Cannot be changed)</label>
            <input
              type="email"
              className="form-input"
              value={user.email}
              disabled
              style={{ backgroundColor: 'rgba(239, 246, 255, 0.5)', cursor: 'not-allowed', color: 'var(--text-muted)' }}
            />
          </div>

          {profileMessage && <p className="success-text" style={{ textAlign: 'center', marginTop: '1rem' }}>{profileMessage}</p>}
          {profileError && <p className="error-text" style={{ textAlign: 'center', marginTop: '1rem' }}>{profileError}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem' }} disabled={isProfileUpdating}>
            {isProfileUpdating ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <hr style={{ margin: '3rem 0', borderColor: '#e2e8f0' }} />

        {/* Password Section Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.3rem' }}>Security</h3>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            style={{ fontSize: '0.9rem' }}
          >
            {showPasswordSection ? "Cancel" : "Change Password"}
          </button>
        </div>

        {/* Collapsible Change Password Form */}
        {showPasswordSection && (
          <form onSubmit={handleChangePassword} className="form" style={{ maxWidth: '100%', background: 'rgba(255, 255, 255, 0.05)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  if (passwordError) setPasswordError("");
                }}
                disabled={isPasswordLoading}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordError) setPasswordError("");
                }}
                disabled={isPasswordLoading}
              />
            </div>

            {passwordMessage && <p className="success-text">{passwordMessage}</p>}
            {passwordError && <p className="error-text">{passwordError}</p>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isPasswordLoading}>
              {isPasswordLoading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
