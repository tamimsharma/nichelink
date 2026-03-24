import { useForm } from 'react-hook-form';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import { register as registerThunk } from '../store/authSlice';

function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const status = useSelector((s) => s.auth.status);

  const onSubmit = async (values) => {
    try {
      await dispatch(
        registerThunk({
          username: values.username.toLowerCase(),
          email: values.email,
          password: values.password,
          displayName: values.displayName,
        })
      ).unwrap();
      navigate('/communities');
    } catch (err) {
      setError('root', {
        type: 'server',
        message: err?.message || 'Unable to register. Try a different username/email.',
      });
    }
  };

  return (
    <Container sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
      <Paper variant="outlined" sx={{ p: 4, width: '100%', maxWidth: 520 }}>
        <Typography variant="h4" fontWeight={900}>
          Create your account
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
          Pick a username and join your first tribe.
        </Typography>

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={2} sx={{ mt: 3 }}>
          <TextField
            label="Display name"
            error={!!errors.displayName}
            helperText={errors.displayName?.message}
            {...register('displayName', { required: 'Required' })}
          />
          <TextField
            label="Username"
            error={!!errors.username}
            helperText={errors.username?.message || 'Lowercase letters/numbers, - and _'}
            {...register('username', {
              required: 'Required',
              pattern: {
                value: /^[a-z0-9_-]+$/,
                message: 'Only lowercase letters, numbers, - and _',
              },
            })}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register('email', { required: 'Required' })}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })}
          />

          {errors.root && (
            <Typography color="error" variant="body2">
              {errors.root.message}
            </Typography>
          )}

          <Button type="submit" variant="contained" disabled={isSubmitting || status === 'loading'}>
            {isSubmitting || status === 'loading' ? 'Creating…' : 'Create account'}
          </Button>

          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Already have an account? <Button component={RouterLink} to="/login">Log in</Button>
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}

export default RegisterPage;

