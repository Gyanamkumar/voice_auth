// src/components/LoginVoice.jsx
import React, { useState, useRef } from 'react';
import api from '../services/api'; // Import your API service
import { verifyUser } from '../services/api';

import styles from './LoginVoice.module.css';
import cardStyles from './Card.module.css';

export default function LoginVoice() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [status, setStatus] = useState('Idle');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(blob);
        audioChunksRef.current = [];
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setStatus('Recording...');
    } catch (err) {
      console.error('Error starting recording:', err);
      setStatus('Error: Could not access microphone.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus('Recording stopped. Ready to verify.');
    }
  };

  const handleVerify = async () => {
    if (!audioBlob) {
      setStatus('No audio recorded.');
      return;
    }

    setStatus('Verifying...');
    const formData = new FormData();
    formData.append('voiceSample', audioBlob, 'voice.wav');
    // You might also need to send a user ID
    // formData.append('userId', 'some-user-id');

    try {
      // This 'verify-voice' endpoint must exist on your backend
      const response = await api.post('/verify-voice', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Assuming backend returns { success: true, user: 'John Doe', confidence: 0.95 }
      setStatus(`Verification Success: Welcome, ${response.data.user}! (Confidence: ${response.data.confidence})`);
    } catch (error) {
      console.error('Verification failed:', error);
      // Assuming error response is { error: 'Spoof detected' }
      setStatus(`Verification Failed: ${error.response?.data?.error || 'Unknown error'}`);
    }
    const userId = 'user123';
    const data = await verifyUser(userId, audioBlob);
  };

  return (
   // Combine class names
    <div className={`${cardStyles.card} ${styles.loginCard}`}>
      <h2 className={cardStyles.cardTitle}>Voice Login</h2>
      <p className={styles.status}>
        <strong>Status:</strong> {status}
      </p>

      <div className={styles.buttonGroup}>
        <button 
          onClick={startRecording} 
          disabled={isRecording}
          className={`${styles.button} ${styles.buttonPrimary}`}
        >
          Start Recording
        </button>

        <button 
          onClick={stopRecording} 
          disabled={!isRecording}
          className={`${styles.button} ${styles.buttonSecondary}`}
        >
          Stop Recording
        </button>

        <button 
          onClick={handleVerify} 
          disabled={isRecording || !audioBlob}
          className={`${styles.button} ${styles.buttonSecondary}`}
        >
          Verify Voice
        </button>
      </div>

      {audioBlob && (
        <audio 
          src={URL.createObjectURL(audioBlob)} 
          controls 
          className={styles.audioPlayer} 
        />
      )}
    </div>
  );
}