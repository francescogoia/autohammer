import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, Paper, Button } from "@mui/material";
import {alpha} from '@mui/material/styles';

// Example fetch function, replace with your actual API call
const fetchListingById = async (id) => {
    // Replace with your API endpoint
    const response = await fetch(`http://localhost:5001/api/listings/${id}`);
    if (!response.ok) throw new Error("Failed to fetch listing");
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        console.error("API did not return JSON:", text);
        throw new Error("API did not return JSON");
    }
};

// TODO solve navigation issues and then improve this
const Listing = () => {
    const { id } = useParams(); // route is like /listing/:id
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    //TODO: validate the token and its age instead of an user
    const [user, setUser] = useState(null);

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

    if (user){
        const seller_id = listing.seller;
        var isSeller = null;
        if (seller_id === user._id || seller_id === user.id) {
            isSeller = true;
        }
    }


    return (
        <div className="listing-details">
            <Paper elevation={3} sx={{ p: 3, maxWidth: 600, margin: "40px auto" }}>
                <Typography variant="h4" gutterBottom>
                    {listing.car?.title}
                </Typography>
                {/* //TODO add images */}
                <Typography variant="body1" gutterBottom>
                    <strong>Description:</strong> {listing.car?.description}
                </Typography>
                <Typography variant="body1" gutterBottom>
                    <strong>Price:</strong> {formatPrice(listing.current_high_bid)}
                </Typography>
                <Typography variant="body1" gutterBottom>
                    <strong>Location:</strong> {listing.location?.city}, {listing.location?.state}
                </Typography>
                {/* Add more fields as needed */}
            </Paper>
            {/* Q&A section*/}
            <Paper elevation={2} sx={{ p: 2, maxWidth: 600, margin: "24px auto 0 auto" }}>
                <Typography variant="h5" gutterBottom>
                    Q&amp;A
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
                                Asked by {qa.question_user_ID?.username} on {new Date(qa.createdAt).toLocaleDateString()}
                            </Typography>
                            {/* upvote and downvote buttons */}
                            {/* // TODO allow a user to upvote or downvote just once */}
                            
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
                    )})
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