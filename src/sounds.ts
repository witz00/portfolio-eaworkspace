let audioCtx: AudioContext | null = null;

function playNoiseBurst({
  freq,
  duration = 0.004,
  decay = 20,
  q = 8,
  gain = 1,
}: {
  freq: number;
  duration?: number;
  decay?: number;
  q?: number;
  gain?: number;
}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    audioCtx ||= new AudioContext();
    // Контекст засыпает, если вкладка была неактивной.
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const length = Math.round(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    // Белый шум, гаснущий по экспоненте: чем больше decay, тем резче обрыв.
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / decay);
    }

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    // Частоту слегка разбрасываем: одинаковые щелчки подряд звучат машинно.
    filter.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.1);
    filter.Q.value = q;

    const volume = audioCtx.createGain();
    volume.gain.value = gain;

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(filter).connect(volume).connect(audioCtx.destination);
    source.start();
    // Узлы живут только на время щелчка, иначе они копятся в графе.
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      volume.disconnect();
    };
  } catch {
    // Аудио может быть недоступно — звук не критичен, молча пропускаем.
  }
}

function playClickSound() {
  playNoiseBurst({ freq: 4000, decay: 25, gain: 3.2 });
}

function playHoverSound() {
  playNoiseBurst({ freq: 2000, duration: 0.003, decay: 15, q: 4, gain: 0.42 });
}

// Delegated so links and buttons added later are covered too
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const target = e.target.closest<HTMLElement>('a, button');
  if (!target) return;
  playClickSound();
});

document.addEventListener('mouseover', (e) => {
  if (!(e.target instanceof Element)) return;
  const target = e.target.closest<HTMLElement>('a, button');
  if (!target || (e.relatedTarget instanceof Node && target.contains(e.relatedTarget))) return;

  playHoverSound();
});
