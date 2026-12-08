import { Outlet } from 'react-router-dom'
import { PlayerProvider } from '../context/PlayerProvider'
import Header from './Header'
import Player from './Player'
import Sidebar from './Sidebar'

function AppLayout() {
  return (
    <PlayerProvider>
      <div className="h-screen flex flex-col bg-zinc-950 text-white">
        <div className="flex-1 flex overflow-hidden">
          <Sidebar />

          <main className="flex-1 bg-zinc-950 overflow-y-auto">
            <Header />
            <div className="p-4 md:p-6">
              <Outlet />
            </div>
          </main>
        </div>

        <Player />
      </div>
    </PlayerProvider>
  )
}

export default AppLayout
