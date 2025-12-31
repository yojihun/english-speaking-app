"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from '../globals.css'; // Just ensuring imports work, though globals is in layout

export default function TeacherDashboard() {
    const [apiKey, setApiKey] = useState('');
    const [goal, setGoal] = useState('');
    const [expressions, setExpressions] = useState('');
    const [logs, setLogs] = useState([]);
    const [toast, setToast] = useState({ show: false, msg: '' });

    // Fetch data on mount
    useEffect(() => {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => {
                setApiKey(data.apiKey || '');
                setGoal(data.goal || '');
                setExpressions(data.expressions || '');
            });

        fetch('/api/logs')
            .then(res => res.json())
            .then(data => setLogs(data || []));
    }, []);

    const showToast = (msg) => {
        setToast({ show: true, msg });
        setTimeout(() => setToast({ show: false, msg: '' }), 3000);
    };

    const handleSaveSettings = async () => {
        await fetch('/api/settings', {
            method: 'POST',
            body: JSON.stringify({ apiKey, goal, expressions })
        });
        showToast('Classroom Settings Saved!');
    };

    const clearLogs = () => {
        // Ideally we'd have a DELETE endpoint, but for now just empty the list locally or strictly speak we need to implement delete on server.
        // For this prototype, I'll simple re-fetch or do nothing as backend delete isn't built yet.
        // Let's just alert for now.
        alert("Backend delete not implemented in this demo.");
    };

    return (
        <main>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', padding: '1rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 700, background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                    <i className="fa-solid fa-shapes"></i> OmniLingo
                </div>
                <nav>
                    <Link href="/" className="nav-link">Student View</Link>
                    <Link href="/teacher" className="nav-link active" style={{ color: 'var(--text-main)', marginLeft: '2rem', textDecoration: 'none' }}>Teacher Dashboard</Link>
                </nav>
            </header>

            <section className="card">
                <h1>Classroom Settings</h1>
                <p>Configure the current learning session for your students.</p>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="label">API Key Configuration</label>
                    <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Enter Gemini API Key"
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="label">Learning Goal</label>
                    <input
                        type="text"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder="e.g., Ordering coffee"
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="label">Target Expressions</label>
                    <textarea
                        rows="3"
                        value={expressions}
                        onChange={(e) => setExpressions(e.target.value)}
                    />
                </div>

                <button onClick={handleSaveSettings}>Save Configuration</button>
            </section>

            <section className="card">
                <h2>Student Transcripts</h2>
                <div id="logsContainer">
                    {logs.length === 0 ? <p className="text-center">No transcripts available yet.</p> : (
                        logs.map((log, i) => (
                            <div key={i} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                    {new Date(log.timestamp).toLocaleString()}
                                </div>
                                {log.transcript.map((entry, j) => (
                                    <div key={j} style={{ marginBottom: '0.5rem' }}>
                                        <strong style={{ color: entry.role === 'user' ? 'var(--accent-color)' : 'var(--success-color)' }}>
                                            {entry.role === 'user' ? 'Student' : 'Bot'}:
                                        </strong> {entry.text}
                                    </div>
                                ))}
                            </div>
                        ))
                    )}
                </div>
            </section>

            {/* Toast */}
            <div className={`toast ${toast.show ? 'show' : ''}`}>{toast.msg}</div>
        </main>
    );
}
