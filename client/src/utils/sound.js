// client/src/utils/sound.js - KID FRIENDLY SOUNDS

let audioContext = null;

// Initialize audio context on user interaction
const initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

// Play a simple tone with more kid-friendly parameters
const playTone = (frequency, duration, type = 'sine', volume = 0.4, delay = 0) => {
  try {
    const ctx = initAudio();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
    
    gainNode.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration);
    
    return true;
  } catch (error) {
    console.log('Sound error:', error);
    return false;
  }
};

// 🎉 CORRECT ANSWER - Happy "Ding Dong" sound (like a doorbell)
export const playCorrectSound = () => {
  try {
    // Play a happy two-note melody
    setTimeout(() => playTone(880, 0.15, 'sine', 0.4), 0);   // A5
    setTimeout(() => playTone(1100, 0.25, 'sine', 0.4), 150); // C#6
    setTimeout(() => playTone(1320, 0.3, 'sine', 0.5), 300); // E6
    
    // Add a little sparkle effect
    setTimeout(() => playTone(1760, 0.1, 'sine', 0.2), 450); // A6
    return true;
  } catch (error) {
    console.log('Correct sound error:', error);
    return false;
  }
};

// 😊 WRONG ANSWER - Gentle "Whoops" sound (not scary!)
export const playWrongSound = () => {
  try {
    // Play a gentle descending sound like "whoops"
    setTimeout(() => playTone(523, 0.2, 'sine', 0.3), 0);   // C5
    setTimeout(() => playTone(440, 0.2, 'sine', 0.3), 150); // A4
    setTimeout(() => playTone(370, 0.3, 'sine', 0.3), 300); // F#4
    
    // Add a gentle "boing" effect
    setTimeout(() => playTone(300, 0.15, 'sine', 0.15), 450);
    return true;
  } catch (error) {
    console.log('Wrong sound error:', error);
    return false;
  }
};

// 🎊 CELEBRATION - Fun cartoon-style melody for high scores
export const playCelebrationSound = () => {
  try {
    // Fun ascending melody like "Happy Birthday" style
    const notes = [523, 587, 659, 784, 880, 988, 1047];
    const durations = [0.12, 0.12, 0.12, 0.15, 0.15, 0.2, 0.3];
    const volumes = [0.3, 0.3, 0.35, 0.35, 0.4, 0.4, 0.5];
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        playTone(freq, durations[index], 'sine', volumes[index]);
      }, index * 120);
    });
    
    // Add a cheerful ending
    setTimeout(() => playTone(1047, 0.4, 'sine', 0.4), notes.length * 120 + 100);
    
    return true;
  } catch (error) {
    console.log('Celebration sound error:', error);
    return false;
  }
};

// 🎮 GAME START - Fun "Ready, Set, Go!" sound
export const playStartSound = () => {
  try {
    // "Ready" - three quick notes
    setTimeout(() => playTone(440, 0.1, 'sine', 0.25), 0);   // A4
    setTimeout(() => playTone(554, 0.1, 'sine', 0.25), 150); // C#5
    setTimeout(() => playTone(659, 0.15, 'sine', 0.3), 300); // E5
    
    // "Set" - a little pause then
    setTimeout(() => playTone(784, 0.15, 'sine', 0.35), 500); // G5
    
    // "Go!" - final exciting note
    setTimeout(() => playTone(988, 0.3, 'sine', 0.4), 700); // B5
    
    return true;
  } catch (error) {
    console.log('Start sound error:', error);
    return false;
  }
};

// 👆 CLICK SOUND - Fun "Pop" sound
export const playClickSound = () => {
  try {
    playTone(600, 0.06, 'sine', 0.2);
    setTimeout(() => playTone(800, 0.06, 'sine', 0.15), 80);
    return true;
  } catch (error) {
    console.log('Click sound error:', error);
    return false;
  }
};

// 🎪 CONFETTI - Exciting "Sparkle" sound
export const playConfettiSound = () => {
  try {
    // Quick random sparkles
    const notes = [660, 880, 1100, 1320, 880, 1100, 1320, 1760];
    const durations = [0.08, 0.08, 0.08, 0.1, 0.08, 0.08, 0.1, 0.15];
    const volumes = [0.2, 0.2, 0.25, 0.25, 0.2, 0.25, 0.3, 0.35];
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        playTone(freq, durations[index], 'sine', volumes[index]);
      }, index * 60);
    });
    
    return true;
  } catch (error) {
    console.log('Confetti sound error:', error);
    return false;
  }
};

// 🎵 LEVEL UP - Encouraging sound for good progress
export const playLevelUpSound = () => {
  try {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        playTone(freq, 0.15, 'sine', 0.3);
      }, index * 100);
    });
    return true;
  } catch (error) {
    console.log('Level up sound error:', error);
    return false;
  }
};

// Sound effects map
export const playSoundEffect = (type) => {
  switch(type) {
    case 'correct': return playCorrectSound();
    case 'wrong': return playWrongSound();
    case 'celebration': return playCelebrationSound();
    case 'start': return playStartSound();
    case 'click': return playClickSound();
    case 'confetti': return playConfettiSound();
    case 'levelup': return playLevelUpSound();
    default: return false;
  }
};

// Sound toggle functions
let soundEnabled = true;

export const toggleSound = () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem('soundEnabled', JSON.stringify(soundEnabled));
  return soundEnabled;
};

export const isSoundEnabled = () => {
  const saved = localStorage.getItem('soundEnabled');
  if (saved !== null) {
    soundEnabled = JSON.parse(saved);
  }
  return soundEnabled;
};

export const playSoundIfEnabled = (type) => {
  if (isSoundEnabled()) {
    return playSoundEffect(type);
  }
  return false;
};

// Pre-initialize audio on first click
document.addEventListener('click', () => {
  initAudio();
}, { once: true });