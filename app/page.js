
'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [fanClub, setFanClub] = useState('');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Mock Fan Clubs List (In real app, could fetch from DB)
  const fanClubs = [
    { id: 'club_a', name: 'Friend A Fan Club' },
    { id: 'club_b', name: 'Friend B Fan Club' },
    { id: 'club_c', name: 'Friend C Fan Club' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fanClub || !file) {
      setMessage({ type: 'error', text: 'Please select a club and a file.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch(
        `/api/upload?filename=${encodeURIComponent(file.name)}&fanClub=${encodeURIComponent(fanClub)}&caption=${encodeURIComponent(caption)}`,
        {
          method: 'POST',
          body: file,
        }
      );

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      await response.json();
      setMessage({ type: 'success', text: 'Uploaded successfully! Will be posted on Friday.' });

      // Reset form
      setFile(null);
      setCaption('');
      setFanClub('');
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to upload. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Fanbase Assistant</h1>
        <p className="subtitle">Automate your fan club content flow.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label">Select Fan Club</label>
            <select
              className="select"
              value={fanClub}
              onChange={(e) => setFanClub(e.target.value)}
              required
            >
              <option value="" disabled>Choose a club...</option>
              {fanClubs.map(club => (
                <option key={club.id} value={club.name}>{club.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="label">Upload Content</label>
            <div className="file-input-wrapper">
              <input
                ref={fileInputRef}
                type="file"
                className="input"
                onChange={(e) => setFile(e.target.files?.[0])}
                accept="image/*,video/*"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Caption (Optional)</label>
            <textarea
              className="textarea"
              rows="3"
              placeholder="Write a sweet message..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Uploading...' : 'Schedule Post'}
          </button>
        </form>

        {message && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
