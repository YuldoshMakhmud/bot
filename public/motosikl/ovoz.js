/* Dvigatel ovozi: yozuv emas, kod bilan yaratiladi. fire: 720 gradusli aylanishda silindrlar yonish burchaklari. */
export function engine({fire, idle, max, tone = 1, rough = .2}, onRpm) {
  const A = new (window.AudioContext || window.webkitAudioContext)(), sr = A.sampleRate, turns = 12, base = 1500;
  const len = Math.round(sr * 120 / base), buf = A.createBuffer(1, len * turns, sr), d = buf.getChannelData(0);
  /* har bir yonish: qisqa bosim to'lqini va chiqish quvuridagi jaranglash */
  for (let k = 0; k < turns; k++) fire.forEach((deg, c) => { const at = Math.round((k + deg / 720) * len + (Math.random() - .5) * len * .006 * rough * 5), amp = (1 - rough * Math.random()) * (c % 2 ? .86 : 1), f = (92 + c * 9) * tone, n = Math.round(sr * .06); let lp = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, e = Math.exp(-t * 68), w = Math.random() * 2 - 1; lp += (w - lp) * .22; d[(at + i + d.length) % d.length] += amp * (Math.sin(2 * Math.PI * f * t) * e + .45 * Math.sin(2 * Math.PI * f * 2.6 * t + .6) * Math.exp(-t * 110) + lp * .9 * Math.exp(-t * 95)); } });
  let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] /= m;
  const src = A.createBufferSource(); src.buffer = buf; src.loop = true;
  const shape = A.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) cv[i] = Math.tanh((i / 511.5 - 1) * 2.6); shape.curve = cv;
  const body = A.createBiquadFilter(); body.type = "peaking"; body.frequency.value = 175 * tone; body.gain.value = 7; body.Q.value = .8;
  const bite = A.createBiquadFilter(); bite.type = "peaking"; bite.frequency.value = 950 * tone; bite.gain.value = 0; bite.Q.value = .9;
  const lp = A.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700; const hp = A.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 45;
  const vol = A.createGain(); vol.gain.value = 0; const comp = A.createDynamicsCompressor();
  src.connect(shape).connect(body).connect(bite).connect(lp).connect(hp).connect(vol).connect(comp).connect(A.destination); src.start();
  /* starter */
  const st = A.createOscillator(), sg = A.createGain(), tr = A.createOscillator(), tg = A.createGain(); st.type = "sawtooth"; st.frequency.value = 150; tr.frequency.value = 11; tg.gain.value = .035; sg.gain.value = .045; tr.connect(tg).connect(sg.gain); const sf = A.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 900; sf.Q.value = .7; st.connect(sf).connect(sg).connect(A.destination); st.start(); tr.start(); st.stop(A.currentTime + .42); tr.stop(A.currentTime + .42);
  let rpm = 300, gas = false, dead = false, prev = performance.now(), born = prev, raf = 0;
  const tick = now => { if (dead) return; const dt = Math.min(.05, (now - prev) / 1000), on = now - born > 400; prev = now;
    const goal = !on ? 300 : gas ? max : idle * (1 + .03 * Math.sin(now / 130)), k = gas ? 2.1 : 1.7; rpm += (goal - rpm) * (1 - Math.exp(-dt * (rpm < idle ? 9 : k)));
    if (gas && rpm > max * .97) rpm = max * (.93 + Math.random() * .02);
    const x = Math.max(0, (rpm - idle) / (max - idle)), T = A.currentTime; src.playbackRate.setTargetAtTime(rpm / base, T, .012); lp.frequency.setTargetAtTime((gas ? 1500 : 650) + x * (gas ? 6500 : 2200), T, .03); bite.gain.setTargetAtTime(x * 8, T, .05); vol.gain.setTargetAtTime(on ? .34 + (gas ? .3 : .08) * Math.min(1, x + .35) : 0, T, on ? .05 : .01);
    onRpm(Math.round(rpm), x); raf = requestAnimationFrame(tick); };
  A.resume?.(); raf = requestAnimationFrame(tick);
  return {gas(v) { gas = v; }, stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); vol.gain.setTargetAtTime(0, A.currentTime, .09); onRpm(0, 0); setTimeout(() => A.close().catch(() => {}), 700); }};
}
