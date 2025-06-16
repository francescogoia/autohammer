import {useState} from 'react';
import {Box, Button, TextField, Typography, CircularProgress} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {alpha} from '@mui/material/styles';


function LoginForm({onSwitchToRegister}) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const theme = useTheme();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const res = await fetch('http://localhost:5001/api/login', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email, password}),
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token); //HIER WIrd der Token gespeichert
                localStorage.setItem('user', JSON.stringify(data.user)); // Save user info
                setMessage('✅ LoginForm successful');
                // localStorage.setItem('token', data.token);
            } else {
                setMessage(`❌ Error: ${data.error}`);
            }
            // eslint-disable-next-line no-unused-vars
        } catch (_error) {
            // we need to handle the error but don't want information leakage to client
            setMessage('❌ Server error – please try again later');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: 'background.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 2,
            }}
        >
            <Box
                component="form"
                onSubmit={handleLogin}
                sx={{
                    maxWidth: 400,
                    width: '100%',
                    textAlign: 'center'
                }}
            >
                <Typography
                    variant="h4"
                    sx={{
                        mb: 1,
                        ...theme.typography.title,
                        color: theme.palette.text.primary,
                        fontWeight: 'bold',
                    }}
                >
                    Welcome Back
                </Typography>

                <Typography
                    sx={{
                        color: theme.palette.text.secondary,
                        mb: 4,
                        ...theme.typography.body2,
                    }}
                >
                    Please log in to continue
                </Typography>

                <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    variant="outlined"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    sx={{mb: 2, backgroundColor: '#f4f6fa'}}
                />

                <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    variant="outlined"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    sx={{mb: 3, backgroundColor: '#f4f6fa'}}
                />

                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{
                        bgcolor: 'company.main',
                        color: '#text.primary',

                        fontSize: '1.1rem',
                        py: 1.2,
                        '&:hover': {bgcolor: (theme) => alpha(theme.palette.company.main, 0.85)}
                    }}
                    disabled={loading}
                >
                    {loading ? <CircularProgress size={24} sx={{color: '#fff'}}/> : 'Log In'}
                </Button>

                {message && (
                    <Typography
                        sx={{
                            mt: 2,
                            ...theme.typography,
                            color: theme.palette.text.secondary,
                        }}
                    >
                        {message}
                    </Typography>
                )}

                {onSwitchToRegister && (
                    <Button
                        onClick={onSwitchToRegister}
                        variant="text"
                        sx={{
                            mt: 3,
                            textTransform: 'none',
                            color: theme.palette.text.primary,
                            ...theme.typography.button,
                        }}
                    >
                        No account yet? Register
                    </Button>
                )}
            </Box>
        </Box>
    );
}

export default LoginForm;

// ...theme.typography.button for consistent typography (default button typography)
// ...theme.typography.body1 for consistent body text styling
// ...theme.typography.body2 for consistent secondary text styling