import { beforeEach, describe, expect, it, vi } from 'vitest';

const graphql = vi.fn();
const getUrl = vi.fn(async ({ path }) => ({
  url: new URL(`https://s3.example.test/${path}?sig=1`),
}));
const uploadData = vi.fn(() => ({ result: Promise.resolve({}) }));

vi.mock('aws-amplify/api', () => ({ generateClient: () => ({ graphql }) }));
vi.mock('aws-amplify/storage', () => ({ getUrl, uploadData }));

const { addNote, fetchNotes, removeNote, uploadImage } =
  await import('./notes.js');

describe('notes data access', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists notes and swaps stored image names for signed URLs', async () => {
    graphql.mockResolvedValue({
      data: {
        listNotes: {
          items: [
            { id: '1', name: 'a', description: 'd', image: 'cat.png' },
            { id: '2', name: 'b', description: 'd', image: null },
          ],
        },
      },
    });
    const notes = await fetchNotes();
    expect(getUrl).toHaveBeenCalledTimes(1);
    expect(getUrl).toHaveBeenCalledWith({ path: 'public/cat.png' });
    expect(notes[0].image).toBe('https://s3.example.test/public/cat.png?sig=1');
    expect(notes[1].image).toBeNull();
  });

  it('creates a note without an image field when none was uploaded', async () => {
    graphql.mockResolvedValue({});
    const note = await addNote({ name: 'n', description: 'd', image: '' });
    expect(graphql.mock.calls[0][0].variables).toEqual({
      input: { name: 'n', description: 'd' },
    });
    expect(note).toEqual({ name: 'n', description: 'd' });
  });

  it('creates a note with its image resolved to a URL', async () => {
    graphql.mockResolvedValue({});
    const note = await addNote({
      name: 'n',
      description: 'd',
      image: 'cat.png',
    });
    expect(graphql.mock.calls[0][0].variables.input.image).toBe('cat.png');
    expect(note.image).toContain('public/cat.png');
  });

  it('deletes a note by id', async () => {
    graphql.mockResolvedValue({});
    await removeNote('42');
    expect(graphql.mock.calls[0][0].variables).toEqual({ input: { id: '42' } });
  });

  it('uploads under the public prefix and returns the file name', async () => {
    const file = new File(['x'], 'cat.png', { type: 'image/png' });
    expect(await uploadImage(file)).toBe('cat.png');
    expect(uploadData).toHaveBeenCalledWith({
      path: 'public/cat.png',
      data: file,
    });
  });
});
