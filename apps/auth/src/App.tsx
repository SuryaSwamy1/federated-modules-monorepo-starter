import * as React from 'react';
import { Helmet } from 'react-helmet';
import { Routes, Route, Navigate, useNavigate, Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';

type AuthMode = 'login' | 'signup';
type AuthStatus = 'idle' | 'loading' | 'error';

const apiBase = process.env.AUTH_API_BASE_URL || 'http://localhost:4005';
const tokenKey = 'demo_jwt';

type AuthResponse = { token: string; user: Record<string, unknown> };

const AuthForm: React.FC<{
  mode: AuthMode;
  onSubmit: (payload: { email: string; password: string; username?: string }) => Promise<void>;
  status: AuthStatus;
  message: string | null;
}> = ({ mode, onSubmit, status, message }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);
    if (mode === 'signup' && password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    await onSubmit({ email, password, username: mode === 'signup' ? username : undefined });
  };

  const oppositeMode: AuthMode = mode === 'login' ? 'signup' : 'login';
  const oppositeText = mode === 'login' ? 'Create an account' : 'Already have an account?';
  const heading = mode === 'login' ? 'Welcome back' : 'Create your account';
  const cta = mode === 'login' ? 'Sign in' : 'Sign up';

  return (
    <Paper elevation={6} sx={{ p: 4, borderRadius: 3, backdropFilter: 'blur(6px)' }}>
      <Stack spacing={3}>
        <div>
          <Typography variant="h4" fontWeight={700}>
            {heading}
          </Typography>
        </div>

        {localError ? (
          <Alert severity="error" variant="outlined">
            {localError}
          </Alert>
        ) : null}

        {message ? (
          <Alert severity="error" variant="outlined">
            {message}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              fullWidth
            />
            {mode === 'signup' ? (
              <TextField
                label="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                fullWidth
              />
            ) : null}
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              fullWidth
            />
            {mode === 'signup' ? (
              <TextField
                label="Confirm password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                fullWidth
              />
            ) : null}
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={status === 'loading'}
              data-testid={`${mode}-submit`}
            >
              {status === 'loading' ? 'Processing...' : cta}
            </Button>
          </Stack>
        </form>

        <Typography variant="body2" color="text.secondary">
          {oppositeText}{' '}
          <Link
            component={RouterLink}
            to={mode === 'login' ? '../signup' : '../login'}
            underline="hover"
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </Link>
        </Typography>
      </Stack>
    </Paper>
  );
};

const Dashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => (
  <Paper elevation={0} sx={{ p: 4, textAlign: 'center', minHeight: 320 }}>
    <Typography variant="h4" fontWeight={700} gutterBottom>
      You are signed in
    </Typography>
    <Typography variant="body1" color="text.secondary" gutterBottom>
      This is a placeholder page after authentication. Integrate your protected routes here.
    </Typography>
    <Button variant="outlined" color="error" onClick={onLogout} sx={{ mt: 2 }}>
      Logout
    </Button>
  </Paper>
);

const App: React.FC = () => {
  const [status, setStatus] = React.useState<AuthStatus>('idle');
  const [message, setMessage] = React.useState<string | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const stored = localStorage.getItem(tokenKey);
    if (stored) setToken(stored);
  }, []);

  const handleAuth = async (
    mode: AuthMode,
    email: string,
    password: string,
    username?: string
  ) => {
    setStatus('loading');
    setMessage(null);
    try {
      const response = await fetch(`${apiBase}/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        setStatus('error');
        setMessage(errorText || 'Authentication failed');
        return;
      }
      const data: AuthResponse = await response.json();
      localStorage.setItem(tokenKey, data.token);
      setToken(data.token);
      setStatus('idle');
      navigate('../dashboard', { replace: true });
    } catch (error) {
      console.error('Auth error', error);
      setStatus('error');
      setMessage('Unable to authenticate. Please try again.');
    }
  };

  const logout = () => {
    localStorage.removeItem(tokenKey);
    setToken(null);
    navigate('../login', { replace: true });
  };

  const banner = (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(135deg, rgba(38,70,183,0.08) 0%, rgba(0,181,204,0.12) 50%, rgba(0,0,0,0.02) 100%)',
        zIndex: 0,
      }}
    />
  );

  return (
    <>
      <Helmet>
        <title>Auth | Login & Signup</title>
      </Helmet>
      <Box sx={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        {banner}
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 960,
            width: '100%',
            mx: 'auto',
            px: { xs: 3, md: 6 },
            py: { xs: 6, md: 8 },
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Box sx={{ width: '100%', maxWidth: 500 }}>
              <Routes>
                <Route
                  path="login"
                  element={
                    <AuthForm
                      mode="login"
                      onSubmit={(payload) =>
                        handleAuth('login', payload.email, payload.password, payload.username)
                      }
                      status={status}
                      message={message}
                    />
                  }
                />
                <Route
                  path="signup"
                  element={
                    <AuthForm
                      mode="signup"
                      onSubmit={(payload) =>
                        handleAuth('signup', payload.email, payload.password, payload.username)
                      }
                      status={status}
                      message={message}
                    />
                  }
                />
                <Route
                  path="dashboard"
                  element={
                    token ? (
                      <Dashboard onLogout={logout} />
                    ) : (
                      <Navigate to="login" replace />
                    )
                  }
                />
                <Route path="*" element={<Navigate to="login" replace />} />
              </Routes>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default App;
