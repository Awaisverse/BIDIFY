import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import CNICVerification from './pages/CNICVerification'
import AdminVerification from './pages/AdminVerification'
import Notifications from './pages/Notifications'
import Auctions from './pages/Auctions'
import AuctionDetail from './pages/AuctionDetail'
import CreateAuction from './pages/CreateAuction'
import BuyNow from './pages/BuyNow'
import CreateReview from './pages/CreateReview'
import SellerReviews from './pages/SellerReviews'
import NotificationBell from './components/NotificationBell'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh' }}>
          <nav style={{ padding: '1rem 2rem', backgroundColor: '#f5f5f5', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <a href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none', color: '#1976d2' }}>
                BIDIFY
              </a>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <a href="/auctions" style={{ textDecoration: 'none', color: '#333' }}>Auctions</a>
              <NotificationBell />
            </div>
          </nav>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/edit" element={<EditProfile />} />
            <Route path="/verify" element={<CNICVerification />} />
            <Route path="/admin/verifications" element={<AdminVerification />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/auctions" element={<Auctions />} />
            <Route path="/auctions/create" element={<CreateAuction />} />
            <Route path="/auctions/:id" element={<AuctionDetail />} />
            <Route path="/auctions/:id/buy-now" element={<BuyNow />} />
            <Route path="/auctions/:id/review" element={<CreateReview />} />
            <Route path="/seller/:sellerId/reviews" element={<SellerReviews />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

