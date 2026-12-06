import { Navigate, Route, Routes } from 'react-router-dom'
import { SessionProvider } from './context/SessionContext'
import Chat from './pages/Chat'
import Landing from './pages/Landing'
import Portfolio from './pages/Portfolio'

export default function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SessionProvider>
  )
}
