import type { UseMutationResult } from '@tanstack/react-query';
import DeleteIcon from '@mui/icons-material/Delete';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import { ApiError } from '../../api/api-error';
import { formatTodoCreatedAtForDisplay } from './format-todo-created-at';
import type { DeleteTodoVars } from './use-delete-todo';
import type { UpdateTodoCompletionVars } from './use-update-todo-completion';
import type { Todo } from './types';

const ARIA_LABEL_DESC_MAX = 80;

function truncateForLabel(description: string): string {
  return description.length > ARIA_LABEL_DESC_MAX
    ? `${description.slice(0, ARIA_LABEL_DESC_MAX)}…`
    : description;
}

function completionToggleLabel(description: string, completed: boolean): string {
  const d = truncateForLabel(description);
  return completed ? `Mark "${d}" as not done` : `Mark "${d}" as done`;
}

function deleteTodoLabel(description: string): string {
  return `Delete "${truncateForLabel(description)}"`;
}

export type TodoListItemProps = {
  todo: Todo;
  patch: UseMutationResult<Todo, Error, UpdateTodoCompletionVars>;
  remove: UseMutationResult<void, Error, DeleteTodoVars>;
  completionDisabled: boolean;
  deleteDisabled: boolean;
};

export function TodoListItem({
  todo,
  patch,
  remove,
  completionDisabled,
  deleteDisabled,
}: TodoListItemProps) {
  const showPatchError =
    patch.isError && patch.variables?.id === todo.id;
  const patchErrorMessage =
    patch.error instanceof ApiError
      ? patch.error.message
      : patch.error
        ? 'Request failed'
        : '';

  const showRemoveError =
    remove.isError && remove.variables?.id === todo.id;
  const removeErrorMessage =
    remove.error instanceof ApiError
      ? remove.error.message
      : remove.error
        ? 'Request failed'
        : '';

  function handleToggle() {
    if (patch.isError) patch.reset();
    if (remove.isError) remove.reset();
    patch.mutate({ id: todo.id, completed: !todo.completed });
  }

  function handleDelete() {
    if (remove.isError) remove.reset();
    if (patch.isError) patch.reset();
    remove.mutate({ id: todo.id });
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
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <IconButton
            edge="end"
            size="small"
            color="inherit"
            aria-label={deleteTodoLabel(todo.description)}
            disabled={deleteDisabled}
            onClick={handleDelete}
          >
            <DeleteIcon fontSize="small" aria-hidden />
          </IconButton>
          <Checkbox
            edge="end"
            checked={todo.completed}
            disabled={completionDisabled}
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
        </Box>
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
              <Typography
                component="time"
                dateTime={todo.createdAt}
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 0.75 }}
              >
                Created {formatTodoCreatedAtForDisplay(todo.createdAt)}
              </Typography>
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
        {showPatchError ? (
          <Alert severity="error" sx={{ mt: 1 }} role="alert">
            {patchErrorMessage}
          </Alert>
        ) : null}
        {showRemoveError ? (
          <Alert severity="error" sx={{ mt: 1 }} role="alert">
            {removeErrorMessage}
          </Alert>
        ) : null}
      </Box>
    </ListItem>
  );
}
