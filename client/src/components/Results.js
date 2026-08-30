// client/src/components/Results.js - WITH SOUND
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { playSoundIfEnabled } from '../utils/sound';
import './Results.css';

const Results = ({ questions, userAnswers, onReset }) => {
  const [showConfetti, setShowConfetti] = useState(true);
  const [soundsPlayed, setSoundsPlayed] = useState(false);
  
  const correctCount = userAnswers.filter(a => a.correct).length;
  const totalQuestions = questions.length;
  const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

  useEffect(() => {
    // Play sounds when results load
    if (!soundsPlayed) {
      if (scorePercentage >= 80) {
        // High score - play celebration
        setTimeout(() => playSoundIfEnabled('celebration'), 300);
        setTimeout(() => playSoundIfEnabled('confetti'), 800);
      } else if (scorePercentage >= 50) {
        // Good score - play happy sound
        setTimeout(() => playSoundIfEnabled('correct'), 500);
      } else {
        // Encouraging sound
        setTimeout(() => playSoundIfEnabled('start'), 500);
      }
      setSoundsPlayed(true);
    }

    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, [scorePercentage, soundsPlayed]);

  const getScoreMessage = () => {
    if (scorePercentage === 100) return "🌟 Perfect Score! You're a genius! 🌟";
    if (scorePercentage >= 80) return "🎉 Excellent work! Keep it up! 🎉";
    if (scorePercentage >= 60) return "💪 Good job! You're learning well! 💪";
    if (scorePercentage >= 40) return "📚 Keep practicing! You'll get better! 📚";
    return "🌱 Every mistake is a learning opportunity! Keep going! 🌱";
  };

  const getStarRating = () => {
    const stars = Math.ceil(correctCount / (totalQuestions / 5));
    return '⭐'.repeat(Math.min(stars, 5));
  };

  return (
    <div className="results-container">
      {showConfetti && <Confetti recycle={true} numberOfPieces={200} />}
      
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="results-card"
      >
        <div className="results-header">
          <div className="results-emoji">🏆</div>
          <h2>Quiz Complete!</h2>
        </div>

        <div className="score-section">
          <div className="score-circle">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="12"/>
              <motion.circle 
                cx="60" cy="60" r="54" fill="none" 
                stroke="#6c63ff" strokeWidth="12"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: scorePercentage / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                style={{ strokeDasharray: 339.292, strokeDashoffset: 0 }}
              />
            </svg>
            <div className="score-text">
              <span className="score-number">{correctCount}</span>
              <span className="score-total">/{totalQuestions}</span>
            </div>
          </div>

          <motion.div 
            className="score-details"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="star-rating">{getStarRating()}</div>
            <p className="score-message">{getScoreMessage()}</p>
            <p className="score-percentage">{scorePercentage}%</p>
          </motion.div>
        </div>

        <div className="answer-review">
          <h3>📝 Review Your Answers</h3>
          {userAnswers.map((answer, index) => (
            <motion.div 
              key={index}
              className="review-item"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="review-question">
                <span className="review-number">{index + 1}.</span>
                <span>{answer.question}</span>
              </div>
              <div className="review-answer">
                <span className={`review-status ${answer.correct ? 'status-correct' : 'status-incorrect'}`}>
                  {answer.correct ? '✅' : '❌'}
                </span>
                <span>Your answer: {answer.userAnswer}</span>
                {!answer.correct && (
                  <span className="correct-answer">
                    Correct: {questions[index].correctAnswer}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.button 
          className="reset-button"
          onClick={() => {
            playSoundIfEnabled('click');
            onReset();
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🎮 Play Again
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Results;