import { Link as RouterLink } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';

export default function LandingPage() {
  return (
    <Container sx={{ py: 6 }}>
      <Stack spacing={3} alignItems="flex-start">
        <Chip label="Case Study: NicheLink" />
        <Typography variant="h3" fontWeight={900} lineHeight={1.1}>
          Micro-communities that actually stick.
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: 700 }}>
          NicheLink creates persistent, high-quality tribes for focused professional
          communities—plus real-time DMs and a Pro collaboration board.
        </Typography>

        <Stack direction="row" spacing={2}>
          <Button component={RouterLink} to="/register" variant="contained">
            Join NicheLink
          </Button>
          <Button component={RouterLink} to="/communities" variant="outlined">
            Browse communities
          </Button>
        </Stack>

        <Paper variant="outlined" sx={{ p: 3, width: '100%', maxWidth: 900 }}>
          <Typography variant="h6" fontWeight={800}>
            Subscription tiers
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
            Free: read-only access to public boards. Pro: create posts, comment, unlimited DMs,
            and access Pro-only tribes.
          </Typography>
        </Paper>
      </Stack>
    </Container>
  );
}

