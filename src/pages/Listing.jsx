import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Box, Typography, Paper, Button, Divider, TextField, Tooltip } from "@mui/material";
import { Verified, Cancel } from "@mui/icons-material";
import { alpha } from '@mui/material/styles';
import SellerInfoCard from '../components/common/SellerInfoCard.jsx';

const fetchListingById = async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:5001/api/listings/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!response.ok) throw new Error("Failed to fetch listing");
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        console.error("API did not return JSON:", text);
        throw new Error("API did not return JSON");
    }
};


const Listing = () => {
    const { id } = useParams(); // route is like /listing/:id
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    //TODO: validate the token and its age instead of an user
    const [user, setUser] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('exteriorImages');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [descExpanded, setDescExpanded] = useState(false);
    const [bid, setBid] = useState('');
    const [bidFeedback, setBidFeedback] = useState("");

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setUser(null);
            return;
        }
        fetch("http://localhost:5001/api/me", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error("Invalid token");
                return res.json();
            })
            .then(data => {
                // Assuming the API returns an object with user id (e.g., data.id or data._id)
                setUser(data.user);
            })
            .catch(() => setUser(null));
    }, []);

    useEffect(() => {
        fetchListingById(id)
            .then(data => {
                setListing(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [id]);

    // Poll only the current bid every 5 seconds
    useEffect(() => {
        if (!id) return;
        const interval = setInterval(() => {
            fetchListingById(id)
                .then(data => {
                    setListing(prev => prev ? { ...prev, current_high_bid: data.current_high_bid } : data);
                })
                .catch(() => {});
        }, 5000);
        return () => clearInterval(interval);
    }, [id]);
    useEffect(() => {
        if (!bidFeedback) return;
        const timer = setTimeout(() => setBidFeedback(""), 5000);
        return () => clearTimeout(timer);
    }, [bidFeedback]);

    // Auto-select first available category when listing loads
    useEffect(() => {
        if (listing?.car) {
            const allCategories = ['exteriorImages', 'interiorImages', 'mechanicalImages', 'serviceDocuments', 'otherImages'];
            const firstAvailableCategory = allCategories.find(cat => 
                listing.car[cat] && listing.car[cat].length > 0
            );
            
            if (firstAvailableCategory && (!listing.car[selectedCategory] || listing.car[selectedCategory].length === 0)) {
                setSelectedCategory(firstAvailableCategory);
                setSelectedIndex(0);
            }
        }
    }, [listing, selectedCategory]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!listing) return <div>No listing found.</div>;

    if (user) {
        const seller_id = listing?.seller._id || listing?.seller?.id;
        var isSeller = null;
        if (seller_id === user._id || seller_id === user.id) {
            isSeller = true;
        }
    }
    const allImageCategories = [
        { key: 'exteriorImages', label: 'Exterior' },
        { key: 'interiorImages', label: 'Interior' },
        { key: 'mechanicalImages', label: 'Mechanical' },
        { key: 'serviceDocuments', label: 'Documents' },
        { key: 'otherImages', label: 'Other' }
    ];
    
    // Filter categories to only show those with images
    const imageCategories = allImageCategories.filter(cat => 
        listing.car?.[cat.key] && listing.car[cat.key].length > 0
    );
    
    // Auto-select first available category if current selection has no images
    const currentCategoryHasImages = listing.car?.[selectedCategory] && listing.car[selectedCategory].length > 0;
    const effectiveSelectedCategory = currentCategoryHasImages ? selectedCategory : (imageCategories[0]?.key || 'exteriorImages');
    
    const images = listing.car?.[effectiveSelectedCategory] || [];
    const companyColor = '#000'; // Replace with your actual company color
    const placeholderProfile = 'https://placehold.co/80x80?text=User';
    const seller = listing.seller || {};
    const handleBid = async () => {
        setBidFeedback("");
        if (!user) {
            setBidFeedback("You must be logged in to place a bid.");
            return;
        }
        if (!bid || isNaN(bid) || parseFloat(bid) <= 0) {
            setBidFeedback("Please enter a valid bid amount.");
            return;
        }
        try {
            const response = await fetch(`http://localhost:5001/api/listings/${id}/bid`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ bid: parseFloat(bid) })
            });
            if (!response.ok) {
                const errorData = await response.json();
                setBidFeedback(errorData.message || "Failed to place bid");
                setBid("");
                return;
            }
            const result = await response.json();
            setBidFeedback(`Bid placed successfully! New current bid is €${result.listing.current_high_bid}`);
            setBid("");
            setListing(prev => ({ ...prev, current_high_bid: result.listing.current_high_bid }));
        } catch (error) {
            setBidFeedback(`Error placing bid: ${error.message}`);
            setBid("");
        }
    }
    //Optionsarray to display options in two columns
    const optionsRaw = listing.car?.options;
    const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1);
    const optionsArray = Array.isArray(optionsRaw)
        ? optionsRaw.map(opt => capitalize(opt))
        : (typeof optionsRaw === 'string' 
            ? optionsRaw.split(',').map(opt => capitalize(opt.trim())).filter(Boolean)
            : []);
    const issuesAndWearRaw = listing.car?.issuesAndWear;
    const issuesAndWearArray = Array.isArray(issuesAndWearRaw)
        ? issuesAndWearRaw.map(opt => capitalize(opt))
        : (typeof issuesAndWearRaw === 'string'
            ? issuesAndWearRaw.split(',').map(opt => capitalize(opt.trim())).filter(Boolean)
            : []);
    //functionality to diynamically adjust description
    const descLimit = 180; // character limit
    const description = listing.car?.description || '';
    const shortDesc = description.length > descLimit && !descExpanded
        ? description.slice(0, descLimit) + '...'
        : description;


    return (
        <Box sx={{ width: '64vw', mx: 'auto' }}>
            {/* Title Section */}
            <Box sx={{ mb: 3, mt:2 }}>
                <Typography variant="h4" sx={{ color: "black", fontWeight: 700, textAlign: 'left' }}>
                    {listing.car?.make} {listing.car?.model} ({listing.car?.modelyear})
                </Typography>
                {isSeller && (
                    <Typography variant="subtitle1" sx={{ color: 'company.main', fontWeight: 500, mt: 1 }}>
                        You are the seller of this car.
                    </Typography>
                )}
            </Box>

            {/* Image + Bidding Section */}
            <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', mb: 4, width: '100%' }}>
                {/* Left: Images Section */}
                <Box sx={{ flex: 1, maxWidth: '85%',minWidth:'80%' }}>
                    <Paper elevation={3} sx={{ bgcolor: '#fff', borderRadius: 2, p: 3 }}>
                            {/* Main Image */}
                            {images.length > 0 ? (
                                <Box sx={{ 
                                    position: 'relative', 
                                    width: '100%',
                                    paddingTop: '62.5%' // 16:10 aspect ratio
                            }}>
                                <img
                                    src={images[selectedIndex] || 'https://placehold.co/400x300?text=No+Image'}
                                    alt={`Preview ${selectedIndex + 1}`}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                                {/* Navigation Bar */}
                                <Box sx={{
                                    position: 'absolute',
                                    bottom: 8,
                                    left: 0,
                                    right: 0,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: 1,
                                    borderRadius: 4,
                                    px: 2,
                                    py: 1
                                }}>
                                    <Button
                                        size="small"
                                        disabled={selectedIndex === 0}
                                        onClick={() => setSelectedIndex(i => Math.max(i - 1, 0))}
                                        sx={{ color: 'company.main' }}
                                    >
                                        ◀
                                    </Button>
                                    <Typography variant="body2" color="common.white" sx={{ mx: 1, background: 'rgba(0,0,0,0.5)', padding: '2px 4px', borderRadius: 2 }}>
                                        {selectedIndex + 1} / {images.length}
                                    </Typography>
                                    <Button
                                        size="small"
                                        disabled={selectedIndex === images.length - 1}
                                        onClick={() => setSelectedIndex(i => Math.min(i + 1, images.length - 1))}
                                        sx={{ color: 'company.main' }}
                                    >
                                        ▶
                                    </Button>
                                </Box>
                            </Box>
                            ) : (
                                <Box sx={{ 
                                    position: 'relative', 
                                    width: '100%',
                                    paddingTop: '62.5%' // 16:10 aspect ratio
                            }}>
                                <img
                                    src='https://placehold.co/400x300?text=No+Image+available+for+this+category'
                                    alt="No Image Available"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Box>
                            )}
                            {/* Preview Thumbnails */}
                            <Box sx={{ 
                                display: 'flex', 
                                gap: 1, 
                                mt: 1, 
                                overflowX: "auto", 
                                overflowY: "hidden",
                                maxWidth: "100%",
                                justifyContent: images.length <= 6 ? 'center' : 'flex-start',
                                pb: 1,
                                '&::-webkit-scrollbar': {
                                    height: '6px',
                                },
                                '&::-webkit-scrollbar-track': {
                                    background: '#f1f1f1',
                                    borderRadius: '3px',
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    background: '#888',
                                    borderRadius: '3px',
                                },
                                '&::-webkit-scrollbar-thumb:hover': {
                                    background: '#555',
                                },
                            }}>
                                {images.map((img, idx) => (
                                    <img
                                        key={idx}
                                        src={img}
                                        alt={`Thumbnail ${idx + 1}`}
                                        style={{
                                            width: 58,
                                            height: 58,
                                            objectFit: 'cover',
                                            borderRadius: 4,
                                            border: idx === selectedIndex ? '2px solid black' : '2px solid transparent',
                                            cursor: 'pointer',
                                            boxShadow: idx === selectedIndex ? '0 0 4px black' : undefined,
                                        }}
                                        onClick={() => setSelectedIndex(idx)}
                                    />
                                ))}
                            </Box>
                             <Box sx={{ gap: 2, mt: 2, mb:2 }}>
                                {imageCategories.map(cat => (
                                    <Button
                                        key={cat.key}
                                        variant={effectiveSelectedCategory === cat.key ? 'contained' : 'outlined'}
                                        color="primary"
                                        size="small"
                                        onClick={() => {
                                            setSelectedCategory(cat.key);
                                            setSelectedIndex(0);
                                        }}
                                        sx={{ textTransform: 'none', backgroundColor: effectiveSelectedCategory === cat.key ? alpha(companyColor, 0.1) : 'transparent', 
                                            color: effectiveSelectedCategory === cat.key ? companyColor : 'inherit', borderColor: effectiveSelectedCategory === cat.key ? alpha(companyColor,0.8) : 'transparent' }}
                                    >
                                        {cat.label} ({listing.car?.[cat.key]?.length || 0})
                                    </Button>
                                ))}
                            </Box>
                            </Paper>
                        </Box>

                        {/* Right: Bidding Section - Increased width to fill remaining space */}
                        <Box sx={{ flex: 1, minWidth: '300px' }}>
                            <Box sx={{ position: 'sticky', top: 20 }}>
                                {/* Bidding Section */}
                                <Paper elevation={2} sx={{ p: 3, mb: 3, bgcolor: '#F5F7FA' }}>
                                    <Typography variant="h6" sx={{ color: companyColor, fontWeight: 600, mb: 2 }}>
                                        Current Bid: €{listing.current_high_bid || listing.starting_bid || '0'}
                                    </Typography>
                                    <TextField
                                        label="Your Bid (€)"
                                        variant="outlined"
                                        size="small"
                                        value={bid}
                            onChange={e => {
                                        const val = e.target.value;
                                        if (/^\d*\.?\d*$/.test(val)) {
                                            setBid(val);
                                        }
                                    }}
                                    sx={{ mb: 2, width: '100%' }}
                                    inputProps={{ inputMode: 'decimal', pattern: '[0-9]*' }}
                                />
                                <Tooltip 
                                    title={!user ? "Please log in to place a bid" : ""}
                                    arrow
                                    placement="bottom"
                                >
                                    <span>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            sx={{ bgcolor: companyColor, width: '100%', py: 1.5 }}
                                            onClick={handleBid}
                                            disabled={!user || isSeller || !bid || isNaN(bid) || parseFloat(bid) <= 0}
                                        >
                                            Place Bid
                                        </Button>
                                    </span>
                                </Tooltip>
                                {bidFeedback && (
                                    <Typography variant="body2" sx={{ mt: 2, color: bidFeedback.includes('successfully') ? 'green' : 'red' }}>
                                        {bidFeedback}
                                    </Typography>
                                )}
                            </Paper>

                            {/* Seller Info */}
                            <SellerInfoCard 
                                seller={seller}
                                listing={listing}
                                profilePicture={seller.profile_picture? seller.profile_picture : placeholderProfile}
                            />
                            {/* Listing voting */}
                            <Box sx={{ mt: 2, mb: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                    Listing Votes: {listing.vote_count ?? 0}
                                </Typography>
                                {user ? (
                                    (() => {
                                        const currentVote = listing.voters
                                            ? listing.voters.find(v => String(v.user) === String(user._id) || String(v.user) === String(user.id))?.vote || 0
                                            : 0;
                                        // Hide voting buttons if user is the seller
                                        if (isSeller) {
                                            return (
                                            <Typography>
                                                You cannot vote on your own listing.
                                                        </Typography>
                                            );
                                        }
                                        return (
                                            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                                <Button
                                                    size="small"
                                                    onClick={async () => {
                                                        try {
                                                            let voteValue;
                                                            if (currentVote === 1) {
                                                                voteValue = 0;
                                                            } else {
                                                                voteValue = 1;
                                                            }
                                                            const res = await fetch(`http://localhost:5001/api/listings/${id}/vote`, {
                                                                method: "PUT",
                                                                headers: { "Content-Type": "application/json" },
                                                                body: JSON.stringify({
                                                                    vote: voteValue,
                                                                    userId: user._id || user.id
                                                                })
                                                            });
                                                            if (!res.ok) throw new Error((await res.json()).message);
                                                            const updatedListing = await res.json();
                                                            setListing(prev => ({
                                                                ...prev,
                                                                vote_count: updatedListing.vote_count,
                                                                voters: updatedListing.voters
                                                            }));
                                                        } catch (err) {
                                                            alert("Upvote error: " + err.message);
                                                        }
                                                    }}
                                                    sx={{
                                                        color: currentVote === 1 ? 'green' : 'gray',
                                                        minWidth: 32,
                                                        padding: 0,
                                                        '&:hover': {
                                                            bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                                                        }
                                                    }}
                                                >
                                                    ▲
                                                </Button>
                                                <Button
                                                    size="small"
                                                    onClick={async () => {
                                                        try {
                                                            let voteValue;
                                                            if (currentVote === -1) {
                                                                voteValue = 0;
                                                            } else {
                                                                voteValue = -1;
                                                            }
                                                            const res = await fetch(`http://localhost:5001/api/listings/${id}/vote`, {
                                                                method: "PUT",
                                                                headers: { "Content-Type": "application/json" },
                                                                body: JSON.stringify({
                                                                    vote: voteValue,
                                                                    userId: user._id || user.id
                                                                })
                                                            });
                                                            if (!res.ok) throw new Error((await res.json()).message);
                                                            const updatedListing = await res.json();
                                                            setListing(prev => ({
                                                                ...prev,
                                                                vote_count: updatedListing.vote_count,
                                                                voters: updatedListing.voters
                                                            }));
                                                        } catch (err) {
                                                            alert("Downvote error: " + err.message);
                                                        }
                                                    }}
                                                    sx={{
                                                        color: currentVote === -1 ? 'red' : 'gray',
                                                        minWidth: 32,
                                                        padding: 0,
                                                        '&:hover': {
                                                            bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                                                        }
                                                    }}
                                                >
                                                    ▼
                                                </Button>
                                            </Box>
                                        );
                                    })()
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        Please log in to vote on this listing.
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>
            </Box>

            {/* Bottom: Vehicle Details Section */}
            <Paper elevation={2} sx={{ p: 3, mb: 4, width: '100%' }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Vehicle Details
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 2, mb: 3 }}>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Make</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.make || 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Model</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.model || 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Year</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.modelyear || 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Power (HP)</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.power || 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Transmission</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.transmission ? capitalize(listing.car.transmission) : 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Kilometers</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.kilometers ? Number(listing.car.kilometers).toLocaleString('de-DE') : 'N/A'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">Fuel Type</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{listing.car?.fueltype ? capitalize(listing.car.fueltype) : 'N/A'}</Typography>
                    </Box>
                </Box>

                {/* Description */}
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Description
                </Typography>
                <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.6 }}>
                    {shortDesc}
                    {description.length > descLimit && !descExpanded && (
                        <Button
                            variant="text"
                            size="small"
                            sx={{ ml: 1, color: 'text.secondary', textTransform: 'none', p: 0, minWidth: 0 }}
                            onClick={() => setDescExpanded(true)}
                        >
                            Read more
                        </Button>
                    )}
                    {descExpanded && (
                        <Button
                            variant="text"
                            size="small"
                            sx={{ ml: 1, color: 'text.secondary', textTransform: 'none', p: 0, minWidth: 0 }}
                            onClick={() => setDescExpanded(false)}
                        >
                            Show less
                        </Button>
                    )}
                </Typography>

                {/* Options */}
                {optionsArray.length > 0 && (
                    <>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Features & Options
                        </Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 1 }}>
                            {optionsArray.map((opt, idx) => (
                                <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                                    • {opt}
                                </Typography>
                            ))}
                        </Box>
                    </>
                )}
                {/* Issues and Wear */}
                <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                        Issues and Wear
                    </Typography>
                    {issuesAndWearRaw ? (
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 1 }}>
                            {issuesAndWearArray.map((issue, idx) => (
                                <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                                    • {issue}
                                </Typography>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            User didn't provide issues and wear information.
                        </Typography>
                    )}
                </>
                {/* Maintenance History */}
                <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                        Maintenance History
                    </Typography>
                    {listing.car?.maintenanceHistory && listing.car.maintenanceHistory.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {listing.car.maintenanceHistory.map((maintenance, idx) => (
                                <Box key={idx} sx={{ p: 2, bgcolor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
                                        {new Date(maintenance.date).toLocaleDateString('de-DE')}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        {maintenance.description}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            User didn't provide maintenance history.
                        </Typography>
                    )}
                </>
            </Paper>

            {/* Bottom: Q&A Section */}
            <Paper elevation={2} sx={{ p: 3, mb: 4, width: '100%' }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    Questions & Answers
                </Typography>
                {listing.qa && listing.qa.length > 0 ? (
                    listing.qa
                    .sort((a, b) => (b.vote_count) - (a.vote_count))
                    .map((qa, idx) => {
                        const currentVote = user && qa.voters
                            ? qa.voters.find(v => String(v.user) === String(user._id) || String(v.user) === String(user.id))?.vote || 0
                            : 0;
                    
                        return (
                            <Box key={idx} sx={{ mb: 2 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                    {qa.question}
                                </Typography>
                                <Typography variant="caption" sx={{ ml: 2, color: "text.secondary" }}>
                                    Asked by{' '}
                                    <Tooltip
                                        title={
                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                                                <img
                                                    src={qa.question_user_ID?.profile_picture || 'https://placehold.co/60x60?text=User'}
                                                    alt={qa.question_user_ID?.username}
                                                    style={{
                                                        width: 60,
                                                        height: 60,
                                                        borderRadius: '50%',
                                                        objectFit: 'cover',
                                                        marginBottom: 8
                                                    }}
                                                />
                                                <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                                                    {qa.question_user_ID?.username}
                                                </Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                                    {qa.question_user_ID?.verified ? (
                                                        <>
                                                            <Verified sx={{ fontSize: 16, color: 'primary.main' }} />
                                                            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 500 }}>
                                                                Verified
                                                            </Typography>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Cancel sx={{ fontSize: 16, color: 'grey.500' }} />
                                                            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                                                                Not Verified
                                                            </Typography>
                                                        </>
                                                    )}
                                                </Box>
                                                <Typography variant="caption" sx={{ color: 'grey.800' }}>
                                                    Joined: {qa.question_user_ID?.joinDate ? new Date(qa.question_user_ID.joinDate).toLocaleDateString() : 'Unknown'}
                                                </Typography>
                                            </Box>
                                        }
                                        arrow
                                        placement="top"
                                        enterDelay={1000}
                                        enterNextDelay={1000}
                                        slotProps={{
                                            tooltip: {
                                                sx: {
                                                    bgcolor: 'white',
                                                    color: 'black',
                                                    boxShadow: 2,
                                                    border: '1px solid #ccc'
                                                }
                                            }
                                        }}
                                    >
                                        <Typography
                                            component="span"
                                            variant="caption"
                                            sx={{
                                                color: 'company.main',
                                                cursor: 'pointer',
                                                textDecoration: 'underline',
                                                '&:hover': {
                                                    color: 'primary.dark'
                                                }
                                            }}
                                        >
                                            {qa.question_user_ID?.username}
                                        </Typography>
                                    </Tooltip>
                                    {' '}on {new Date(qa.createdAt).toLocaleDateString()}
                                </Typography>
                                {/* upvote and downvote buttons */}
                                {/* // Users can upvote or downvote just once */}
                                
                                <Typography variant="body2" sx={{ ml: 2 }}>
                                    Votes: {qa.vote_count ?? 0}
                                    {user ? (
                                        <>
                                        {String(qa.question_user_ID?._id) === String(user._id || user.id) ? (
                                            <span style={{ marginLeft: 8, color: "gray" }}>You asked this question</span>
                                        ) : (
                                            
                                            <> 
                                            <Button
                                                size="small"
                                                onClick={async () => {
                                                    try {
                                                        let voteValue;
                                                        if (currentVote === 1) {
                                                            // User has already upvoted, remove the upvote (go neutral)
                                                            voteValue = 0;
                                                        } else {
                                                            // User has'nt upvoted (eithe neutral or downvoted), so upvote
                                                            voteValue = 1;
                                                        }

                                                        const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                                                            method: "PUT",
                                                            headers: { "Content-Type": "application/json" },
                                                            body: JSON.stringify({
                                                                vote: voteValue,
                                                                userId: user._id || user.id
                                                            })
                                                        });

                                                        if (!res.ok) throw new Error((await res.json()).message);
                                                        const updatedQa = await res.json();
                                                        setListing((prev) => {
                                                            const newQa = prev.qa.map((item) => {
                                                                if (item._id === qa._id) {
                                                                    // Preserve the original populated data, only update vote fields
                                                                    return {
                                                                        ...item, // Keep original data including populated question_user_ID
                                                                        vote_count: updatedQa.vote_count,
                                                                        voters: updatedQa.voters
                                                                    };
                                                                }
                                                                return item;
                                                            });
                                                            return { ...prev, qa: newQa };
                                                        });
                                                    } catch (err) {
                                                        alert("Upvote error: " + err.message);
                                                    }
                                                }}
                                                sx={{
                                                    marginLeft: 1,
                                                    minWidth: 32,
                                                    padding: 0,
                                                    color: currentVote === 1 ? 'green' : 'gray',
                                                    '&:hover': {
                                                        bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                                                    }
                                                }}
                                            >
                                                ▲
                                            </Button>
                                            <Button
                                                size="small"
                                                onClick={async () => {
                                                    try {
                                                        let voteValue;
                                                        if (currentVote === -1) {
                                                            // User already downvoted, remove the downvote (go to neutral)
                                                            voteValue = 0;
                                                        } else {
                                                            // User hasn't downvoted (either neutral or upvoted), so downvote
                                                            voteValue = -1;
                                                        }

                                                        const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                                                            method: "PUT",
                                                            headers: { "Content-Type": "application/json" },
                                                            body: JSON.stringify({
                                                                vote: voteValue,
                                                                userId: user._id || user.id
                                                            })
                                                        });

                                                        if (!res.ok) throw new Error((await res.json()).message);
                                                        const updatedQa = await res.json();
                                                        setListing((prev) => {
                                                                const newQa = prev.qa.map((item) => {
                                                                if (item._id === qa._id) {
                                                                    // Preserve the original populated data, only update vote fields
                                                                    return {
                                                                        ...item, // Keep original data including populated question_user_ID
                                                                        vote_count: updatedQa.vote_count,
                                                                        voters: updatedQa.voters
                                                                    };
                                                                }
                                                                return item;
                                                            });
                                                            return { ...prev, qa: newQa };
                                                        });
                                                    } catch (err) {
                                                        alert("Downvote error: " + err.message);
                                                    }
                                                }}
                                                sx={{
                                                    marginLeft: 1,
                                                    minWidth: 32,
                                                    padding: 0,
                                                    color: currentVote === -1 ? 'red' : 'gray',
                                                    '&:hover': {
                                                        bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                                                    }
                                                }}
                                            >
                                                ▼
                                            </Button>
                                            </>
                                        )}
                                        </>
                                    ) : null}
                                </Typography>

                                {qa.answer ? (
                                    <>
                                        <Typography variant="body2" sx={{ ml: 2 }}>
                                            {qa.answer}
                                        </Typography>
                                        <Typography variant="caption" sx={{ ml: 4, color: "text.secondary" }}>
                                            Answered by {listing.seller?.username} on {new Date(qa.answered_at).toLocaleDateString()}
                                        </Typography>
                                    </>
                                ) : isSeller === true ? (
                                    <Box sx={{ ml: 2 }}>
                                        <form
                                            onSubmit={async (e) => {
                                                e.preventDefault();
                                                const form = e.target;
                                                const answer = form.elements.answer.value.trim();
                                                if (!answer) return;
                                                try {
                                                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                                                        method: "PUT",
                                                        headers: {
                                                            "Content-Type": "application/json",
                                                        },
                                                        body: JSON.stringify({ answer }),
                                                    });
                                                    if (!res.ok) throw new Error("Failed to post answer");
                                                    setListing((prev) => {
                                                        const updatedQa = prev.qa.map((item, i) =>
                                                            i === idx ? { ...item, answer } : item
                                                        );
                                                        return { ...prev, qa: updatedQa };
                                                    });
                                                    form.reset();
                                                } catch (err) {
                                                    alert("Error posting answer: " + err.message);
                                                }
                                            }}
                                        >
                                            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                                                <input
                                                    name="answer"
                                                    type="text"
                                                    placeholder="Type your answer..."
                                                    style={{ flex: 1, padding: 8, borderRadius: 4, border: "1px solid company", fontSize: 16 }}
                                                    required
                                                />
                                                <Button type="submit" size="small" sx={{
                                                    bgcolor: 'background.main',
                                                    color: 'company.main',
                                                    textTransform: 'none',
                                                    fontWeight: 'bold',
                                                    fontSize: 16,
                                                    '&:hover': {
                                                        bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),

                                                    },
                                                }}>
                                                    Answer
                                                </Button>
                                            </Box>
                                        </form>
                                    </Box>
                                ) : (
                                    <Typography variant="body2" sx={{ ml: 2 }}>
                                        <em>No answer yet.</em>
                                    </Typography>
                                )}
                            </Box>
                        );
                    })
                ) : (
                    <Typography variant="body2">
                        No Q&amp;A yet, post your question.
                    </Typography>
                )}

                {/* Ask a Question Section */}
                <Divider sx={{ my: 3 }} />
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Ask a Question
                </Typography>
                {user ? (
                    !isSeller ? (
                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.target;
                                const question = form.elements.question.value.trim();
                                const userId = user._id || user.id;
                                const username = user.username
                                const payload = {
                                    question,
                                    question_user_ID: userId,
                                    question_user_name: username, // Use the username from the user object
                                };
                                if (!question) return;
                                try {
                                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                        },
                                        body: JSON.stringify(payload),
                                    });
                                    if (!res.ok) throw new Error("Failed to post question");
                                    // Fetch updated listing data
                                    const qaResponse = await fetch(`http://localhost:5001/api/listings/${id}/qa`);
                                    const qaData = await qaResponse.json();

                                    
                                    // Update only the Q&A section
                                    setListing(prev => ({
                                        ...prev,
                                        qa: qaData
                                    }));
                                    
                                    form.reset();
                                } catch (err) {
                                    alert("Error posting question: " + err.message);
                                }
                            }}
                        >
                            <Box sx={{ display: "flex", gap: 1 }}>
                                <input
                                    name="question"
                                    type="text"
                                    placeholder="Type your question..."
                                    style={{ flex: 1, padding: 8, borderRadius: 4, border: "1px solid #ccc", fontSize: 16 }}
                                    required
                                />
                                <Button type="submit" size="small" sx={{
                                    bgcolor: 'background.main',
                                    color: 'company.main',
                                    textTransform: 'none',
                                    fontWeight: 'bold',
                                    fontSize: 16,
                                    '&:hover': {
                                        bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),

                                    },
                                }}>
                                    Submit
                                </Button>
                            </Box>
                        </form>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            You cannot ask questions as the seller of this listing.
                        </Typography>
                    )
                ) : (
                    <Typography variant="body2" color="text.secondary">
                         Please{' '}
                        <Link 
                            to="/login" 
                            style={{ 
                                color: '#1976d2', 
                                textDecoration: 'none',
                                fontWeight: 500
                            }}
                        >
                            log in
                        </Link>
                        {' '}to ask a question and vote on answers.
                        </Typography>
                                    )}
                </Paper>
            </Box>
    );
};

export default Listing;