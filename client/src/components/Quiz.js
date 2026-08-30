// client/src/components/Quiz.js - CLEANED VERSION
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSoundIfEnabled } from '../utils/sound';
import './Quiz.css';

const Quiz = ({ questions, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;

  const handleAnswerClick = (answer) => {
    if (selectedAnswer !== null) return;

    const correct = answer === currentQuestion.correctAnswer;
    setSelectedAnswer(answer);
    setIsCorrect(correct);
    setShowFeedback(true);

    // Play sound with a small delay for better effect
    setTimeout(() => {
      if (correct) {
        playSoundIfEnabled('correct');
      } else {
        playSoundIfEnabled('wrong');
      }
    }, 100);

    setTimeout(() => {
      setUserAnswers([...userAnswers, { 
        question: currentQuestion.question, 
        userAnswer: answer, 
        correct: correct 
      }]);

      setSelectedAnswer(null);
      setIsCorrect(null);
      setShowFeedback(false);

      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        const finalAnswers = [...userAnswers, { 
          question: currentQuestion.question, 
          userAnswer: answer, 
          correct: correct 
        }];
        onComplete(finalAnswers);
      }
    }, 1600);
  };

  const getOptionLabel = (index) => {
    return String.fromCharCode(65 + index);
  };

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setUserAnswers([]);
    setShowFeedback(false);
    
    // Play start sound when quiz loads
    setTimeout(() => {
      playSoundIfEnabled('start');
    }, 300);
  }, [questions]);

  if (!questions || questions.length === 0) {
    return <div>No questions available</div>;
  }

  return (
    <div className="quiz-container">
      <div className="quiz-progress">
        <span className="question-counter">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </span>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
          ></div>
        </div>
      </div>

      <motion.div
        key={currentQuestionIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="question-card"
      >
        <h2 className="question-text">{currentQuestion.question}</h2>

        <div className="options-grid">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const isCorrectAnswer = option === currentQuestion.correctAnswer;
            
            let buttonClass = 'option-button';
            if (showFeedback && isSelected) {
              buttonClass += isCorrect ? ' correct' : ' incorrect';
            } else if (showFeedback && isSelected === false && isCorrectAnswer) {
              buttonClass += ' show-correct';
            }

            return (
              <motion.button
                key={index}
                className={buttonClass}
                onClick={() => handleAnswerClick(option)}
                disabled={showFeedback}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="option-label">{getOptionLabel(index)}</span>
                {option}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {showFeedback && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className={`feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}
            >
              <div className="feedback-emoji">
                {isCorrect ? '🎉' : '😊'}
              </div>
              <div className="feedback-text">
                {isCorrect ? 'Great job! 🌟' : 'Not quite! Keep trying!'}
                {!isCorrect && currentQuestion.explanation && (
                  <span className="explanation">
                    💡 {currentQuestion.explanation}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Quiz;