import CssBaseline from '@mui/material/CssBaseline';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useApiHealth } from '../api/use-api-health';

const theme = createTheme();

export function App() {
  const health = useApiHealth();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack sx={{ p: 2 }} spacing={1}>
        <Typography variant="h5" component="h1">
          nf-todo
        </Typography>
        <Typography variant="caption" color="text.secondary" component="p">
          API health:{' '}
          {health.isPending
            ? '…'
            : health.isError
              ? 'unavailable'
              : (health.data?.data.status ?? '—')}
        </Typography>
      </Stack>
    </ThemeProvider>
  );
}

export default App;
