import { generateClient } from 'aws-amplify/api';
import { getUrl, uploadData } from 'aws-amplify/storage';
import { listNotes } from './graphql/queries.js';
import { createNote, deleteNote } from './graphql/mutations.js';

// Same prefix the original app wrote to (Amplify "public" access level, key = file name).
const STORAGE_PREFIX = 'public/';

let client;
const graphql = (options) => (client ??= generateClient()).graphql(options);

async function imageUrl(image) {
  const { url } = await getUrl({ path: `${STORAGE_PREFIX}${image}` });
  return url.toString();
}

/** Lists the notes, replacing each stored image file name by a signed URL. */
export async function fetchNotes() {
  const { data } = await graphql({ query: listNotes });
  return Promise.all(
    data.listNotes.items.map(async (note) =>
      note.image ? { ...note, image: await imageUrl(note.image) } : note,
    ),
  );
}

/** Creates a note and returns it the way the list shows it (image as a signed URL). */
export async function addNote({ name, description, image }) {
  const input = { name, description };
  if (image) input.image = image;
  await graphql({ query: createNote, variables: { input } });
  return image ? { ...input, image: await imageUrl(image) } : input;
}

export async function removeNote(id) {
  await graphql({ query: deleteNote, variables: { input: { id } } });
}

/** Uploads a file under its own name and returns that name. */
export async function uploadImage(file) {
  await uploadData({ path: `${STORAGE_PREFIX}${file.name}`, data: file })
    .result;
  return file.name;
}
