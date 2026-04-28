import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { type FormEvent, useState } from 'react';

import { ApiError } from '../../api/api-error';
import { TODO_DESCRIPTION_MAX_LENGTH } from './constants';
import { useCreateTodo } from './use-create-todo';

export function TodoAddForm() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const create = useCreateTodo();

  const trimmed = value.trim();
  const lengthError =
    trimmed.length > TODO_DESCRIPTION_MAX_LENGTH
      ? `Description must be at most ${TODO_DESCRIPTION_MAX_LENGTH} characters`
      : '';
  const emptyError =
    touched && trimmed.length === 0 ? 'Description is required' : '';
  const clientError = lengthError || emptyError;

  const serverError =
    create.isError && create.error instanceof ApiError
      ? create.error.message
      : create.isError
        ? 'Request failed'
        : '';

  const displayHelper = clientError || serverError || undefined;
  const showError = Boolean(displayHelper);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!trimmed) return;
    if (trimmed.length > TODO_DESCRIPTION_MAX_LENGTH) return;

    create.mutate(trimmed, {
      onSuccess: () => {
        setValue('');
        setTouched(false);
      },
    });
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={1}>
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}
      >
        <TextField
          label="New todo"
          name="description"
          value={value}
          onChange={(ev) => {
            setValue(ev.target.value);
            if (create.isError) create.reset();
          }}
          onBlur={() => setTouched(true)}
          fullWidth
          size="small"
          multiline
          maxRows={3}
          slotProps={{
            htmlInput: { maxLength: TODO_DESCRIPTION_MAX_LENGTH },
            formHelperText:
              serverError && showError
                ? { role: 'alert' as const }
                : undefined,
          }}
          error={showError}
          helperText={displayHelper}
          disabled={create.isPending}
          sx={{ flex: '1 1 200px', minWidth: 0 }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={
            create.isPending ||
            trimmed.length === 0 ||
            trimmed.length > TODO_DESCRIPTION_MAX_LENGTH
          }
          sx={{ flexShrink: 0 }}
        >
          Add
        </Button>
      </Stack>
      {create.isError && !create.isPending ? (
        <Button
          type="button"
          variant="outlined"
          size="small"
          onClick={() => create.reset()}
        >
          Try again
        </Button>
      ) : null}
      </Stack>
    </Box>
  );
}
