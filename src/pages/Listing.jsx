import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, Paper, Button, Divider, Avatar, TextField } from "@mui/material";
import { alpha } from '@mui/material/styles';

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
    // console.log("User:", user);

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

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!listing) return <div>No listing found.</div>;

    // Format price to EUR
    const formatPrice = (price) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    if (user) {
        const seller_id = listing.seller;
        var isSeller = null;
        if (seller_id === user._id || seller_id === user.id) {
            isSeller = true;
        }
    }
    const imageCategories = [
        { key: 'exteriorImages', label: 'Exterior' },
        { key: 'interiorImages', label: 'Interior' },
        { key: 'mechanicalImages', label: 'Mechanical' },
        { key: 'serviceDocuments', label: 'Documents' },
        { key: 'otherImages', label: 'Other' }
    ];
    const images = listing.car?.[selectedCategory] || [];
    const companyColor = '#000'; // Replace with your actual company color
    const placeholderProfile = 'https://placehold.co/80x80?text=User';
    const seller = listing.seller || {};
    const handleBid = async () => {
        if (!user) {
            alert("You must be logged in to place a bid.");
            return;
        }
        if (!bid || isNaN(bid) || parseFloat(bid) <= 0) {
            alert("Please enter a valid bid amount.");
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
                throw new Error(errorData.message || "Failed to place bid");
            }
            const result = await response.json();
            alert(`Bid placed successfully! New current bid is €${result.listing.current_high_bid}`);
            setBid('');
            setListing(prev => ({ ...prev, current_high_bid: result.listing.current_high_bid }));
        } catch (error) {
            alert(`Error placing bid: ${error.message}`);
            setBid(''); // <-- Optionally reset on error as well
        }
    }
    //Optionsarray to display options in two columns
    const optionsRaw = listing.car?.options;
    const optionsArray = Array.isArray(optionsRaw)
        ? optionsRaw
        : (typeof optionsRaw === 'string' ? optionsRaw.split(',').map(opt => opt.trim()).filter(Boolean) : []);    const half = Math.ceil(optionsArray.length / 2);
    const leftColumn = optionsArray.slice(0, half);
    const rightColumn = optionsArray.slice(half);
    //functionality to diynamically adjust description
    const descLimit = 180; // character limit
    const description = listing.car?.description || '';
    const shortDesc = description.length > descLimit && !descExpanded
        ? description.slice(0, descLimit) + '...'
        : description;


    return (
        <div className="listing-details">
            <Paper elevation={3} sx={{ p: 3, maxWidth: "75%", margin: "40px auto", bgcolor: '#fff' }}>
                 {/* Title */}
                <Typography variant="h5" sx={{ color: "company.main", fontWeight: 700, mb: 2 }}>
                    {listing.car?.make} {listing.car?.model} ({listing.car?.modelyear})
                </Typography>
                <Box sx={{ display: 'flex', gap: 4, maxWidth: "75%", minWidth: "75%" }}>
                    {/* Left: Images and Info */}
                    <Box sx={{ flex: 1, maxWidth: "80%", minWidth: "80%" }}>
                        {/* Main Image */}
                        {images.length > 0 ? (
                            <Box sx={{ position: 'relative', mb: 1 }}>
                                <img
                                    src={images[selectedIndex] || 'https://placehold.co/400x300?text=No+Image'}
                                    alt={`Preview ${selectedIndex + 1}`}
                                    style={{
                                        width: '100%',
                                        maxHeight: 320,
                                        objectFit: 'cover',
                                        borderRadius: 8,
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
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
                                    //background: 'rgba(255,255,255,0.7)',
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
                            <img
                                src='https://placehold.co/400x300?text=No+Image+available+for+this+category'
                                alt="No Image Available"
                                sx={{
                                    width: '100%',
                                    maxHeight: 320,
                                    objectFit: 'cover',
                                    borderRadius: 8,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                }}
                            />
                        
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
                                    variant={selectedCategory === cat.key ? 'contained' : 'outlined'}
                                    color="primary"
                                    size="small"
                                    onClick={() => {
                                        setSelectedCategory(cat.key);
                                        setSelectedIndex(0);
                                    }}
                                    sx={{ textTransform: 'none', backgroundColor: selectedCategory === cat.key ? alpha(companyColor, 0.1) : 'transparent', 
                                        color: selectedCategory === cat.key ? companyColor : 'inherit', borderColor: selectedCategory === cat.key ? alpha(companyColor,0.8) : 'transparent' }}
                                >
                                    {cat.label} ({listing.car?.[cat.key]?.length || 0})
                                </Button>
                            ))}
                        </Box>
                        {/* Car Info */}
                        <Box  sx={{display:"flex", mt: 2 , alignItems:"center", justifyContent:"center", minWidth:"100%", maxWidth:"100%", mb:4, gap:0.5, ml:1}}>
                            <Box sx={{minWidth: "20%", display:"flex", flexDirection:"column", alignItems:"left", justifyContent:"center"}}>
                                <Typography sx={{flex:1}}>
                                    <strong>Make:<br></br></strong> {listing.car?.make || 'N/A'}
                                </Typography>
                                <Typography sx={{flex:1}}>
                                    <strong>Model:<br></br></strong> {listing.car?.model || 'N/A'}
                                </Typography>
                            </Box>
                            <Box sx={{minWidth: "20%", display:"flex", flexDirection:"column", alignItems:"left", justifyContent:"center"}}>
                                <Typography sx={{flex:1}}>
                                    <strong>Model Year:<br></br></strong> {listing.car?.modelyear || 'N/A'}
                                </Typography>
                                <Typography sx={{flex:1}}>
                                    <strong>Power:<br></br></strong> {listing.car?.power || 'N/A'}
                                </Typography>
                            </Box>
                            <Box sx={{minWidth: "20%", display:"flex", flexDirection:"column", alignItems:"left"}}>
                                <Typography sx={{flex:1}}>
                                    <strong>Transmission:<br></br></strong> {listing.car?.transmission || 'N/A'}
                                </Typography>
                                 <Typography sx={{flex:1}}>
                                    <strong>Kilometers:<br></br></strong> {listing.car?.kilometers || 'N/A'}
                                </Typography>
                            </Box>
                            <Box sx={{minWidth: "20%", display:"flex", flexDirection:"column", alignItems:"left"}}>
                                <Typography sx={{flex:1}}>
                                    <strong>Fuel Type:<br></br></strong> {listing.car?.fueltype || 'N/A'}
                                </Typography>
                            </Box>
                               <Box sx={{minWidth: "20%", display:"flex", flexDirection:"column", alignItems:"left"}}>
                                <Typography sx={{flex:1}}>
                                    <strong>Upvote <br />123<br />Downvote</strong>
                                </Typography>
                            </Box>                            
                        </Box>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                            {shortDesc}
                            {description.length > descLimit && !descExpanded && (
                                <Button
                                variant="text"
                                size="small"
                                sx={{ ml: 1, color: 'primary.main', textTransform: 'none', p: 0, minWidth: 0 }}
                                onClick={() => setDescExpanded(true)}
                                >
                                Read more
                                </Button>
                            )}
                            {descExpanded && (
                                <Button
                                variant="text"
                                size="small"
                                sx={{ ml: 1, color: 'primary.main', textTransform: 'none', p: 0, minWidth: 0 }}
                                onClick={() => setDescExpanded(false)}
                                >
                                Show less
                                </Button>
                            )}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                           Options: {listing.car?.options?.length > 0 ? listing.car.options.join(', ') : 'None'}
                        </Typography>
                        {/* Display options in a two column list; depending on the options array that divides options in half */}
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', gap: 4, mt: 2 }}>
                            <Box sx={{ flex: 1 }}>
                                {leftColumn.map((opt, idx) => (
                                <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                                    {opt}
                                </Typography>
                                ))}
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                {rightColumn.map((opt, idx) => (
                                <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                                    {opt}
                                </Typography>
                                ))}
                            </Box>
                        </Box>
                    </Box>

                    {/* Right: Bidding and Seller Info */}
                    <Box sx={{ flex: 1, bgcolor: '#F5F7FA', borderRadius: 3, p: 3, maxWidth: "50%", minWidth: "50%" }}>
                        {/* Bidding Stub */}
                        <Typography variant="h6" sx={{ color: companyColor, fontWeight: 600 }}>
                            Current Bid: €{listing.current_high_bid || listing.starting_bid || '0'}
                        </Typography>
                        <TextField
                            label="Your Bid (€)"
                            variant="outlined"
                            size="small"
                            value={bid}
                            onChange={e => {
                                // Only allow numbers and decimal point
                                const val = e.target.value;
                                if (/^\d*\.?\d*$/.test(val)) {
                                    setBid(val);
                                }
                            }}
                            sx={{ mt: 2, mb: 1, width: '100%' }}
                            inputProps={{ inputMode: 'decimal', pattern: '[0-9]*' }}
                        />
                        <Button
                            variant="contained"
                            color="primary"
                            sx={{ bgcolor: companyColor, mt: 1, width: '100%' }}
                            onClick={handleBid}
                            disabled={!user || isSeller || !bid || isNaN(bid) || parseFloat(bid) <= 0}

                        >
                            Place Bid
                        </Button>
                        <Divider sx={{ my: 3 }} />
                        {/* Seller Info */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar
                                src={seller.profilePicture || placeholderProfile}
                                alt={seller.username || 'Seller'}
                                sx={{ width: 64, height: 64, border: '2px solid company.main' }}
                            />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                    {seller.username || 'Unknown Seller'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Location: {listing.location && typeof listing.location === "object"
                                        ? [listing.location.postalCode, listing.location.city, listing.location.country].filter(Boolean).join(", ")
                                        : listing.location || "N/A"}
                                 </Typography>
                                 <Typography>
                                    {seller?.verified ? `Verified: ${seller.verified}` : 'not verified'}
                                 </Typography>
                                 <Typography>
                                    {listing.seller?.rating ? `Rating: ${listing.seller.rating}` : 'No rating available'}
                                 </Typography>
                                {/* Add more seller info if needed */}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Paper>
            {/* Q&A section*/}
            <Paper elevation={2} sx={{ p: 2, maxWidth: "75%", margin: "24px auto 0 auto" }}>
                <Typography variant="h5" gutterBottom>
                    Q&amp;A
                </Typography>
                {listing.qa && listing.qa.length > 0 ? (
                    listing.qa
                        .sort((a, b) => (b.vote_count) - (a.vote_count))
                        .map((qa, idx) => {
                            const currentVote = user && qa.voters
                                ? qa.voters.find(v => v.user === user._id || v.user === user.id)?.vote
                                : 0;

                            return (
                                <Box key={idx} sx={{ mb: 2 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                        {qa.question}
                                    </Typography>
                                    <Typography variant="caption" sx={{ ml: 2, color: "text.secondary" }}>
                                        Asked by {qa.question_user_ID?.username} on {new Date(qa.createdAt).toLocaleDateString()}
                                    </Typography>
                                    {/* upvote and downvote buttons */}
                                    <Typography variant="body2" sx={{ ml: 2 }}>
                                        Votes: {qa.vote_count ?? 0}
                                        {user ? (
                                            <>
                                                {qa.question_user_ID === user._id || qa.question_user_ID === user.id ? (
                                                    <span style={{ marginLeft: 8, color: "gray" }}>You asked this question</span>
                                                ) : (

                                                    <>
                                                        <Button
                                                            size="small"
                                                            onClick={async () => {
                                                                try {
                                                                    let votePayload;
                                                                    if (currentVote === 1) {
                                                                        votePayload = 0; // remove upvote
                                                                    } else if (currentVote === -1) {
                                                                        votePayload = 1; // switch from down to up
                                                                    } else {
                                                                        votePayload = 1; // new upvote
                                                                    }

                                                                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                                                                        method: "PUT",
                                                                        headers: { "Content-Type": "application/json" },
                                                                        body: JSON.stringify({
                                                                            vote_count: votePayload,
                                                                            userId: user._id || user.id
                                                                        })
                                                                    });

                                                                    if (!res.ok) throw new Error((await res.json()).message);
                                                                    const updatedQa = await res.json();
                                                                    setListing((prev) => {
                                                                        const newQa = prev.qa.map((item) => item._id === qa._id ? updatedQa : item);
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
                                                                color: currentVote === 1 ? 'green' : 'gray'
                                                            }}
                                                        >
                                                            ▲
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            onClick={async () => {
                                                                try {
                                                                    let votePayload;
                                                                    if (currentVote === -1) {
                                                                        votePayload = 0; // remove downvote
                                                                    } else if (currentVote === 1) {
                                                                        votePayload = -1; // switch from up to down
                                                                    } else {
                                                                        votePayload = -1; // new downvote
                                                                    }

                                                                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                                                                        method: "PUT",
                                                                        headers: { "Content-Type": "application/json" },
                                                                        body: JSON.stringify({
                                                                            vote_count: votePayload,
                                                                            userId: user._id || user.id
                                                                        })
                                                                    });

                                                                    if (!res.ok) throw new Error((await res.json()).message);
                                                                    const updatedQa = await res.json();
                                                                    setListing((prev) => {
                                                                        const newQa = prev.qa.map((item) => item._id === qa._id ? updatedQa : item);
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
                                                                color: currentVote === -1 ? 'red' : 'gray'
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
                                                    <Button type="submit" sirze="small" sx={{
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
                            )
                        })
                ) : (
                    <Typography variant="body2">
                        No Q&amp;A yet, post your question.
                    </Typography>
                )}
            </Paper>
            <Paper elevation={2} sx={{ p: 2, maxWidth: 600, margin: "24px auto" }}>
                <Typography variant="h6" gutterBottom>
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
                                    setListing((prev) => ({
                                        ...prev,
                                        qa: [...(prev.qa || []), { question, answer: null }],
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
                        Please log in to ask a question and vote on answers.
                    </Typography>
                )}
            </Paper>
        </div>
    );
};

export default Listing;