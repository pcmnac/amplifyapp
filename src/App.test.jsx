import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@aws-amplify/ui-react', () => ({
  Authenticator: ({ children }) => children({ signOut: vi.fn() }),
}));
vi.mock('@aws-amplify/ui-react/styles.css', () => ({}));
const notes = vi.hoisted(() => ({
  fetchNotes: vi.fn(),
  addNote: vi.fn(),
  removeNote: vi.fn(),
  uploadImage: vi.fn(),
}));
vi.mock('./notes.js', () => notes);

const { default: App } = await import('./App.jsx');

describe('App', () => {
  it('shows the notes and deletes one', async () => {
    notes.fetchNotes.mockResolvedValue([
      { id: '1', name: 'Shopping', description: 'milk' },
    ]);
    notes.removeNote.mockResolvedValue();
    render(<App />);
    expect(await screen.findByText('Shopping')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete note' }));
    await waitFor(() =>
      expect(screen.queryByText('Shopping')).not.toBeInTheDocument(),
    );
    expect(notes.removeNote).toHaveBeenCalledWith('1');
  });

  it('creates a note only with a name and a description', async () => {
    notes.fetchNotes.mockResolvedValue([]);
    notes.addNote.mockResolvedValue({ name: 'New', description: 'text' });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Create Note' }));
    expect(notes.addNote).not.toHaveBeenCalled();
    await userEvent.type(screen.getByPlaceholderText('Note name'), 'New');
    await userEvent.type(
      screen.getByPlaceholderText('Note description'),
      'text',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Create Note' }));
    expect(await screen.findByText('New')).toBeInTheDocument();
  });

  it('shows an error when loading fails', async () => {
    notes.fetchNotes.mockRejectedValue(new Error('network down'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('network down');
  });
});
