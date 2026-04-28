import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { TodoAddForm } from './todo-add-form';
import { useTodosList } from './use-todos-list';

export function TodoListScreen() {
  const query = useTodosList();

  let listSection: ReactNode = null;
  if (!query.isPending && !query.isError) {
    const todos = query.data ?? [];
    if (todos.length === 0) {
      listSection = (
        <Stack
          spacing={1}
          sx={{
            py: 4,
            px: 2,
            textAlign: 'center',
            alignItems: 'center',
          }}
        >
          <Typography variant="h6" component="p">
            No todos yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Add a task using the field above.
          </Typography>
        </Stack>
      );
    } else {
      listSection = (
        <List
          dense
          component="ul"
          aria-label="Todo list"
          sx={{ width: '100%', py: 0 }}
        >
          {todos.map((todo) => (
            <ListItem
              key={todo.id}
              component="li"
              alignItems="flex-start"
              sx={{
                flexWrap: 'wrap',
                wordBreak: 'break-word',
              }}
            >
              <ListItemText
                primary={todo.description}
                secondary={
                  <Chip
                    component="span"
                    size="small"
                    label={todo.completed ? 'Done' : 'Active'}
                    color={todo.completed ? 'success' : 'default'}
                    variant={todo.completed ? 'filled' : 'outlined'}
                    sx={{ mt: 0.5 }}
                  />
                }
              />
            </ListItem>
          ))}
        </List>
      );
    }
  }

  return (
    <Stack spacing={2}>
      <TodoAddForm />

      {query.isPending ? (
        <Box
          role="status"
          aria-live="polite"
          aria-busy="true"
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 4,
          }}
        >
          <CircularProgress aria-label="Loading todos" />
        </Box>
      ) : null}

      {query.isError ? (
        <Alert severity="error" role="alert">
          Could not load todos. Check the API and try again.
        </Alert>
      ) : null}

      {listSection}
    </Stack>
  );
}
