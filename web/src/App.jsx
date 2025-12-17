import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import CNICVerification from './pages/CNICVerification'
import AdminVerification from './pages/AdminVerification'
import Auctions from './pages/Auctions'
import AuctionDetail from './pages/AuctionDetail'
import CreateAuction from './pages/CreateAuction'
import BuyNow from './pages/BuyNow'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/verify" element={<CNICVerification />} />
          <Route path="/admin/verifications" element={<AdminVerification />} />
          <Route path="/auctions" element={<Auctions />} />
          <Route path="/auctions/create" element={<CreateAuction />} />
          <Route path="/auctions/:id" element={<AuctionDetail />} />
          <Route path="/auctions/:id/buy-now" element={<BuyNow />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App

