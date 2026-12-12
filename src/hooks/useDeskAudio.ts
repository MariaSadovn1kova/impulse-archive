import { useCallback, useEffect, useRef, useState } from 'react';
import { ambienceSources, mediaUrl } from '../data/media';

export function useDeskAudio() {
  const paperRef = useRef<HTMLAudioElement | null>(null);
  const cityRef = useRef<HTMLAudioElement | null>(null);
  const cityWanted = useRef(false);
  const autoAttempted = useRef(false);
  const attempt = useRef(0);
  const volumeRef = useRef(0.24);

  const [effects, setEffects] = useState(true);
  const [ambience, setAmbience] = useState(false);
  const [ambienceLoading, setAmbienceLoading] = useState(false);
  const [volume, setVolume] = useState(volumeRef.current);
  const [audioError, setAudioError] = useState('');

  useEffect(() => () => {
    attempt.current += 1;
    cityWanted.current = false;
    paperRef.current?.pause();
    cityRef.current?.pause();
  }, []);

  const startAmbience = useCallback(async () => {
    if (cityWanted.current) return;
    cityWanted.current = true;
    const currentAttempt = ++attempt.current;
    setAudioError('');
    setAmbienceLoading(true);

    for (const url of ambienceSources()) {
      if (attempt.current !== currentAttempt) return;
      const sound = new Audio(url);
      sound.loop = true;
      sound.volume = volumeRef.current;
      cityRef.current = sound;
      try {
        await sound.play();
        if (attempt.current !== currentAttempt) {
          sound.pause();
          return;
        }
        setAmbience(true);
        setAmbienceLoading(false);
        return;
      } catch (error) {
        sound.pause();
        if (attempt.current !== currentAttempt) return;
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          cityWanted.current = false;
          setAmbienceLoading(false);
          setAudioError('Браузер заблокировал звук. Нажмите «Включить город».');
          return;
        }
      }
    }
    cityWanted.current = false;
    setAmbience(false);
    setAmbienceLoading(false);
    setAudioError('Не удалось загрузить городской звук. Выполните yarn assets и перезапустите сайт.');
  }, []);

  useEffect(() => {
    function unlockAudio() {
      if (autoAttempted.current) return;
      autoAttempted.current = true;
      void startAmbience();
    }
    document.addEventListener('click', unlockAudio, { once: true });
    return () => document.removeEventListener('click', unlockAudio);
  }, [startAmbience]);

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

  function toggleAmbience() {
    autoAttempted.current = true;
    if (cityWanted.current) {
      attempt.current += 1;
      cityWanted.current = false;
      cityRef.current?.pause();
      cityRef.current = null;
      setAmbience(false);
      setAmbienceLoading(false);
      setAudioError('');
      return;
    }
    void startAmbience();
  }

  function changeVolume(value: number) {
    volumeRef.current = value;
    setVolume(value);
    if (cityRef.current) cityRef.current.volume = value;
  }

  function toggleEffects() {
    if (effects) paperRef.current?.pause();
    setEffects(!effects);
    setAudioError('');
  }

  return { rustle, effects, toggleEffects, ambience, ambienceLoading, toggleAmbience, volume, changeVolume, audioError };
}
