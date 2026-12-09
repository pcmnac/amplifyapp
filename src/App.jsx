import { useCallback, useEffect, useState } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import './App.css';
import { addNote, fetchNotes, removeNote, uploadImage } from './notes.js';

const initialFormState = { name: '', description: '', image: '' };

function Notes({ signOut }) {
  const [notes, setNotes] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');

  const run = useCallback(async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchNotes().then(
      (items) => {
        if (!cancelled) setNotes(items);
      },
      (err) => {
        if (!cancelled) setError(err?.message || 'Could not load the notes.');
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    run(async () => {
      const image = await uploadImage(file);
      setFormData((data) => ({ ...data, image }));
    });
  };

  const createNote = () => {
    if (!formData.name || !formData.description) return;
    run(async () => {
      const note = await addNote(formData);
      setNotes((current) => [...current, note]);
      setFormData(initialFormState);
    });
  };

  const deleteNote = ({ id }) => {
    run(async () => {
      await removeNote(id);
      setNotes((current) => current.filter((note) => note.id !== id));
    });
  };

  return (
    <div className="App">
      <h1>My Notes App</h1>
      {error && <p role="alert">{error}</p>}
      <input
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Note name"
        value={formData.name}
      />
      <input
        onChange={(e) =>
          setFormData({ ...formData, description: e.target.value })
        }
        placeholder="Note description"
        value={formData.description}
      />
      <input type="file" accept="image/*" onChange={onFileChange} />
      <button onClick={createNote}>Create Note</button>
      <div style={{ marginBottom: 30 }}>
        {notes.map((note) => (
          <div key={note.id || note.name}>
            <h2>{note.name}</h2>
            <p>{note.description}</p>
            <button onClick={() => deleteNote(note)}>Delete note</button>
            {note.image && (
              <img src={note.image} alt={note.name} style={{ width: 400 }} />
            )}
          </div>
        ))}
      </div>
      <button onClick={signOut}>Sign out</button>
    </div>
  );
}

export default function App() {
  return (
    <Authenticator>
      {({ signOut }) => <Notes signOut={signOut} />}
    </Authenticator>
  );
}
