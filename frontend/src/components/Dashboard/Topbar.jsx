
function Topbar({ user, activePage, setActivePage, handleLogout }) {
  const pages = ['RFPs', 'Brain', 'Files']

  return (
    <header className="topbar">
      <div className="topbar-logo">
        Signal<span>78</span>
      </div>

      <nav className="main-nav">
        {pages.map((page) => (
          <button
            key={page}
            className={`nav-link ${
              activePage === page ? 'active' : ''
            }`}
            onClick={() => setActivePage(page)}
          >
            {page}
          </button>
        ))}
      </nav>

      <div className="user-section">
        <span className="user-name">{user.name}</span>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </header>
  )
}

export default Topbar
