import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';

// Layout Components
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';

// Page Components
import LandingPage from './pages/LandingPage.jsx';
import ListingsPage from './pages/ListingsPage.jsx';
import LoginForm from './pages/LoginForm.jsx';
import RegisterForm from './pages/RegisterForm.jsx';
import ListingWizard from './components/features/listings/ListingWizard.jsx';
import Listing from './pages/Listing.jsx';
import Userinfo from './components/features/user/userInfo.jsx';
import AuctionHistory from './pages/AuctionHistory.jsx';
import ListingHistory from './pages/ListingHistory.jsx';
import Imprint from './pages/Imprint.jsx';
import PictureGuide from './pages/PictureGuide.jsx';
import AuctionSettings from './pages/AuctionSettings.jsx';
import Faq from './pages/Faq.jsx';
import ReviewListings from './pages/ReviewListings.jsx';
import RejectedListings from './pages/RejectedListings.jsx';
import StripeConnect from './pages/StripeConnect.jsx';
import CarPreview from './pages/CarPreview';
import Verify from './pages/Verify.jsx';
import TermsAndConditions from './pages/TermsAndConditions';


//Payment
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from './components/CheckoutForm.jsx';
import Payment from './pages/PaymentPage.jsx';

const stripePromise = loadStripe('pk_test_51RiFryPrv0gzLtIeZupjnzQnr4DGAuUpop9X97wrAXEg3P7QBUr6SlgT22u1XvfcrZfkgCSKB4qhTLfspXPn2RW000uif220P6', {
    locale: 'en', // Set the locale to English no matter the user's browser settings
}); 

function App() {
    return (
        <Router>
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Header />
                
                <Box component="main" sx={{ flexGrow: 1 }}>
                    <Elements stripe={stripePromise}>  {/* The <Elements> provider initializes Stripe.js and provides context for Stripe components like CardElement and useStripe(). */}
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/listings" element={<ListingsPage />} />
                        <Route path="/login" element={<LoginForm />} />
                        <Route path="/register" element={<RegisterForm />} />
                        <Route path="/sell" element={<ListingWizard />} />
                        <Route path="/faq" element={<Faq />} />
                        <Route path="/auction-history" element={<AuctionHistory />} />
                        <Route path="/listing/:id" element={<Listing />} />
                        <Route path="/car-preview/:carId" element={<CarPreview />} />
                        
                        <Route path="/listing-history" element={<ListingHistory />} />
                        <Route path="/review-listings" element={<ReviewListings />} />
                        <Route path="/rejected-listings" element={<RejectedListings />} />
                        <Route path="/stripe-connect" element={<StripeConnect />} />
                        <Route path="/payment" element={<Payment />} />
                        <Route path="/verify" element={<Verify />} />
                        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
      
                        {/* Legacy routes for backward compatibility */}
                        <Route path="/LoginForm" element={<LoginForm />} />
                        <Route path="/RegisterForm" element={<RegisterForm />} />
                        <Route path="/ListingWizard" element={<ListingWizard />} />
                        <Route path="/user-info" element={<Userinfo />} />
                        {/* Stripe */}
                        <Route path="/checkout" element={<CheckoutForm />} />
                        {/* Footer */}
                        <Route path="/Imprint" element={<Imprint />} />
                        <Route path="/PictureGuide" element={<PictureGuide />} />
                        <Route path="/AuctionSettings" element={<AuctionSettings />} />
                        {/* 404 Not Found */}
                        <Route path="*" element={<div>404 - Page Not Found</div>} />
                    </Routes>
                    </Elements>
                </Box>
                
                <Footer />
            </Box>
        </Router>
    );
}

export default App;