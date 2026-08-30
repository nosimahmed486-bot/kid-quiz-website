// client/src/App.js - CLEAN VERSION
import React, { useState, useEffect } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import Quiz from './components/Quiz';
import Results from './components/Results';
import { isSoundEnabled, toggleSound, playSoundIfEnabled } from './utils/sound';

function App() {
  const [questions, setQuestions] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  const handleToggleSound = () => {
    const newState = toggleSound();
    setSoundOn(newState);
    if (newState) {
      playSoundIfEnabled('click');
    }
  };

  const handleQuizGenerated = (generatedQuestions) => {
    setQuestions(generatedQuestions);
    setShowQuiz(true);
    setShowResults(false);
    setUserAnswers([]);
    setTimeout(() => playSoundIfEnabled('start'), 300);
  };

  const handleQuizComplete = (answers) => {
    setUserAnswers(answers);
    setShowQuiz(false);
    setShowResults(true);
  };

  const handleReset = () => {
    setQuestions([]);
    setShowQuiz(false);
    setShowResults(false);
    setUserAnswers([]);
    playSoundIfEnabled('click');
  };

  return (
    <div className="App">
      {/* Floating emojis in background */}
      <div className="floating-emoji">⭐</div>
      <div className="floating-emoji">🌈</div>
      <div className="floating-emoji">🎈</div>
      <div className="floating-emoji">🎨</div>
      <div className="floating-emoji">🦄</div>
      <div className="floating-emoji">🌟</div>
      <div className="floating-emoji">🎪</div>
      <div className="floating-emoji">🧸</div>
      <div className="floating-emoji">🎠</div>
      <div className="floating-emoji">🌈</div>

      <header className="App-header">
        <h1>🌟 Quiz Time! 🌟</h1>
        <p className="subtitle">Learn with fun! 🎉</p>
      </header>

      {/* Sound Toggle Button - Outside header for better positioning */}
      <button 
        className="sound-toggle"
        onClick={handleToggleSound}
        aria-label="Toggle sound"
      >
        {soundOn ? '🔊' : '🔇'}
      </button>

      <main className="App-main">
        {!showQuiz && !showResults && (
          <FileUpload 
            onQuizGenerated={handleQuizGenerated} 
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
        )}

        {showQuiz && !showResults && (
          <Quiz 
            questions={questions} 
            onComplete={handleQuizComplete}
          />
        )}

        {showResults && (
          <Results 
            questions={questions} 
            userAnswers={userAnswers}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}

export default App;