/* ==========================================================================
   $QMONEY — Interactive Quantum Lab & Oscilloscope Engine
   ========================================================================== */

(() => {
  // ------------------------------------------------------------------------
  // 1. Contract Address Copy
  // ------------------------------------------------------------------------
  const copyBtn = document.getElementById('copy-ca-btn');
  const copyLabel = document.getElementById('copy-ca-label');
  const caText = document.getElementById('ca-text');

  if (copyBtn && caText) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(caText.textContent.trim());
        copyLabel.textContent = 'COPIED ✓';
        setTimeout(() => {
          copyLabel.textContent = 'COPY CA';
        }, 1800);
      } catch {
        copyLabel.textContent = 'SELECT & COPY';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. Live CRT Quantum Oscilloscope (Canvas)
  // ------------------------------------------------------------------------
  const canvas = document.getElementById('oscilloscope');
  const basisLabel = document.getElementById('scope-basis-label');
  const stateLabel = document.getElementById('scope-state-label');
  const scopeBtns = document.querySelectorAll('.scope-btn');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let basis = 'rectilinear';
    let t = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let hoverActive = false;

    const basisMeta = {
      rectilinear: { name: 'RECTILINEAR (+)', state: '|↑⟩  or  |→⟩' },
      diagonal: { name: 'DIAGONAL (×)', state: '|↗⟩  or  |↘⟩' },
      superposition: { name: 'SUPERPOSITION |ψ⟩', state: 'α|0⟩ + β|1⟩' },
    };

    scopeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        scopeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        basis = btn.dataset.basis;
        basisLabel.textContent = basisMeta[basis].name;
        stateLabel.textContent = basisMeta[basis].state;
      });
    });

    function updatePointer(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      mouseX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      mouseY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      hoverActive = true;
    }

    canvas.addEventListener('mousemove', (e) => {
      updatePointer(e.clientX, e.clientY);
    });

    canvas.addEventListener('mouseleave', () => {
      hoverActive = false;
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    canvas.addEventListener('touchend', () => {
      hoverActive = false;
    });

    function drawOscilloscope() {
      const w = canvas.width;
      const h = canvas.height;

      // Crisp banknote parchment background
      ctx.fillStyle = '#f2ead6';
      ctx.fillRect(0, 0, w, h);

      // Subtle graph-paper hairlines
      ctx.strokeStyle = 'rgba(62, 109, 107, 0.12)';
      ctx.lineWidth = 1;
      const stepX = w / 10;
      const stepY = h / 6;
      for (let x = stepX; x < w; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = stepY; y < h; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Center axes
      ctx.strokeStyle = 'rgba(156, 122, 53, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();

      const perturb = hoverActive ? (mouseY - 0.5) * 2.0 : 0;
      const freqShift = hoverActive ? 0.7 + mouseX * 1.4 : 1.0;

      // Primary engraved treasury-teal trace
      ctx.save();
      ctx.strokeStyle = '#2c5250';
      ctx.lineWidth = 2.1;
      ctx.beginPath();

      for (let x = 0; x <= w; x += 2) {
        const nx = (x / w) * Math.PI * 4;
        let yVal = 0;

        if (basis === 'rectilinear') {
          yVal =
            Math.sin(nx * freqShift + t * 2.1) * 0.65 +
            Math.sin(nx * 2 * freqShift - t * 1.3) * 0.22;
        } else if (basis === 'diagonal') {
          yVal =
            Math.cos(nx * 1.5 * freqShift + t * 2.6) *
            Math.sin(nx * 0.5 + t * 0.8) *
            0.9;
        } else {
          const env = Math.exp(-Math.pow((x - w * (hoverActive ? mouseX : 0.5)) / 95, 2));
          yVal =
            Math.sin(nx * 3.2 + t * 4.2) * env * 0.92 +
            Math.cos(nx * 1.1 - t * 1.8) * 0.22;
        }

        const y = h / 2 + (yVal + perturb * 0.14) * (h * 0.36);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary conjugate trace (burnt rust matching photon arrows)
      ctx.strokeStyle = 'rgba(184, 74, 39, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();

      for (let x = 0; x <= w; x += 3) {
        const nx = (x / w) * Math.PI * 4;
        const yVal =
          Math.cos(nx * freqShift - t * 1.7) * 0.45 * Math.sin(t * 0.7 + nx * 0.4);
        const y = h / 2 + yVal * (h * 0.32);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      t += 0.028;
      requestAnimationFrame(drawOscilloscope);
    }

    drawOscilloscope();
  }

  // ------------------------------------------------------------------------
  // 3. Interactive 1969 Quantum Banknote Counterfeit Simulator
  // ------------------------------------------------------------------------
  const QUBIT_COUNT = 8;
  const qubitGrid = document.getElementById('qubit-grid');
  const noteSerialEl = document.getElementById('note-serial');
  const progressEl = document.getElementById('qubits-progress');
  const stampEl = document.getElementById('banknote-stamp');
  const consoleLog = document.getElementById('console-log');
  const statAttemptsEl = document.getElementById('stat-attempts');
  const statCaughtEl = document.getElementById('stat-caught');
  const statForgedEl = document.getElementById('stat-forged');

  const btnAllRect = document.getElementById('btn-all-rect');
  const btnAllDiag = document.getElementById('btn-all-diag');
  const btnRandomGuess = document.getElementById('btn-random-guess');
  const btnVerify = document.getElementById('btn-verify-clone');
  const btnReset = document.getElementById('btn-reset-note');

  let trueQubits = [];
  let userGuesses = [];
  let isVerified = false;
  let attempts = 0;
  let caught = 0;
  let forged = 0;

  // Polarization symbols for each basis + bit
  const SYMBOLS = {
    rect: ['↑', '→'], // 0 = vertical, 1 = horizontal
    diag: ['↗', '↘'], // 0 = +45deg, 1 = -45deg
  };

  function logLine(text, cls = '') {
    const div = document.createElement('div');
    div.className = `log-line ${cls}`.trim();
    div.textContent = `> ${text}`;
    consoleLog.appendChild(div);
    consoleLog.scrollTop = consoleLog.scrollHeight;
  }

  function mintFreshNote() {
    isVerified = false;
    trueQubits = Array.from({ length: QUBIT_COUNT }, () => ({
      basis: Math.random() < 0.5 ? 'rect' : 'diag',
      bit: Math.random() < 0.5 ? 0 : 1,
    }));
    userGuesses = Array(QUBIT_COUNT).fill(null);

    const serialNum = String(Math.floor(1000 + Math.random() * 8999));
    noteSerialEl.textContent = `1969-WIESNER-${serialNum}`;

    stampEl.className = 'banknote-stamp';
    stampEl.innerHTML = '';

    renderQubits();
    updateProgress();
  }

  function updateProgress() {
    const chosen = userGuesses.filter((g) => g !== null).length;
    progressEl.textContent = `${chosen} / ${QUBIT_COUNT} POLARIZERS SET`;
  }

  function renderQubits(results = null) {
    qubitGrid.innerHTML = '';

    for (let i = 0; i < QUBIT_COUNT; i++) {
      const cell = document.createElement('div');
      cell.className = 'qubit-cell';

      let photonDisplay = '?';
      if (results) {
        const res = results[i];
        photonDisplay = res.symbol;
        cell.classList.add(res.bankPassed ? 'matched' : 'collapsed');
      } else if (userGuesses[i] === 'rect') {
        photonDisplay = '+';
      } else if (userGuesses[i] === 'diag') {
        photonDisplay = '×';
      }

      cell.innerHTML = `
        <div class="qubit-id">QUBIT #0${i + 1}</div>
        <div class="qubit-photon">${photonDisplay}</div>
        <div class="qubit-toggle">
          <button type="button" class="basis-choice ${userGuesses[i] === 'rect' ? 'selected' : ''}" data-idx="${i}" data-val="rect">+</button>
          <button type="button" class="basis-choice ${userGuesses[i] === 'diag' ? 'selected' : ''}" data-idx="${i}" data-val="diag">×</button>
        </div>
      `;
      qubitGrid.appendChild(cell);
    }

    qubitGrid.querySelectorAll('.basis-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isVerified) {
          logLine('Note already collapsed. Mint a fresh 1969 note to try again.', 'warn');
          return;
        }
        const idx = Number(btn.dataset.idx);
        userGuesses[idx] = btn.dataset.val;
        renderQubits();
        updateProgress();
      });
    });
  }

  function setAllGuesses(mode) {
    if (isVerified) mintFreshNote();
    for (let i = 0; i < QUBIT_COUNT; i++) {
      if (mode === 'random') {
        userGuesses[i] = Math.random() < 0.5 ? 'rect' : 'diag';
      } else {
        userGuesses[i] = mode;
      }
    }
    renderQubits();
    updateProgress();
  }

  function verifyClone() {
    if (isVerified) {
      logLine('Already verified. Click "MINT FRESH 1969 NOTE" to run another attack.', 'warn');
      return;
    }

    // Auto-fill any unset qubits randomly if user clicks Verify early
    for (let i = 0; i < QUBIT_COUNT; i++) {
      if (!userGuesses[i]) {
        userGuesses[i] = Math.random() < 0.5 ? 'rect' : 'diag';
      }
    }

    isVerified = true;
    attempts += 1;

    // Quantum mechanics simulation:
    // - Correct basis guess => counterfeiter learns exact bit, bank verification passes 100%.
    // - Wrong basis guess => measurement collapses state; bank measures in true basis and detects error 50% of the time.
    let collapsedCount = 0;
    const results = trueQubits.map((q, i) => {
      const guessBasis = userGuesses[i];
      if (guessBasis === q.basis) {
        return {
          bankPassed: true,
          symbol: SYMBOLS[q.basis][q.bit],
        };
      } else {
        const lucky50 = Math.random() < 0.5;
        if (!lucky50) collapsedCount += 1;
        const measuredBit = lucky50 ? q.bit : 1 - q.bit;
        return {
          bankPassed: lucky50,
          symbol: lucky50 ? SYMBOLS[q.basis][q.bit] : '✕',
        };
      }
    });

    renderQubits(results);

    if (collapsedCount === 0) {
      forged += 1;
      stampEl.className = 'banknote-stamp forged show';
      stampEl.innerHTML = `<div class="stamp-box">LUCKY FORGERY! (10% ODDS)<br/><span style="font-size:0.65em">TRY 20 QUBITS NEXT TIME</span></div>`;
      logLine(`WHOA! All 8 photons passed verification (10.01% lucky roll). On Wiesner's real 20-qubit bill, odds drop to 0.32%.`, 'warn');
    } else {
      caught += 1;
      stampEl.className = 'banknote-stamp failed show';
      stampEl.innerHTML = `<div class="stamp-box">COUNTERFEIT DETECTED<br/><span style="font-size:0.62em">${collapsedCount} QUBIT${collapsedCount > 1 ? 'S' : ''} COLLAPSED</span></div>`;
      logLine(`BANK REJECTED CLONE: ${collapsedCount} of ${QUBIT_COUNT} photons collapsed into wrong polarization states! No-Cloning Theorem wins.`, 'err');
    }

    statAttemptsEl.textContent = attempts;
    statCaughtEl.textContent = caught;
    statForgedEl.textContent = forged;
  }

  if (qubitGrid) {
    mintFreshNote();
    btnAllRect.addEventListener('click', () => setAllGuesses('rect'));
    btnAllDiag.addEventListener('click', () => setAllGuesses('diag'));
    btnRandomGuess.addEventListener('click', () => setAllGuesses('random'));
    btnVerify.addEventListener('click', verifyClone);
    btnReset.addEventListener('click', () => {
      mintFreshNote();
      logLine('Minted fresh 1969 $QMONEY banknote with new secret photon states.', 'dim');
    });
  }

  // ------------------------------------------------------------------------
  // 4. Footer Easter Egg: Collapse Wavefunction
  // ------------------------------------------------------------------------
  const collapseBtn = document.getElementById('collapse-btn');
  const collapseOutput = document.getElementById('collapse-output');
  const easterOutcomes = [
    '|ψ⟩ collapsed to: |EARLY_1969⟩ — IEEE still hasn’t emailed back.',
    '|ψ⟩ collapsed to: |NO_CLONING⟩ — Your right-click-save failed.',
    '|ψ⟩ collapsed to: |CONJUGATE_CODING⟩ — Published 14 years later.',
    '|ψ⟩ collapsed to: |UNFORGEABLE⟩ — 39 years ahead of the Bitcoin whitepaper.',
  ];

  if (collapseBtn && collapseOutput) {
    collapseBtn.addEventListener('click', () => {
      const pick = easterOutcomes[Math.floor(Math.random() * easterOutcomes.length)];
      collapseOutput.textContent = pick;
    });
  }
})();
