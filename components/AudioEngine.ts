
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;

// For HTML5 Audio Element playback
let audioElement: HTMLAudioElement | null = null;
let mediaElementSource: MediaElementAudioSourceNode | null = null;

// For procedural audio playback
let proceduralSource: AudioNode | null = null; 
let proceduralLfos: OscillatorNode[] = [];

let activeMusicId: string | null = null;

const PRESET_URLS: { [key: string]: string } = {
  'forsaken_run': 'https://cdn.pixabay.com/download/audio/2022/11/23/audio_72c91c3058.mp3'
};

export function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
  }
  if (!audioElement) {
    audioElement = new Audio();
    audioElement.crossOrigin = "anonymous";
    audioElement.loop = true;
    mediaElementSource = audioCtx.createMediaElementSource(audioElement);
    mediaElementSource.connect(masterGain);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

export function playLaser() {
  if (!audioCtx || masterGain?.gain.value === 0) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(800, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(200, audioCtx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  osc.connect(gain);
  gain.connect(masterGain!);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

export function playExplosion() {
  if (!audioCtx || masterGain?.gain.value === 0) return;
  const bufferSize = audioCtx.sampleRate * 0.5; // 0.5 second explosion
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
  source.connect(gain);
  gain.connect(masterGain!);
  source.start();
}

export function playGameOver() {
    if (!audioCtx || masterGain?.gain.value === 0) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, audioCtx.currentTime + 1.5);
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
    osc.connect(gain);
    gain.connect(masterGain!);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.5);
}

export function playPowerUp() {
  if (!audioCtx || masterGain?.gain.value === 0) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.2);
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
  osc.connect(gain);
  gain.connect(masterGain!);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
}

export function playMusicById(id: string) {
  if (!audioCtx || (masterGain?.gain.value === 0 && !id)) return;
  if (activeMusicId === id && id !== '') return;
  
  stopMusic();
  activeMusicId = id;

  const isUrl = id.startsWith('http://') || id.startsWith('https://');
  const urlToPlay = isUrl ? id : PRESET_URLS[id.toLowerCase()];

  if (urlToPlay) {
    if (audioElement) {
      audioElement.src = urlToPlay;
      audioElement.play().catch(e => console.error("Error playing audio URL:", e));
    }
    return;
  }

  // Handle procedural audio keywords
  switch(id) {
    case 'deep_space': {
      const drone = audioCtx.createOscillator();
      drone.type = 'sawtooth';
      drone.frequency.value = 40;
      
      const droneLfo = audioCtx.createOscillator();
      droneLfo.type = 'sine';
      droneLfo.frequency.value = 0.05;
      
      const droneLfoGain = audioCtx.createGain();
      droneLfoGain.gain.value = 5;
      
      droneLfo.connect(droneLfoGain);
      droneLfoGain.connect(drone.frequency);

      const droneGain = audioCtx.createGain();
      droneGain.gain.setValueAtTime(0, audioCtx.currentTime);
      droneGain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 8);
      
      drone.connect(droneGain);
      droneGain.connect(masterGain!);
      drone.start();
      droneLfo.start();
      proceduralSource = drone;
      proceduralLfos = [droneLfo];
      break;
    }
    case 'pulsar_drone': {
        const pulse = audioCtx.createOscillator();
        pulse.type = 'sine';
        pulse.frequency.value = 110;

        const pulseGain = audioCtx.createGain();
        pulseGain.gain.setValueAtTime(0, audioCtx.currentTime);
        pulseGain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 1);

        const pulseLfo = audioCtx.createOscillator();
        pulseLfo.frequency.value = 1.5;
        pulseLfo.connect(pulseGain.gain);
        
        pulse.connect(pulseGain);
        pulseGain.connect(masterGain!);
        pulse.start();
        pulseLfo.start();
        proceduralSource = pulse;
        proceduralLfos = [pulseLfo];
        break;
    }
    case 'off':
        // stopMusic() was already called, so nothing more to do.
        break;
    case 'default':
    default: {
        const bufferSize = audioCtx.sampleRate * 10;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) { output[i] = Math.random() * 2 - 1; }
        
        const sourceNode = audioCtx.createBufferSource();
        sourceNode.buffer = buffer;
        sourceNode.loop = true;

        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 150;

        const lfo = audioCtx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1;

        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 50;
        
        lfo.connect(lfoGain);
        lfoGain.connect(lowpass.frequency);

        const ambientGain = audioCtx.createGain();
        ambientGain.gain.setValueAtTime(0, audioCtx.currentTime);
        ambientGain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 5);

        sourceNode.connect(lowpass);
        lowpass.connect(ambientGain);
        ambientGain.connect(masterGain!);
        
        lfo.start();
        sourceNode.start();
        proceduralSource = sourceNode;
        proceduralLfos = [lfo];
        break;
    }
  }
}

export function stopMusic() {
    // Stop procedural audio
    if (proceduralSource) {
        if (proceduralSource instanceof AudioBufferSourceNode || proceduralSource instanceof OscillatorNode) {
            try { proceduralSource.stop(); } catch (e) { /* already stopped */ }
        }
        proceduralSource.disconnect();
        proceduralSource = null;
    }
    proceduralLfos.forEach(lfo => {
        try { lfo.stop(); } catch (e) { /* already stopped */ }
        lfo.disconnect();
    });
    proceduralLfos = [];

    // Stop HTML5 audio element
    if (audioElement && !audioElement.paused) {
        audioElement.pause();
        audioElement.removeAttribute('src'); // Use removeAttribute to be safer
        audioElement.load();
    }
    
    activeMusicId = null;
}

export function toggleMute(isMuted: boolean) {
    if (masterGain && audioCtx) {
        const targetValue = isMuted ? 0 : 1;
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(targetValue, audioCtx.currentTime + 0.2);
    }
}
