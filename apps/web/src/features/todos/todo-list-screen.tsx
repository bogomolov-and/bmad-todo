import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { TodoAddForm } from './todo-add-form';
import { TodoListItem } from './todo-list-item';
import { useDeleteTodo } from './use-delete-todo';
import { useTodosList } from './use-todos-list';
import { useUpdateTodoCompletion } from './use-update-todo-completion';

export function TodoListScreen() {
  const query = useTodosList();
  const patchCompletion = useUpdateTodoCompletion();
  const removeTodo = useDeleteTodo();
  const completionDisabled =
    patchCompletion.isPending || removeTodo.isPending;
  const deleteDisabled = patchCompletion.isPending || removeTodo.isPending;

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
            <TodoListItem
              key={todo.id}
              todo={todo}
              patch={patchCompletion}
              remove={removeTodo}
              completionDisabled={completionDisabled}
              deleteDisabled={deleteDisabled}
            />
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
