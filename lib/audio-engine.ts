/**
 * Procedural Web Audio synthesizer for FORESTRANGER — THE LOST SIGNAL.
 * Pure sci-fi spaceship ion-drive hum, turbine shimmer, plasma blasters, and explosions.
 * Zero copyrighted audio files; muted until explicitly enabled by the visitor.
 */
class ForestAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ionGain: GainNode | null = null
  private ionSubOsc: OscillatorNode | null = null
  private ionHarmOscA: OscillatorNode | null = null
  private ionHarmOscB: OscillatorNode | null = null
  private ionFilter: BiquadFilterNode | null = null
  private turbineFilter: BiquadFilterNode | null = null
  private turbineGain: GainNode | null = null
  private enabled = false
  private volume = 0.45

  private ensureContext() {
    if (typeof window === 'undefined') return false
    if (this.ctx) return true

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return false

    const ctx = new AudioCtx()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    // Shared noise buffer for wind ambience & sci-fi ion turbine whoosh
    const bufferSize = ctx.sampleRate * 3
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    let lastOut = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (lastOut + 0.04 * white) / 1.04
      lastOut = data[i]
      data[i] *= 2.0
    }

    // 1. Subtle high-altitude forest atmosphere breeze
    const ambNoise = ctx.createBufferSource()
    ambNoise.buffer = noiseBuffer
    ambNoise.loop = true

    const windFilter = ctx.createBiquadFilter()
    windFilter.type = 'bandpass'
    windFilter.frequency.value = 420
    windFilter.Q.value = 0.65

    const ambGain = ctx.createGain()
    ambGain.gain.value = 0.14

    ambNoise.connect(windFilter)
    windFilter.connect(ambGain)
    ambGain.connect(master)
    ambNoise.start()

    // 2. Spaceship Ion Turbine Air/Plasma Shimmer (resonant swept bandpass)
    const turbNoise = ctx.createBufferSource()
    turbNoise.buffer = noiseBuffer
    turbNoise.loop = true

    const turbFilter = ctx.createBiquadFilter()
    turbFilter.type = 'bandpass'
    turbFilter.frequency.value = 680
    turbFilter.Q.value = 4.2

    const turbGain = ctx.createGain()
    turbGain.gain.value = 0.04

    turbNoise.connect(turbFilter)
    turbFilter.connect(turbGain)
    turbGain.connect(master)
    turbNoise.start()

    // 3. Spaceship Harmonic Ion Core Hum (clean sine fifth chord + subtle LFO pulse)
    const ionFilter = ctx.createBiquadFilter()
    ionFilter.type = 'lowpass'
    ionFilter.frequency.value = 520
    ionFilter.Q.value = 2.4

    const ionGain = ctx.createGain()
    ionGain.gain.value = 0.06

    const subOsc = ctx.createOscillator()
    subOsc.type = 'sine'
    subOsc.frequency.value = 72

    const harmA = ctx.createOscillator()
    harmA.type = 'sine'
    harmA.frequency.value = 144

    const harmB = ctx.createOscillator()
    harmB.type = 'sine'
    harmB.frequency.value = 216.6 // Slight detuned fifth shimmer

    // Subtle LFO modulating filter cutoff for living plasma drive feel
    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 4.5
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 45
    lfo.connect(lfoGain)
    lfoGain.connect(ionFilter.frequency)

    subOsc.connect(ionFilter)
    harmA.connect(ionFilter)
    harmB.connect(ionFilter)
    ionFilter.connect(ionGain)
    ionGain.connect(master)

    subOsc.start()
    harmA.start()
    harmB.start()
    lfo.start()

    this.ctx = ctx
    this.masterGain = master
    this.ionGain = ionGain
    this.ionSubOsc = subOsc
    this.ionHarmOscA = harmA
    this.ionHarmOscB = harmB
    this.ionFilter = ionFilter
    this.turbineFilter = turbFilter
    this.turbineGain = turbGain
    return true
  }

  public setEnabled(next: boolean) {
    this.enabled = next
    if (next) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) return
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15)
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1)
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.enabled && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08)
    }
  }

  public getEnabled() {
    return this.enabled
  }

  public getVolume() {
    return this.volume
  }

  public updateEngine(speedRatio: number, boosting: boolean, landed: boolean, altitude = 0) {
    if (
      !this.enabled ||
      !this.ctx ||
      !this.ionSubOsc ||
      !this.ionHarmOscA ||
      !this.ionHarmOscB ||
      !this.ionFilter ||
      !this.ionGain ||
      !this.turbineFilter ||
      !this.turbineGain
    ) {
      return
    }
    const now = this.ctx.currentTime
    const clamped = Math.max(0, Math.min(1.5, speedRatio))
    const altFactor = Math.min(1, altitude / 22)

    const baseFreq = landed ? 58 : 74 + clamped * 38 + altFactor * 14 + (boosting ? 34 : 0)
    const filterFreq = landed ? 280 : 480 + clamped * 440 + (boosting ? 560 : 0)
    const gainVal = landed ? 0.028 : 0.065 + clamped * 0.055 + (boosting ? 0.045 : 0)

    this.ionSubOsc.frequency.setTargetAtTime(baseFreq, now, 0.08)
    this.ionHarmOscA.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.08)
    this.ionHarmOscB.frequency.setTargetAtTime(baseFreq * 3.01, now, 0.08)
    this.ionFilter.frequency.setTargetAtTime(filterFreq, now, 0.08)
    this.ionGain.gain.setTargetAtTime(gainVal, now, 0.08)

    // Ion turbine shimmer rises cleanly with speed & boost
    const turbFreq = landed ? 480 : 720 + clamped * 880 + (boosting ? 950 : 0)
    const turbVol = landed ? 0.01 : 0.035 + clamped * 0.055 + (boosting ? 0.065 : 0)
    this.turbineFilter.frequency.setTargetAtTime(turbFreq, now, 0.08)
    this.turbineGain.gain.setTargetAtTime(turbVol, now, 0.08)
  }

  public playLaser() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime

    // Crisp dual-oscillator sci-fi plasma bolt pew
    const osc = this.ctx.createOscillator()
    const sub = this.ctx.createOscillator()
    const g = this.ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(1180, now)
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.14)

    sub.type = 'triangle'
    sub.frequency.setValueAtTime(640, now)
    sub.frequency.exponentialRampToValueAtTime(130, now + 0.14)

    g.gain.setValueAtTime(0.16, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15)

    osc.connect(g)
    sub.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    sub.start(now)
    osc.stop(now + 0.16)
    sub.stop(now + 0.16)
  }

  public playExplosion() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime

    // Sci-fi pulse implosion + sub shockwave
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(240, now)
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34)
    g.gain.setValueAtTime(0.24, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.38)

    // Confirmation harmonic ping
    const ping = this.ctx.createOscillator()
    const pg = this.ctx.createGain()
    ping.type = 'sine'
    ping.frequency.setValueAtTime(740, now + 0.04)
    ping.frequency.exponentialRampToValueAtTime(1040, now + 0.18)
    pg.gain.setValueAtTime(0.1, now + 0.04)
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    ping.connect(pg)
    pg.connect(this.masterGain)
    ping.start(now + 0.04)
    ping.stop(now + 0.22)
  }

  public playInteract() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.14)
    g.gain.setValueAtTime(0.14, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.24)
  }

  public playBoost() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const harm = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    harm.type = 'sine'
    osc.frequency.setValueAtTime(180, now)
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.28)
    harm.frequency.setValueAtTime(360, now)
    harm.frequency.exponentialRampToValueAtTime(780, now + 0.28)
    g.gain.setValueAtTime(0.14, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
    osc.connect(g)
    harm.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    harm.start(now)
    osc.stop(now + 0.36)
    harm.stop(now + 0.36)
  }

  public playLandToggle(landed: boolean) {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = 'sine'
    if (landed) {
      osc.frequency.setValueAtTime(420, now)
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.24)
    } else {
      osc.frequency.setValueAtTime(160, now)
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.24)
    }
    g.gain.setValueAtTime(0.14, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  /** Small enveloped tone helper for UI/gameplay cues. */
  private tone(
    type: OscillatorType,
    from: number,
    to: number,
    start: number,
    dur: number,
    peak: number
  ) {
    if (!this.ctx || !this.masterGain) return
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, start)
    osc.frequency.exponentialRampToValueAtTime(to, start + dur)
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(peak, start + 0.012)
    g.gain.exponentialRampToValueAtTime(0.001, start + dur)
    osc.connect(g)
    g.connect(this.masterGain)
    osc.start(start)
    osc.stop(start + dur + 0.02)
  }

  /** Two short descending chirps: boost energy depleted. */
  public playLowEnergy() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this.tone('square', 980, 620, now, 0.09, 0.05)
    this.tone('square', 980, 620, now + 0.13, 0.09, 0.05)
  }

  /** Rising major arpeggio: drone wave cleared. */
  public playWaveClear() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone('sine', f, f * 1.004, now + i * 0.085, 0.32, 0.09)
    })
  }

  /** Soft tick when the targeting computer acquires a new lock. */
  public playLockOn() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this.tone('triangle', 1320, 1760, now, 0.06, 0.05)
  }

  /** Muffled thump + crackle when an enemy plasma bolt hits the shield. */
  public playShieldHit(depleted: boolean) {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this.tone('sine', 320, 90, now, 0.22, 0.16)
    this.tone('sawtooth', depleted ? 240 : 520, depleted ? 120 : 380, now, 0.12, 0.04)
  }

  /** Shield reboot complete. */
  public playShieldRestore() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this.tone('sine', 300, 900, now, 0.3, 0.08)
  }

  /** Signal fragment decoded (first visit to a station). */
  public playDiscovery(complete = false) {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    const notes = complete ? [392, 523.25, 659.25, 783.99, 1046.5] : [659.25, 987.77]
    notes.forEach((f, i) => {
      this.tone('sine', f, f, now + i * 0.11, 0.45, 0.08)
    })
  }

  public dispose() {
    if (this.ctx) {
      void this.ctx.close()
      this.ctx = null
    }
  }
}

export const audioEngine = new ForestAudioEngine()
