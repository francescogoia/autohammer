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
        </div>
    );
};

export default Listing;