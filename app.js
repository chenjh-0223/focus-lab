(function () {
  'use strict';

  const { drills, drillSeconds } = window.FocusExercises;
  const drillDuration = drillSeconds * 1000;
  const cycleName = '完整训练';
  const get = (id) => document.getElementById(id);
  const trainingView = get('training-view');
  const historyView = get('history-view');
  const moduleList = get('module-list');
  const title = get('activity-title');
  const kicker = get('activity-kicker');
  const description = get('activity-description');
  const progress = get('activity-progress');
  const content = get('activity-content');
  const footer = get('activity-footer');
  const sessionPill = get('session-pill');
  const historyContent = get('history-content');
  const historyKey = 'focus-lab.history.v1';
  const clock = new Intl.DateTimeFormat('zh-CN', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  });

  let view = 'training';
  let selected = -1;
  let phase = 'ready';
  let run = null;
  let current = null;
  let lastResult = null;
  let history = readHistory();
  let tickId = 0;
  let hideExercise = null;
  let persistent = true;

  function safeRecord(record) {
    return record && Number.isFinite(record.date) && Math.abs(record.date) <= 8640000000000000
      && ['cycle', 'single'].includes(record.mode) && Array.isArray(record.results);
  }

  function readHistory() {
    try {
      const items = JSON.parse(localStorage.getItem(historyKey) || '[]');
      return Array.isArray(items) ? items.filter(safeRecord).slice(0, 50) : [];
    } catch {
      return [];
    }
  }

  function saveResult(result) {
    const previous = persistent ? readHistory() : history;
    history = [result, ...previous].slice(0, 50);
    try {
      localStorage.setItem(historyKey, JSON.stringify(history));
    } catch {
      persistent = false;
    }
  }

  function drillsFor(result) {
    return result.results.filter((row) => row && drills.some((drill) => drill.id === row.id)
      && [row.correct, row.attempts, row.elapsed].every((n) => Number.isFinite(n) && n >= 0));
  }

  function totals(result) {
    return drillsFor(result).reduce((sum, row) => {
      sum.correct += row.correct;
      sum.attempts += row.attempts;
      sum.elapsed += row.elapsed;
      sum.completed += Number(row.status === 'finished' || row.status === 'timeout');
      return sum;
    }, { correct: 0, attempts: 0, elapsed: 0, completed: 0 });
  }

  function accuracy(correct, attempts) {
    return attempts ? `${Math.round(100 * correct / attempts)}%` : '—';
  }

  function timeLabel(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function button(label, action, style = 'primary', attrs = '') {
    return `<button type="button" class="${style}-button" data-action="${action}" ${attrs}>${label}</button>`;
  }

  function setView(next) {
    if (next === 'history' && phase === 'running') pause();
    view = next;
    trainingView.hidden = next !== 'training';
    historyView.hidden = next !== 'history';
    for (const section of ['training', 'history']) {
      const navigation = get(`nav-${section}`);
      const active = next === section;
      navigation.setAttribute('aria-current', active ? 'page' : 'false');
      navigation.setAttribute('aria-pressed', String(active));
      navigation.classList.toggle('is-active', active);
    }
    if (next === 'history') renderHistory();
  }

  function renderModules() {
    moduleList.innerHTML = drills.map((drill, index) => {
      const active = index === selected;
      const completed = run?.results.some((row) => row.id === drill.id);
      const lock = run ? 'aria-disabled="true"' : '';
      return `<button type="button" class="module-button${active ? ' is-active' : ''}${completed ? ' is-done' : ''}" data-module="${index}" aria-pressed="${active}" ${lock}>
        <span class="module-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
        <span><span class="module-name">${drill.title}</span><span class="module-meta">${drill.label} <span aria-hidden="true">·</span> ${drillSeconds} 秒</span></span>
        <span class="module-status" aria-hidden="true">${completed ? '✓' : active ? '●' : ''}</span>
      </button>`;
    }).join('');
  }

  function renderIntro() {
    phase = 'ready';
    selected = -1;
    title.textContent = cycleName;
    kicker.textContent = '每日训练';
    description.textContent = `每项 ${drillSeconds} 秒，到时自动结算。`;
    sessionPill.textContent = '待开始';
    progress.innerHTML = `<span class="activity-clock">${timeLabel(drills.length * drillSeconds)}</span>`;
    const preview = [17, 4, 23, 6, 15, 10, 21, 8, 2, 19, 14, 12, 1, 24, 9, 3, 20, 13, 7, 25, 16, 5, 22, 11, 18];
    content.innerHTML = `<div class="start-screen">
      <div class="start-copy">
        <h3>把注意力<br>放回任务上<span>。</span></h3>
        <p>依次练习六个项目，或从列表中选一项单练。</p>
        ${button(`开始${cycleName}`, 'start-cycle', 'primary', 'id="hero-start"')}
      </div>
      <div class="intro-grid-wrap" aria-hidden="true"><div class="intro-grid">${preview.map((number) => `<span class="intro-cell${number === 1 ? ' is-marked' : ''}">${String(number).padStart(2, '0')}</span>`).join('')}</div></div>
    </div>`;
    footer.innerHTML = '<p class="exercise-meta">6 项练习 <span aria-hidden="true">·</span> 训练记录保存在当前浏览器</p>';
    renderModules();
  }

  function renderReady(index, focus = false) {
    phase = 'ready';
    selected = index;
    const drill = drills[index];
    title.textContent = drill.title;
    kicker.textContent = '单项练习';
    description.textContent = drill.description;
    sessionPill.textContent = '待开始';
    progress.innerHTML = `<span class="activity-clock">${timeLabel(drillSeconds)}</span>`;
    content.innerHTML = `<div class="exercise-layout ready-screen">
      <div class="start-label">${drill.label}</div><h3>${drill.title}</h3>
      <p class="exercise-instruction">${drill.description}</p>
      ${button('开始练习', 'start-single')}
    </div>`;
    footer.innerHTML = `<div class="button-row">${button('返回训练首页', 'home', 'text')}${button(`开始${cycleName}`, 'start-cycle', 'secondary')}</div>`;
    renderModules();
    if (focus) content.querySelector('button').focus();
  }

  function startRun(mode) {
    run = { mode, queue: mode === 'cycle' ? drills.map((_drill, index) => index) : [selected], step: 0, results: [] };
    startDrill();
  }

  function startDrill() {
    selected = run.queue[run.step];
    const drill = drills[selected];
    const state = {
      drill, correct: 0, attempts: 0, remaining: drillDuration,
      started: performance.now(), pending: new Set(), hooks: null,
      stepLabel: '', feedback: '请选择答案开始。', feedbackState: '',
    };
    current = state;
    phase = 'running';
    title.textContent = drill.title;
    kicker.textContent = run.mode === 'cycle' ? `${cycleName} · ${run.step + 1} / ${run.queue.length}` : '单项练习';
    description.textContent = drill.description;
    sessionPill.textContent = '训练中';
    progress.innerHTML = '<span class="activity-clock"></span><span class="timer-track" aria-hidden="true"><span class="timer-fill"></span></span>';
    content.innerHTML = '<div class="exercise-mount" tabindex="-1"></div><div class="pause-screen exercise-layout" hidden><h3>训练已暂停</h3><p>准备好后，从当前题目继续。</p></div>';
    hideExercise = content.querySelector('.pause-screen');
    const root = content.querySelector('.exercise-mount');
    renderActiveFooter();
    renderModules();
    state.hooks = drill.start({
      root,
      canAnswer() {
        return current === state && phase === 'running' && millisecondsLeft() > 0;
      },
      record(correct) {
        if (current !== state || phase !== 'running') return;
        state.attempts++;
        if (correct) state.correct++;
        updateFeedback();
      },
      feedback(message, feedbackState = '') {
        if (current !== state) return;
        state.feedback = message;
        state.feedbackState = feedbackState;
        updateFeedback();
      },
      setProgress(stepLabel) {
        if (current !== state) return;
        state.stepLabel = stepLabel;
        updateFeedback();
      },
      wait(callback, ms) {
        if (current !== state) return () => {};
        const job = { callback, remaining: ms, due: 0, id: 0 };
        state.pending.add(job);
        if (phase === 'running') scheduleJob(state, job);
        return () => {
          clearTimeout(job.id);
          state.pending.delete(job);
        };
      },
    });
    root.focus({ preventScroll: true });
    updateClock();
  }

  function scheduleJob(state, job) {
    job.due = performance.now() + job.remaining;
    job.id = setTimeout(() => {
      state.pending.delete(job);
      if (current === state && phase === 'running' && millisecondsLeft() > 0) job.callback();
    }, job.remaining);
  }

  function millisecondsLeft() {
    const elapsed = phase === 'running' ? performance.now() - current.started : 0;
    return Math.max(0, current.remaining - elapsed);
  }

  function updateClock() {
    if (!current) return;
    const remaining = millisecondsLeft();
    const timer = progress.querySelector('.activity-clock');
    const value = timeLabel(remaining / 1000);
    if (timer.textContent !== value) timer.textContent = value;
    progress.classList.toggle('is-low', remaining <= 5000);
    progress.querySelector('.timer-fill').style.width = `${100 * remaining / drillDuration}%`;
    if (phase !== 'running') return;
    if (remaining === 0) {
      finalizeDrill('timeout');
      return;
    }
    tickId = setTimeout(updateClock, Math.min(100, Math.ceil(remaining)));
  }

  function renderActiveFooter() {
    const isPaused = phase === 'paused';
    footer.innerHTML = `<div class="active-footer">
      <div><p class="exercise-feedback" role="status"></p><p class="exercise-meta"></p></div>
      <div class="button-row">${button(isPaused ? '继续' : '暂停', 'toggle-pause', 'secondary')}${button('结束训练', 'stop', 'text')}</div>
    </div>`;
    updateFeedback();
  }

  function updateFeedback() {
    const feedback = footer.querySelector('.exercise-feedback');
    const meta = footer.querySelector('.exercise-meta');
    if (!feedback || !current) return;
    feedback.textContent = current.feedback;
    feedback.dataset.state = current.feedbackState;
    feedback.classList.toggle('is-correct', current.feedbackState === 'success');
    feedback.classList.toggle('is-error', current.feedbackState === 'error');
    meta.textContent = [current.stepLabel, `正确 ${current.correct} / ${current.attempts}`].filter(Boolean).join(' · ');
  }

  function pause(focus = false) {
    if (phase !== 'running') return;
    const remaining = millisecondsLeft();
    if (remaining === 0) {
      finalizeDrill('timeout');
      return;
    }
    current.remaining = remaining;
    phase = 'paused';
    clearTimeout(tickId);
    updateClock();
    for (const job of current.pending) {
      clearTimeout(job.id);
      job.remaining = Math.max(0, job.due - performance.now());
    }
    current.hooks?.pause?.();
    content.querySelector('.exercise-mount').hidden = true;
    hideExercise.hidden = false;
    sessionPill.textContent = '已暂停';
    renderActiveFooter();
    if (focus) footer.querySelector('[data-action="toggle-pause"]').focus();
  }

  function resume() {
    if (phase !== 'paused') return;
    phase = 'running';
    current.started = performance.now();
    for (const job of current.pending) scheduleJob(current, job);
    current.hooks?.resume?.();
    hideExercise.hidden = true;
    content.querySelector('.exercise-mount').hidden = false;
    sessionPill.textContent = '训练中';
    renderActiveFooter();
    footer.querySelector('[data-action="toggle-pause"]').focus();
    updateClock();
  }

  function finalizeDrill(status) {
    if (!current) return;
    const { drill, attempts, correct } = current;
    const elapsed = (drillDuration - millisecondsLeft()) / 1000;
    clearTimeout(tickId);
    for (const job of current.pending) clearTimeout(job.id);
    current.pending.clear();
    current.hooks?.dispose?.();
    current = null;
    progress.classList.remove('is-low');
    run.results.push({ id: drill.id, attempts, correct, elapsed, status });
    if (status === 'stopped' || run.step === run.queue.length - 1) {
      finalizeRun();
      return;
    }
    phase = 'between';
    const next = drills[run.queue[run.step + 1]];
    sessionPill.textContent = '项目间休息';
    progress.innerHTML = `<span class="activity-clock">${run.step + 1} / ${run.queue.length}</span>`;
    content.innerHTML = `<div class="exercise-layout ready-screen"><p class="start-label">本项时间到</p>
      <h3>下一项 · ${next.title}</h3><p class="exercise-instruction">${next.description}</p>
      ${button('开始下一项', 'next')}
    </div>`;
    footer.innerHTML = `<div class="active-footer"><p class="exercise-meta">${drill.title} · 正确 ${correct} / ${attempts} · 用时 ${timeLabel(elapsed)}</p>${button('结束训练', 'stop', 'text')}</div>`;
    renderModules();
    content.querySelector('button').focus();
  }

  function finalizeRun() {
    const result = { date: Date.now(), mode: run.mode, results: run.results };
    run = null;
    lastResult = result;
    saveResult(result);
    phase = 'result';
    const sum = totals(result);
    const completed = sum.completed === (result.mode === 'cycle' ? drills.length : 1);
    title.textContent = '训练结果';
    kicker.textContent = result.mode === 'cycle' ? cycleName : '单项练习';
    description.textContent = '回顾本轮的作答情况。';
    sessionPill.textContent = completed ? '已完成' : '已结束';
    progress.innerHTML = `<span class="activity-clock">${timeLabel(sum.elapsed)}</span>`;
    const rows = drillsFor(result).map((row) => {
      const name = drills.find((drill) => drill.id === row.id).title;
      const status = { stopped: '提前结束', timeout: '时间到', finished: '完成' }[row.status] || '';
      return `<li class="history-row"><span><strong>${name}</strong><small>${status} · ${timeLabel(row.elapsed)}</small></span><span>${row.correct} / ${row.attempts}</span></li>`;
    }).join('');
    content.innerHTML = `<div class="result-screen"><div class="stat-row">
      <div class="stat-card"><span>已练项目</span><strong>${sum.completed} / ${result.mode === 'cycle' ? drills.length : 1}</strong></div>
      <div class="stat-card"><span>正确率</span><strong>${accuracy(sum.correct, sum.attempts)}</strong></div>
      <div class="stat-card"><span>有效训练时间</span><strong>${timeLabel(sum.elapsed)}</strong></div>
    </div><ul class="history-list">${rows}</ul></div>`;
    footer.innerHTML = `<div class="active-footer"><p class="exercise-meta">${persistent ? '本轮结果已保存在当前浏览器' : '浏览器未允许长期保存，本轮记录仅在当前页面可用'}</p>
      <div class="button-row">${button('再练一次', 'retry')}${button('训练记录', 'history', 'secondary')}</div></div>`;
    renderModules();
    footer.querySelector('button').focus();
  }

  function renderHistory() {
    if (!history.length) {
      historyContent.innerHTML = `<div class="exercise-layout ready-screen"><h3>还没有训练记录</h3><p>完成第一轮练习后，就能在这里查看成绩。</p>${button('去训练', 'training')}</div>`;
      return;
    }
    const entries = history.map((item) => {
      const sum = totals(item);
      const detail = drillsFor(item).map((row) => {
        const drill = drills.find((match) => match.id === row.id);
        return `<li class="history-row"><span>${drill.title}</span><span>${row.correct} / ${row.attempts} · ${timeLabel(row.elapsed)}</span></li>`;
      }).join('');
      const name = item.mode === 'cycle' ? cycleName : drills.find((drill) => drill.id === drillsFor(item)[0]?.id)?.title || '单项练习';
      return `<details class="history-entry"><summary class="history-row"><span><strong>${name}</strong><small>${clock.format(item.date)}</small></span><span>${accuracy(sum.correct, sum.attempts)} · ${timeLabel(sum.elapsed)}</span></summary><ul class="history-list">${detail}</ul></details>`;
    }).join('');
    historyContent.innerHTML = `<div class="history-list">${entries}</div>`;
  }

  const actions = {
    home: renderIntro,
    training: () => setView('training'),
    history: () => setView('history'),
    'start-cycle': () => startRun('cycle'),
    'start-single': () => startRun('single'),
    'toggle-pause': () => phase === 'running' ? pause(true) : resume(),
    stop: () => current ? finalizeDrill('stopped') : finalizeRun(),
    next: () => { run.step++; startDrill(); },
    retry: () => startRun(lastResult.mode),
  };

  document.addEventListener('click', (event) => {
    const module = event.target.closest('[data-module]');
    if (module && !run) {
      renderReady(Number(module.dataset.module), true);
      return;
    }
    const trigger = event.target.closest('[data-action]');
    if (trigger) actions[trigger.dataset.action]?.();
  });
  get('nav-training').addEventListener('click', () => setView('training'));
  get('nav-history').addEventListener('click', () => setView('history'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === historyKey || event.key === null) {
      history = readHistory();
      if (view === 'history') renderHistory();
    }
  });
  setView('training');
  renderIntro();
})();
