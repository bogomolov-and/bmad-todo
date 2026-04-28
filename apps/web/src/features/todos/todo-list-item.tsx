import type { UseMutationResult } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

import { ApiError } from '../../api/api-error';
import type { UpdateTodoCompletionVars } from './use-update-todo-completion';
import type { Todo } from './types';

const ARIA_LABEL_DESC_MAX = 80;

function completionToggleLabel(description: string, completed: boolean): string {
  const d =
    description.length > ARIA_LABEL_DESC_MAX
      ? `${description.slice(0, ARIA_LABEL_DESC_MAX)}…`
      : description;
  return completed ? `Mark "${d}" as not done` : `Mark "${d}" as done`;
}

export type TodoListItemProps = {
  todo: Todo;
  patch: UseMutationResult<Todo, Error, UpdateTodoCompletionVars>;
};

export function TodoListItem({ todo, patch }: TodoListItemProps) {
  const showRowError =
    patch.isError && patch.variables?.id === todo.id;
  const rowErrorMessage =
    patch.error instanceof ApiError
      ? patch.error.message
      : patch.error
        ? 'Request failed'
        : '';

  function handleToggle() {
    if (patch.isError) patch.reset();
    patch.mutate({ id: todo.id, completed: !todo.completed });
  }

  return (
    <ListItem
      component="li"
      alignItems="flex-start"
      sx={{
        flexWrap: 'wrap',
        wordBreak: 'break-word',
      }}
      secondaryAction={
        <Checkbox
          edge="end"
          checked={todo.completed}
          disabled={patch.isPending}
          onChange={handleToggle}
          slotProps={{
            input: {
              'aria-label': completionToggleLabel(
                todo.description,
                todo.completed,
              ),
            },
          }}
        />
      }
    >
      <Box sx={{ flex: '1 1 auto', minWidth: 0, pr: 1 }}>
        <ListItemText
          primary={todo.description}
          secondary={
            <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
              <Chip
                component="span"
                size="small"
                label={todo.completed ? 'Done' : 'Active'}
                color={todo.completed ? 'success' : 'default'}
                variant={todo.completed ? 'filled' : 'outlined'}
              />
            </Box>
          }
          sx={{
            '& .MuiListItemText-primary': {
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: (theme) =>
                todo.completed
                  ? theme.palette.text.secondary
                  : theme.palette.text.primary,
            },
          }}
        />
        {showRowError ? (
          <Alert severity="error" sx={{ mt: 1 }} role="alert">
            {rowErrorMessage}
          </Alert>
        ) : null}
      </Box>
    </ListItem>
  );
}
