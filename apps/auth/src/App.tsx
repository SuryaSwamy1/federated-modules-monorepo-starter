import * as React from 'react';
import { Helmet } from 'react-helmet';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';

type LoginStatus = 'idle' | 'loading' | 'error' | 'success';

const apiBase = process.env.AUTH_API_BASE_URL || 'http://localhost:4005';

const App: React.FC = () => {
  const [email, setEmail] = React.useState('demo@example.com');
  const [password, setPassword] = React.useState('password123');
  const [token, setToken] = React.useState<string | null>(null);
  const [profile, setProfile] = React.useState<Record<string, unknown> | null>(null);
  const [status, setStatus] = React.useState<LoginStatus>('idle');
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const storedToken = localStorage.getItem('demo_jwt');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage(null);
    setProfile(null);
    try {
      const response = await fetch(`${apiBase}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        setStatus('error');
        setMessage(errorText || 'Login failed');
        return;
      }

      const data: { token: string; user: Record<string, unknown> } = await response.json();
      setToken(data.token);
      localStorage.setItem('demo_jwt', data.token);
      setStatus('success');
      setMessage('Logged in! JWT stored locally.');
    } catch (error) {
      console.error('Login error', error);
      setStatus('error');
      setMessage('Unable to login. Please try again.');
    }
  };

  const fetchProfile = async () => {
    if (!token) {
      setMessage('No token found. Please login first.');
      return;
    }
    setMessage(null);
    setStatus('loading');
    try {
      const response = await fetch(`${apiBase}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const errorText = await response.text();
        setStatus('error');
        setMessage(errorText || 'Unable to fetch profile');
        return;
      }
      const data: Record<string, unknown> = await response.json();
      setProfile(data);
      setStatus('success');
      setMessage('Profile fetched using JWT.');
    } catch (error) {
      console.error('Profile fetch error', error);
      setStatus('error');
      setMessage('Unable to fetch profile.');
    }
  };

  const logout = () => {
    localStorage.removeItem('demo_jwt');
    setToken(null);
    setProfile(null);
    setMessage('Logged out.');
    setStatus('idle');
  };

  return (
    <>
      <Helmet>
        <title>Auth | Auth MFE</title>
      </Helmet>
      <Box maxWidth={520} margin="0 auto" paddingY={4}>
        <Typography variant="h4" gutterBottom>
          Auth microfrontend (Auth)
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Demo login flows through a dedicated auth backend issuing JWTs. Token is saved to
          localStorage for reuse.
        </Typography>

        <Divider sx={{ marginY: 3 }} />

        <form onSubmit={handleLogin}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              disabled={status === 'loading'}
              data-testid="login-submit"
            >
              {status === 'loading' ? 'Logging in...' : 'Login'}
            </Button>
          </Stack>
        </form>

        <Stack direction="row" spacing={1} marginTop={2}>
          <Button variant="outlined" onClick={fetchProfile} disabled={!token || status === 'loading'}>
            Fetch profile (protected)
          </Button>
          <Button variant="text" color="error" onClick={logout}>
            Logout
          </Button>
        </Stack>

        {message ? (
          <Alert severity={status === 'error' ? 'error' : 'success'} sx={{ marginTop: 2 }}>
            {message}
          </Alert>
        ) : null}

        {token ? (
          <Box marginTop={2}>
            <Typography variant="subtitle2">JWT</Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
              {token}
            </Typography>
          </Box>
        ) : null}

        {profile ? (
          <Box marginTop={2}>
            <Typography variant="subtitle2">Profile payload</Typography>
            <pre style={{ background: '#f6f8fa', padding: '12px', borderRadius: 4 }}>
              {JSON.stringify(profile, null, 2)}
            </pre>
          </Box>
        ) : null}
      </Box>
    </>
  );
};

export default App;
