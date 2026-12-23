
import { useState } from 'react'

import Topbar from './Topbar'
import ComingSoon from './ComingSoon'

function Dashboard({ user, handleLogout }) {
  const [activePage, setActivePage] = useState('RFPs')

  return (
    <div className="app-layout">
      <Topbar
        user={user}
        activePage={activePage}
        setActivePage={setActivePage}
        handleLogout={handleLogout}
      />

      <main className="dashboard-content">
        {activePage === 'RFPs' && (
          <section>
            <h1>RFPs</h1>
            <p>Welcome, {user.name}.</p>
            <p>Your RFP workspace is ready.</p>
          </section>
        )}

        {activePage === 'Brain' && (
          <ComingSoon title="Brain" />
        )}

        {activePage === 'Files' && (
          <ComingSoon title="Files" />
        )}
      </main>
    </div>
  )
}

export default Dashboard
