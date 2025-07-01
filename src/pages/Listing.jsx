import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, Paper } from "@mui/material";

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
    const { id } = useParams(); // Assumes route is like /listing/:id
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(() => {
        const localUser = localStorage.getItem('user');
        return localUser ? JSON.parse(localUser) : null;
    });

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

    const seller_id = listing.seller;
    var isSeller = false;
    if (seller_id === user._id || seller_id === user.id) {
        isSeller = true;
    }


    return (
        <div className="listing-details">
            <Paper elevation={3} sx={{ p: 3, maxWidth: 600, margin: "auto" }}>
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
                        <Paper elevation={2} sx={{ p: 2, maxWidth: 600, margin: "auto", marginTop: 3 }}>
                            <Typography variant="h5" gutterBottom>
                                Q&amp;A
                            </Typography>
                            {listing.qa && listing.qa.length > 0 ? (
                                listing.qa.map((qa, idx) => (
                                    <Box key={idx} sx={{ mb: 2 }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                            {qa.question}
                                        </Typography>
                                        {/* upvote and downvote buttons */}
                                        <Typography variant="body2" sx={{ ml: 2 }}>
        Votes: {qa.vote_count ?? 0}
        <button
            onClick={async () => {
                try {
                    const newVoteCount = (qa.vote_count ?? 0) + 1;
                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ vote_count: newVoteCount }),
                    });
                    if (!res.ok) {
                        const errorJson = await res.json();
                        const errorText = errorJson.message || "Failed to upvote";
                        throw new Error(errorText);
                    }
                    const updatedQa = await res.json();
                    setListing((prev) => {
                        const newQa = prev.qa.map((item) =>
                            item._id === qa._id ? { ...item, vote_count: updatedQa.vote_count } : item
                        );
                        return { ...prev, qa: newQa };
                    });
                } catch (err) {
                    alert("Error upvoting: " + err.message);
                }
            }}
            style={{ marginLeft: 8 }}
        >▲</button>
                <button
            onClick={async () => {
                try {
                    const newVoteCount = (qa.vote_count ?? 0) - 1;
                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa/${qa._id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ vote_count: newVoteCount }),
                    });
                    if (!res.ok) {
                        const errorJson = await res.json();
                        const errorText = errorJson.message || "Failed to downvote";
                        throw new Error(errorText);
                    }const updatedQa = await res.json();
                    setListing((prev) => {
                        const newQa = prev.qa.map((item) =>
                            item._id === qa._id ? { ...item, vote_count: updatedQa.vote_count } : item
                        );
                        return { ...prev, qa: newQa };
                    });
                } catch (err) {
                    alert("Error downvoting: " + err.message);
                }
            }}
            style={{ marginLeft: 4 }}
        >▼</button>
    </Typography>

                                        {qa.answer ? (
                                            <Typography variant="body2" sx={{ ml: 2 }}>
                                                {qa.answer}
                                            </Typography>
                                        ) : isSeller ? (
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
                                                            console.log(res);
                                                            if (!res.ok) throw new Error("Failed to post answer");
                                                            
                                                            // Update the listing state to show the new answer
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
                                                            style={{ flex: 1, padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
                                                            required
                                                        />
                                                        <button type="submit">Answer</button>
                                                    </Box>
                                                </form>
                                            </Box>
                                        ) : (
                                            <Typography variant="body2" sx={{ ml: 2 }}>
                                                <em>No answer yet.</em>
                                            </Typography>
                                        )}
                                    </Box>
                                ))
                            ) : (
                                <Typography variant="body2">
                                    No Q&amp;A yet, post your question.
                                </Typography>
                            )}
                        </Paper>
                        <Paper elevation={2} sx={{ p: 2, maxWidth: 600, margin: "auto", my: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Ask a Question
                            </Typography>
                            {/*check if actual user is the seller, if not form for question*/}

                {user ? (
                    !isSeller  ? (
                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.target;
                                const question = form.elements.question.value.trim();
                                const userId = user._id || user.id;
                                const payload = {
                                    question,
                                    question_user_ID: userId,
                                };
                                if (!question) return;
                                try {
                                    const res = await fetch(`http://localhost:5001/api/listings/${id}/qa`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                        },
                                        body: JSON.stringify( payload ),
                                    });
                                    if (!res.ok) throw new Error("Failed to post question");
                                    // Update the listing state to show the new question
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
                                    style={{ flex: 1, padding: 8, borderRadius: 4, border: "1px solid #ccc" }}
                                    required
                                />
                                <button type="submit"> 
                                    Submit
                                </button>
                            </Box>
                        </form>
                        ) : (
                        <Typography variant="body2" color="text.secondary">
                            You cannot ask questions as the seller of this listing.
                        </Typography>
                    )
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        Please log in to ask a question.
                    </Typography>
                )}
            </Paper>
        </div>
    );
};

export default Listing;