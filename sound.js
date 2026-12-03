(function () {
  'use strict';

  const preferenceKey = 'focus-lab.sound.v1';
  const Audio = window.AudioContext || window.webkitAudioContext;
  const cues = {
    correct: [{ from: 620, to: 880, delay: 0, duration: 0.09 }],
    wrong: [{ from: 320, to: 210, delay: 0, duration: 0.15 }],
    timeout: [
      { from: 523, to: 523, delay: 0, duration: 0.14 },
      { from: 698, to: 698, delay: 0.18, duration: 0.24 },
    ],
  };

  function create(toggle) {
    let enabled = Boolean(Audio);
    let audio = null;
    let voices = [];

    if (Audio) {
      try {
        enabled = localStorage.getItem(preferenceKey) !== 'off';
      } catch {
        // Sound still works when the browser restricts storage.
      }
      toggle.hidden = false;
      renderToggle();
      toggle.addEventListener('click', changePreference);
    }

    function renderToggle() {
      toggle.setAttribute('aria-pressed', String(enabled));
    }

    function changePreference() {
      enabled = !enabled;
      renderToggle();
      try {
        localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
      } catch {
        // Keep the current choice for this page.
      }
      if (enabled) activate();
      else silence();
    }

    function activate() {
      if (!enabled) return;
      try {
        audio ??= new Audio();
        if (audio.state !== 'running') audio.resume().catch(() => {});
      } catch {
        // Audio device or browser restrictions should never interrupt an exercise.
      }
    }

    function silence() {
      for (const voice of voices) voice.stop();
      voices = [];
    }

    function play(cue) {
      if (!enabled || audio?.state !== 'running') return;
      try {
        silence();
        const now = audio.currentTime;
        for (const { from, to, delay, duration } of cues[cue]) {
          const start = now + delay;
          const end = start + duration;
          const voice = audio.createOscillator();
          const envelope = audio.createGain();
          voice.frequency.setValueAtTime(from, start);
          voice.frequency.exponentialRampToValueAtTime(to, end);
          envelope.gain.setValueAtTime(0.0001, start);
          envelope.gain.linearRampToValueAtTime(0.12, start + 0.008);
          envelope.gain.exponentialRampToValueAtTime(0.0001, end);
          voice.connect(envelope);
          envelope.connect(audio.destination);
          voice.onended = () => {
            voice.disconnect();
            envelope.disconnect();
            voices = voices.filter((active) => active !== voice);
          };
          voice.start(start);
          voice.stop(end);
          voices.push(voice);
        }
      } catch {
        // Keep the on-screen feedback available if sound playback fails.
      }
    }

    return { activate, play };
  }

  window.FocusSound = { create };
})();
