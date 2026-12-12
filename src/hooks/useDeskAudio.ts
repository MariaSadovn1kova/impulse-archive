import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../data/media';

export function useDeskAudio() {
  const paperRef = useRef<HTMLAudioElement | null>(null);
  const [effects, setEffects] = useState(true);
  const [audioError, setAudioError] = useState('');

  useEffect(() => () => {
    paperRef.current?.pause();
  }, []);

  function rustle() {
    if (!effects) return;
    if (!paperRef.current) {
      paperRef.current = new Audio(mediaUrl('paper'));
      paperRef.current.volume = 0.42;
    }
    const sound = paperRef.current;
    sound.currentTime = 0;
    void sound.play().catch(() => setAudioError('Звук бумаги недоступен. Проверьте подключение к интернету.'));
  }

  function toggleEffects() {
    if (effects) paperRef.current?.pause();
    setEffects(!effects);
    setAudioError('');
  }

  return { rustle, effects, toggleEffects, audioError };
}
