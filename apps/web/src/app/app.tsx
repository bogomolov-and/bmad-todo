import Alert from '@mui/material/Alert';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { TodoListScreen } from '../features/todos/todo-list-screen';
import { useApiHealth } from '../api/use-api-health';

const theme = createTheme();

export function App() {
  const health = useApiHealth();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="sm" component="main" sx={{ py: 2 }}>
        <Stack spacing={2} divider={<Divider flexItem />}>
          <Stack spacing={1}>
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
            {health.isError ? (
              <Alert severity="warning" role="alert" sx={{ mt: 0.5 }}>
                API unreachable. Todos may not load until the API is available.
              </Alert>
            ) : null}
          </Stack>
          <TodoListScreen />
        </Stack>
      </Container>
    </ThemeProvider>
  );
}

export default App;
