import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';

// Layout Components
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';

// Page Components
import LandingPage from './pages/LandingPage.jsx';
import LoginForm from './pages/LoginForm.jsx';
import RegisterForm from './pages/RegisterForm.jsx';
import ListingWizard from './components/features/listings/ListingWizard.jsx';
import Listing from './pages/Listing.jsx';
import Userinfo from './components/features/user/userInfo.jsx';
import AuctionHistory from './pages/AuctionHistory.jsx';
import ListingHistory from './pages/ListingHistory.jsx';
import PaymentData from './pages/PaymentData.jsx';
import Imprint from './pages/Imprint.jsx';
import PictureGuide from './pages/PictureGuide.jsx';
import AuctionSettings from './pages/AuctionSettings.jsx';
import Faq from './pages/Faq.jsx';
import ReviewListings from './pages/ReviewListings.jsx';
import RejectedListings from './pages/RejectedListings.jsx';


function App() {
    return (
        <Router>
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Header />
                
                <Box component="main" sx={{ flexGrow: 1 }}>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/listings" element={<div>Listings Page - Coming Soon</div>} />
                        <Route path="/login" element={<LoginForm />} />
                        <Route path="/register" element={<RegisterForm />} />
                        <Route path="/sell" element={<ListingWizard />} />
                        <Route path="/faq" element={<Faq />} />
                        <Route path="/auction-history" element={<AuctionHistory />} />
                        <Route path="/listing/:id" element={<Listing />} />
                        
                        <Route path="/listing-history" element={<ListingHistory />} />
                        <Route path="/payment-data" element={<PaymentData />} />
                        <Route path="/review-listings" element={<ReviewListings />} />
                        <Route path="/rejected-listings" element={<RejectedListings />} />
                        {/* Legacy routes for backward compatibility */}
                        <Route path="/LoginForm" element={<LoginForm />} />
                        <Route path="/RegisterForm" element={<RegisterForm />} />
                        <Route path="/ListingWizard" element={<ListingWizard />} />
                        <Route path="/user-info" element={<Userinfo />} />

                        {/* Footer */}
                        <Route path="/Imprint" element={<Imprint />} />
                        <Route path="/PictureGuide" element={<PictureGuide />} />
                        <Route path="/AuctionSettings" element={<AuctionSettings />} />
                        {/* 404 Not Found */}
                        <Route path="*" element={<div>404 - Page Not Found</div>} />
                    </Routes>
                </Box>
                
                <Footer />
            </Box>
        </Router>
    );
}

export default App;