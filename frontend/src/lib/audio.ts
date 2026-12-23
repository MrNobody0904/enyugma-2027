/**
 * Generative Web Audio API soundscape inspired by spatial gallery audio.
 * Synthesizes an Impressionist harmonic pad + soft water shimmer + gentle melody
 * without relying on external audio files that could fail CORS or network checks.
 */
export class SanctuaryAudio {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private padFilter: BiquadFilterNode | null = null
  private waterFilter: BiquadFilterNode | null = null
  private melodyBus: GainNode | null = null
  private oscillators: OscillatorNode[] = []
  private noiseSource: AudioBufferSourceNode | null = null
  private melodyTimer: number | null = null
  private lastNoteFreq: number | null = null
  private isMuted = true
  private isDucked = false
  private isStarted = false

  // Warm, consonant D-major / Lydian-leaning frequencies (D4..A5)
  private readonly melodyNotes = [
    293.66, // D4
    329.63, // E4
    369.99, // F#4
    440.0,  // A4
    493.88, // B4
    587.33, // D5
    659.25, // E5
    739.99, // F#5
    880.0,  // A5
  ]

  async start(withSound: boolean) {
    if (typeof window === "undefined") return

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return

      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.0001
      this.masterGain.connect(this.ctx.destination)

      // Impressionist whole-tone / pentatonic harmonic pad (D4, F#4, A4, C#5, E5)
      this.padFilter = this.ctx.createBiquadFilter()
      this.padFilter.type = "lowpass"
      this.padFilter.frequency.value = 540
      this.padFilter.Q.value = 0.7

      const padGain = this.ctx.createGain()
      padGain.gain.value = 0.14
      this.padFilter.connect(padGain)
      padGain.connect(this.masterGain)

      const freqs = [146.83, 220.0, 293.66, 369.99, 440.0]
      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.padFilter) return
        const osc = this.ctx.createOscillator()
        const voiceGain = this.ctx.createGain()
        osc.type = idx % 2 === 0 ? "sine" : "triangle"
        osc.frequency.value = freq
        osc.detune.value = (idx - 2) * 4.5

        // Gentle LFO breathing on each harmonic
        const lfo = this.ctx.createOscillator()
        const lfoGain = this.ctx.createGain()
        lfo.frequency.value = 0.09 + idx * 0.03
        lfoGain.gain.value = 0.035
        lfo.connect(lfoGain)
        lfoGain.connect(voiceGain.gain)
        lfo.start()

        voiceGain.gain.value = 0.12 / (idx * 0.35 + 1)
        osc.connect(voiceGain)
        voiceGain.connect(this.padFilter)
        osc.start()
        this.oscillators.push(osc, lfo)
      })

      // Subtle filtered water shimmer noise
      const bufferSize = this.ctx.sampleRate * 3
      const noiseBuffer = this.ctx.createBuffer(
        1,
        bufferSize,
        this.ctx.sampleRate
      )
      const data = noiseBuffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = data[i]
        data[i] *= 2.4
      }

      this.noiseSource = this.ctx.createBufferSource()
      this.noiseSource.buffer = noiseBuffer
      this.noiseSource.loop = true

      this.waterFilter = this.ctx.createBiquadFilter()
      this.waterFilter.type = "bandpass"
      this.waterFilter.frequency.value = 340
      this.waterFilter.Q.value = 1.4

      const waterGain = this.ctx.createGain()
      waterGain.gain.value = 0.05

      this.noiseSource.connect(this.waterFilter)
      this.waterFilter.connect(waterGain)
      waterGain.connect(this.masterGain)
      this.noiseSource.start()

      // Dedicated soft bus for the drifting melody
      this.melodyBus = this.ctx.createGain()
      this.melodyBus.gain.value = 0.22
      this.melodyBus.connect(this.masterGain)

      this.isStarted = true
    }

    if (this.ctx.state === "suspended") {
      await this.ctx.resume()
    }

    this.setMuted(!withSound)
  }

  setMuted(muted: boolean) {
    this.isMuted = muted
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(this.targetGain(), now, 0.45)

    if (muted) {
      this.stopMelodyLoop()
    } else {
      this.startMelodyLoop()
    }
  }

  private targetGain(): number {
    if (this.isMuted) return 0.0001
    return this.isDucked ? 0.02 : 0.28
  }

  /** Drop the ambience right down while the film's own soundtrack plays. */
  setDucked(ducked: boolean) {
    this.isDucked = ducked
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(this.targetGain(), now, 0.5)
  }

  getMuted(): boolean {
    return this.isMuted
  }

  private pickNextMelodyNote(): number {
    if (this.lastNoteFreq === null) {
      return this.melodyNotes[0]
    }

    const currentIndex = this.melodyNotes.indexOf(this.lastNoteFreq)
    if (currentIndex === -1) {
      return this.melodyNotes[0]
    }

    // Bias toward stepwise motion (-2, -1, 0, +1, +2 steps) so it feels unhurried
    const stepChoices = [-2, -1, -1, 0, 1, 1, 2]
    const step = stepChoices[Math.floor(Math.random() * stepChoices.length)]
    const nextIndex = Math.max(
      0,
      Math.min(this.melodyNotes.length - 1, currentIndex + step)
    )

    // Avoid repeating the exact same pitch too often
    if (nextIndex === currentIndex) {
      const fallback =
        currentIndex < this.melodyNotes.length - 1
          ? currentIndex + 1
          : currentIndex - 1
      return this.melodyNotes[Math.max(0, fallback)]
    }

    return this.melodyNotes[nextIndex]
  }

  private triggerMelodyNote() {
    if (
      !this.ctx ||
      !this.melodyBus ||
      !this.isStarted ||
      this.isMuted ||
      this.ctx.state !== "running"
    ) {
      return
    }

    const freq = this.pickNextMelodyNote()
    this.lastNoteFreq = freq

    const now = this.ctx.currentTime
    const attack = 0.65
    const sustain = 1.6
    const release = 3.2
    const totalDuration = attack + sustain + release

    const osc = this.ctx.createOscillator()
    const overtone = this.ctx.createOscillator()
    const overtoneGain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()
    const env = this.ctx.createGain()

    // Soft sine + subtle octave-up sine for an airy felt/kalimba/flute feel
    osc.type = "sine"
    osc.frequency.setValueAtTime(freq * 0.996, now)
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.25)

    overtone.type = "sine"
    overtone.frequency.setValueAtTime(freq * 2, now)
    overtoneGain.gain.value = 0.08

    filter.type = "lowpass"
    filter.frequency.setValueAtTime(1100, now)
    filter.Q.value = 0.5

    // Smooth swell and long tail so notes overlap gently
    const peakGain = 0.09 + Math.random() * 0.04
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(peakGain, now + attack)
    env.gain.setValueAtTime(peakGain * 0.85, now + attack + sustain)
    env.gain.exponentialRampToValueAtTime(0.0001, now + totalDuration)

    osc.connect(filter)
    overtone.connect(overtoneGain)
    overtoneGain.connect(filter)
    filter.connect(env)
    env.connect(this.melodyBus)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + totalDuration + 0.05)
    overtone.stop(now + totalDuration + 0.05)
  }

  private startMelodyLoop() {
    if (this.melodyTimer !== null) return

    const scheduleNext = () => {
      if (this.isMuted) {
        this.melodyTimer = null
        return
      }
      this.triggerMelodyNote()
      // Unhurried pacing: 2.2s to 4.4s between notes
      const delayMs = 2200 + Math.random() * 2200
      this.melodyTimer = window.setTimeout(scheduleNext, delayMs)
    }

    // Brief pause after unmuting before the first note enters
    this.melodyTimer = window.setTimeout(scheduleNext, 800)
  }

  private stopMelodyLoop() {
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer)
      this.melodyTimer = null
    }
  }

  playGateOpenChime() {
    if (!this.ctx || !this.masterGain || this.isMuted || !this.isStarted) {
      return
    }
    const now = this.ctx.currentTime
    const notes = [293.66, 440.0, 587.33, 739.99]
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return
      const osc = this.ctx.createOscillator()
      const env = this.ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now + i * 0.14)
      env.gain.setValueAtTime(0.0001, now + i * 0.14)
      env.gain.exponentialRampToValueAtTime(0.08, now + i * 0.14 + 0.08)
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 3.2)
      osc.connect(env)
      env.connect(this.masterGain)
      osc.start(now + i * 0.14)
      osc.stop(now + i * 0.14 + 3.4)
    })
  }

  updateScrollDepth(progress: number) {
    if (!this.ctx || !this.padFilter || !this.waterFilter) return
    const now = this.ctx.currentTime
    const clamped = Math.max(0, Math.min(1, progress))
    // Open harmonic warmth slightly as the visitor moves deeper into the sanctuary
    this.padFilter.frequency.setTargetAtTime(480 + clamped * 680, now, 0.25)
    this.waterFilter.frequency.setTargetAtTime(280 + clamped * 320, now, 0.25)
  }

  dispose() {
    this.stopMelodyLoop()
    this.oscillators.forEach((osc) => {
      try {
        osc.stop()
      } catch {
        // Ignore already stopped oscillators
      }
    })
    this.oscillators = []
    try {
      this.noiseSource?.stop()
    } catch {
      // Ignore already stopped source
    }
    this.noiseSource = null
    this.melodyBus = null
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
    }
  }
}