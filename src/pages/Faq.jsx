import { Box, Typography, Paper, Button } from "@mui/material";
import { useState } from "react";


const Faq = () => {
    const faqData = [
  {
    question: "How can I place a bid on a car?",
    answer:
      "To place a bid, simply register or log in, go to the car's listing page, and enter your bid. You'll be notified if you're the highest bidder or if you're outbid."
  },
  {
    question: "Do I need to pay a fee as a buyer?",
    answer:
      "No, there are no buyer fees. You only pay the final bid amount if you win the auction."
  },
  {
    question: "What happens if I win an auction?",
    answer:
      "If you win, you'll receive a confirmation email with payment instructions and the seller's contact details. Secure payment must be completed within 3 business days."
  },
  {
    question: "How do I list my car for auction?",
    answer:
      "After creating an account, click on 'Sell your car' and follow the guided listing process. You can upload images, provide specifications, and choose the auction format."
  },
  {
    question: "Can I set a reserve price for my car?",
    answer:
      "Yes, sellers can set a reserve price to ensure the car doesn't sell below a minimum acceptable value. We also support no-reserve auctions."
  },
  {
    question: "Are the listings verified?",
    answer:
      "Yes, every listing is moderated before going live. We require photo and spec completeness to ensure trust and transparency in the auction process."
  },
  {
    question: "Can I ask the seller questions before bidding?",
    answer:
      "Yes. Each listing has a public Q&A section where you can ask the seller questions. This improves transparency and helps all buyers."
  },
  {
    question: "Is my payment secure?",
    answer:
      "Yes. All payments are processed through a secure, encrypted gateway. The platform ensures both buyer and seller are protected during the transaction."
  },
  {
    question: "Can I cancel a bid?",
    answer:
      "No, bids are binding. Please ensure you're confident before placing a bid. Cancelling without reason may result in account suspension."
  }
];


    const [selected, setSelected] = useState(0);
    return (
        <Box
            sx={{
                display: 'flex',
                padding: 4,
                minHeight: '80vh',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {/* FAQ List */}
            <Box
                sx={{
                    width: '50%',
                    pr: 4,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Typography variant="h5" gutterBottom color="text.primary" sx={{ mb: 2 }}>
                    FAQs
                </Typography>
                {faqData.map((faq, idx) => (
                    <Button
                        key={faq.question}
                        variant={selected === idx ? "contained" : "none"}
                        fullWidth
                        sx={{
                            mb: 2,
                            textAlign: 'left',
                            justifyContent: 'flex-start',
                            bgcolor: selected === idx
                                ? 'black'
                                : 'background.paper',
                            color: selected === idx
                                ? 'white'
                                : 'text.primary',
                            boxShadow: selected === idx ? 4 : 1,
                            '&:hover': selected === idx
                                ? {
                                    bgcolor: 'black',
                                    color: 'white',
                                    boxShadow: 10,
                                }
                                : {
                                    bgcolor: 'background.secondary',
                                    color: 'text.primary',
                                    boxShadow: 10,
                                },
                        }}
                        onClick={() => setSelected(idx)}
                    >
                        {faq.question}
                    </Button>
                ))}
            </Box>
            {/* Answer Display */}
            <Box
                sx={{
                    width: '50%',
                    pl: 4,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Typography variant="h5" gutterBottom color="text.primary" sx={{ mb: 2 }}>
                    Answer
                </Typography>
                <Paper sx={{ width: '100%', p: 4, minHeight: 180, bgcolor: 'company.main', color: 'white' }}>
                    <Typography variant="h6" gutterBottom>
                        {faqData[selected].question}
                    </Typography>
                    <Typography>
                        {faqData[selected].answer}
                    </Typography>
                </Paper>
            </Box>
        </Box>
    );
}

export default Faq;