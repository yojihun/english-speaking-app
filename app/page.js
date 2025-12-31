"use client";

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { GoogleGenerativeAI } from "@google/generative-ai";

export default function StudentPage() {
    const [settings, setSettings] = useState({ apiKey: '', goal: 'Loading...', expressions: '' });
    const [chat, setChat] = useState([{ role: 'bot', text: 'Hello! Tap the mic to start.' }]);
    const [isListening, setIsListening] = useState(false);
    const [status, setStatus] = useState('Ready to listen...');

    const recognitionRef = useRef(null);

    // Fetch settings on mount
    useEffect(() => {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => setSettings(data));

        // Init Speech
        if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.lang = 'en-US';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onstart = () => { setIsListening(true); setStatus('Listening...'); };
            recognition.onend = () => { setIsListening(false); setStatus('Click mic to reply'); };
            recognition.onresult = (event) => handleUserMessage(event.results[0][0].transcript);

            recognitionRef.current = recognition;
        }
    }, []);

    const toggleMic = () => {
        if (!recognitionRef.current) return alert("Browser not supported");
        if (isListening) recognitionRef.current.stop();
        else recognitionRef.current.start();
    };

    const handleUserMessage = async (text) => {
        const newChat = [...chat, { role: 'user', text }];
        setChat(prev => [...prev, { role: 'user', text }]);

        if (!settings.apiKey) {
            const msg = "Please ask teacher to set API Key.";
            setChat(prev => [...prev, { role: 'bot', text: msg }]);
            speak(msg);
            return;
        }

        setStatus("Thinking...");

        try {
            const genAI = new GoogleGenerativeAI(settings.apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `
        Roleplay Teacher. Goal: ${settings.goal}. Expressions: ${settings.expressions}.
        Student said: "${text}".
        Reply naturally in 1-2 sentences. Correct grammar gently if needed.
      `;

            const result = await model.generateContent(prompt);
            const responseText = await result.response.text();

            setChat(prev => [...prev, { role: 'bot', text: responseText }]);
            setStatus("Speaking...");
            speak(responseText);

            // Save Log
            // Note: In a real app we'd save the whole session at the end or incrementally.
            // Here we just fire-and-forget a log update strictly for the last exchange for simplicity in this demo.
            // Ideally we'd maintain a Session ID.
            saveLog(text, responseText);

        } catch (e) {
            console.error(e);
            setStatus("Error connecting to AI");
        }
    };

    const saveLog = async (userText, botText) => {
        await fetch('/api/logs', {
            method: 'POST',
            body: JSON.stringify({
                timestamp: Date.now(),
                transcript: [
                    { role: 'user', text: userText },
                    { role: 'bot', text: botText }
                ]
            })
        });
    };

    const speak = (text) => {
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        synth.speak(utterance);
        setStatus("Click mic to reply");
    };

    return (
        <main>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', padding: '1rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 700, background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                    <i className="fa-solid fa-shapes"></i> OmniLingo
                </div>
                <nav>
                    <Link href="/" className="nav-link active" style={{ color: 'var(--text-main)', marginLeft: '2rem', textDecoration: 'none' }}>Student View</Link>
                    <Link href="/teacher" className="nav-link">Teacher Dashboard</Link>
                </nav>
            </header>

            <section className="card">
                <div className="flex justify-between" style={{ alignItems: 'flex-start', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                        <span className="label">Current Goal</span>
                        <h2>{settings.goal}</h2>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <span className="label">Target Expressions</span>
                        <p style={{ fontSize: '0.9rem', maxWidth: '300px', marginLeft: 'auto' }}>{settings.expressions}</p>
                    </div>
                </div>

                <div className="chat-container" style={{ height: '400px', overflowY: 'auto', padding: '1rem', borderRadius: '16px', background: 'rgba(15, 23, 42, 0.3)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {chat.map((msg, i) => (
                        <div key={i} className={`message ${msg.role}`} style={{
                            alignSelf: msg.role === 'bot' ? 'flex-start' : 'flex-end',
                            background: msg.role === 'bot' ? 'rgba(255, 255, 255, 0.1)' : 'var(--primary-gradient)',
                            borderRadius: msg.role === 'bot' ? '16px 16px 16px 0' : '16px 16px 0 16px',
                            padding: '1rem', maxWidth: '80%'
                        }}>
                            <p>{msg.text}</p>
                        </div>
                    ))}
                </div>

                <div className="voice-controls" style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                    <button
                        onClick={toggleMic}
                        className={`mic-button ${isListening ? 'listening' : ''}`}
                        style={{
                            width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', padding: 0,
                            background: isListening ? 'var(--danger-color)' : 'var(--primary-gradient)'
                        }}
                    >
                        <i className="fa-solid fa-microphone"></i>
                    </button>
                </div>
                <p className="text-center mt-4" style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', opacity: 0.7 }}>{status}</p>
            </section>
        </main>
    );
}
