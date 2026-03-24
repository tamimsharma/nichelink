import { useForm } from 'react-hook-form';
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import { login } from '../store/authSlice';

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const status = useSelector((s) => s.auth.status);

  const onSubmit = async (values) => {
    try {
      await dispatch(
        login({ emailOrUsername: values.emailOrUsername, password: values.password })
      ).unwrap();
      const to = location.state?.from || '/communities';
      navigate(to);
    } catch (err) {
      setError('root', {
        type: 'server',
        message: err?.message || 'Unable to log in. Check credentials.',
      });
    }
  };

  return (
    <Container sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
      <Paper variant="outlined" sx={{ p: 4, width: '100%', maxWidth: 520 }}>
        <Typography variant="h4" fontWeight={900}>
          Welcome back
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
          Log in to join tribes and start conversations.
        </Typography>

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={2} sx={{ mt: 3 }}>
          <TextField
            label="Email or username"
            autoComplete="username"
            error={!!errors.emailOrUsername}
            helperText={errors.emailOrUsername?.message}
            {...register('emailOrUsername', { required: 'Required' })}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password', { required: 'Required' })}
          />

          {errors.root && (
            <Typography color="error" variant="body2">
              {errors.root.message}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || status === 'loading'}
          >
            {isSubmitting || status === 'loading' ? 'Logging in…' : 'Log in'}
          </Button>

          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            New here? <Button component={RouterLink} to="/register">Create an account</Button>
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}

export default LoginPage;

