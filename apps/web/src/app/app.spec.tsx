import { render } from '@testing-library/react';

import App from './app';

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeTruthy();
  });

  it('should show app title', () => {
    const { getByRole } = render(<App />);
    expect(getByRole('heading', { name: /nf-todo/i })).toBeTruthy();
  });
});
