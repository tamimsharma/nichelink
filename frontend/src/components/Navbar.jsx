import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

import { logout } from '../store/authSlice';

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'Admin';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <AppBar position="sticky" color="default" elevation={1}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          sx={{ textDecoration: 'none', color: 'inherit', fontWeight: 800 }}
        >
          NicheLink
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button component={RouterLink} to="/communities" color="inherit">
            Communities
          </Button>

          {token ? (
            <>
              <Button component={RouterLink} to="/dm" color="inherit">
                Messages
              </Button>
              <Button component={RouterLink} to="/project-matches" color="inherit">
                Project Match
              </Button>
              <Button component={RouterLink} to="/billing" color="inherit">
                Upgrade
              </Button>
              {isAdmin && (
                <Button component={RouterLink} to="/admin/communities/new" color="inherit">
                  Admin
                </Button>
              )}
              <Typography variant="body2" sx={{ ml: 1, opacity: 0.8 }}>
                {user?.displayName || user?.username}
              </Typography>
              {user?.subscriptionTier && user.subscriptionTier !== 'free' && (
                <Chip size="small" label={user.subscriptionTier.toUpperCase()} color="warning" />
              )}
              <Button onClick={handleLogout} variant="outlined">
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button component={RouterLink} to="/login" color="inherit">
                Log in
              </Button>
              <Button component={RouterLink} to="/register" variant="contained">
                Create account
              </Button>
            </>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;

