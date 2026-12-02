import { useEffect, useState } from 'react';

export default function Navbar({
  watchlistCount,
  onOpenWatchlist,
  user,
  onOpenAuth,
  onOpenTickets,
  onLogout,
  onOpenAdmin,
}) {
  const [shadow, setShadow] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShadow(window.scrollY > 20);
      setMenuOpen(false);
      setProfileOpen(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={shadow ? 'shadow' : ''}>
      <a href="#home" className="logo">
        <i className="bx bx-camera-movie"></i>CineWave
      </a>

      <ul className={`navbar ${menuOpen ? 'active' : ''}`}>
        <li><a href="#home" className="home-active" onClick={() => setMenuOpen(false)}>Home</a></li>
        <li><a href="#movies" onClick={() => setMenuOpen(false)}>Movies</a></li>
        <li><a href="#coming" onClick={() => setMenuOpen(false)}>Coming Soon</a></li>
        <li><a href="#newsletter" onClick={() => setMenuOpen(false)}>Newsletter</a></li>
      </ul>

      <div className="nav-actions">
        <button className="watchlist-pill" onClick={onOpenWatchlist} title="Watchlist">
          <i className="bx bxs-heart"></i>
          <span>{watchlistCount}</span>
        </button>

        {user ? (
          <div className="profile-menu-wrapper">
            <button
              className="profile-avatar-btn"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setMenuOpen(false);
              }}
              title={user.name}
            >
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-header">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onOpenTickets();
                  }}
                >
                  <i className="bx bxs-coupon"></i> My Tickets
                </button>

                {user.role === 'admin' && (
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenAdmin();
                    }}
                  >
                    <i className="bx bx-cog"></i> Admin Panel
                  </button>
                )}

                <button
                  className="danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                >
                  <i className="bx bx-log-out"></i> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn nav-signin-btn" onClick={onOpenAuth}>
            Sign In
          </button>
        )}

        <div
          className={`bx ${menuOpen ? 'bx-x' : 'bx-menu'}`}
          id="menu-icon"
          onClick={() => {
            setMenuOpen(!menuOpen);
            setProfileOpen(false);
          }}
        ></div>
      </div>
    </header>
  );
}