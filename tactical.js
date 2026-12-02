(function () {
  'use strict';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const range = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function place(node, point) {
    node.style.left = point.x + '%';
    node.style.top = point.y + '%';
  }

  function distance(arena, a, b) {
    return Math.hypot((a.x - b.x) * arena.clientWidth / 100, (a.y - b.y) * arena.clientHeight / 100);
  }

  function target(arena, kind, diameter) {
    const node = element('span', 'tactical-target');
    node.dataset.kind = kind;
    node.style.width = diameter + 'px';
    node.style.height = diameter + 'px';
    node.hidden = true;
    arena.append(node);
    return node;
  }

  function makeBoard(context, kind, instruction, shoot) {
    const lifecycle = new AbortController();
    const options = { signal: lifecycle.signal };
    const layout = element('div', 'exercise-layout tactical-exercise');
    const cue = element('p', 'tactical-cue');
    const arena = element('div', 'tactical-arena');
    arena.dataset.drill = kind;
    arena.tabIndex = 0;
    arena.setAttribute('role', 'group');
    arena.setAttribute('aria-label', '训练区。可点击或轻触。键盘可用方向键移动准星，Shift 微调，回车或空格确认。');
    const cursor = element('span', 'tactical-pointer');
    cursor.hidden = true;
    arena.append(cursor);
    layout.append(element('p', 'exercise-instruction', instruction), cue, arena);
    context.root.replaceChildren(layout);

    let aim = { x: 50, y: 50 };
    arena.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !context.canAnswer()) return;
      event.preventDefault();
      arena.focus({ preventScroll: true });
      const box = arena.getBoundingClientRect();
      aim = {
        x: clamp(100 * (event.clientX - box.left - arena.clientLeft) / arena.clientWidth, 0, 100),
        y: clamp(100 * (event.clientY - box.top - arena.clientTop) / arena.clientHeight, 0, 100),
      };
      cursor.hidden = true;
      shoot(aim);
    }, options);

    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    arena.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !context.canAnswer()) return;
      const direction = directions[event.key];
      if (direction) {
        event.preventDefault();
        const step = event.shiftKey ? 2 : 12;
        aim = {
          x: clamp(aim.x + 100 * step * direction[0] / arena.clientWidth, 0, 100),
          y: clamp(aim.y + 100 * step * direction[1] / arena.clientHeight, 0, 100),
        };
        place(cursor, aim);
        cursor.hidden = false;
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (event.repeat) return;
        place(cursor, aim);
        cursor.hidden = false;
        shoot(aim);
      }
    }, options);

    return {
      layout, arena, cue, options,
      coarse: window.matchMedia('(pointer: coarse)').matches,
      dispose: () => lifecycle.abort(),
    };
  }

  function startPreaim(context) {
    const board = makeBoard(context, 'preaim', '沿墙上虚线的高度，预判指定刻度正上方的位置。点击后会显示实际目标。', shoot);
    const { arena, cue } = board;
    const wall = element('span', 'tactical-wall');
    const guide = element('span', 'tactical-guide');
    const ticks = [1, 2].map(n => element('span', 'tactical-tick', String(n)));
    const marker = element('span', 'tactical-crosshair');
    arena.append(wall, guide, ...ticks, marker);
    const diameter = board.coarse ? 38 : 30;
    const actual = target(arena, 'preview', diameter);
    let expected;
    let accepting = false;
    let count = 0;
    let totalOffset = 0;

    function next() {
      const left = Math.random() < .5;
      const width = range(30, 52);
      const first = width + range(6, 12);
      const second = first + range(10, 22);
      const positions = [first, second].map(x => left ? x : 100 - x);
      const index = Math.random() < .5 ? 0 : 1;
      expected = { x: positions[index], y: range(30, 63) };
      wall.dataset.side = left ? 'left' : 'right';
      for (const node of [wall, guide]) {
        node.style.width = width + '%';
        node.style.left = left ? '0' : 'auto';
        node.style.right = left ? 'auto' : '0';
      }
      guide.style.top = expected.y + '%';
      ticks.forEach((tick, i) => { tick.style.left = positions[i] + '%'; });
      actual.hidden = true;
      marker.hidden = true;
      accepting = true;
      cue.textContent = '预瞄 ' + (index + 1) + ' 号刻度正上方，与虚线同高。';
      context.setProgress('第 ' + (count + 1) + ' 次预瞄');
    }

    function shoot(point) {
      if (!accepting) return;
      accepting = false;
      const offset = distance(arena, expected, point);
      const correct = offset <= diameter / 2;
      count++;
      totalOffset += offset;
      place(marker, point);
      place(actual, expected);
      marker.className = 'tactical-crosshair ' + (correct ? 'is-hit' : 'is-miss');
      marker.hidden = false;
      actual.hidden = false;
      cue.textContent = '十字是你的落点，圆点是目标。';
      context.record(correct);
      context.feedback((correct ? '命中' : '未命中') + '，距中心 ' + Math.round(offset) + ' px。', correct ? 'success' : 'error');
      context.wait(next, 730);
    }

    next();
    return {
      dispose: board.dispose,
      metrics: () => count ? { meanOffset: Math.round(totalOffset / count) } : {},
    };
  }

  function startStop(context) {
    const settleMs = 100;
    const board = makeBoard(context, 'stop', '按住 A / D 或下方按钮横移。看到圆点后松开，等「已停稳」再点击。本练习的停稳窗口为 100 ms。', shoot);
    const { arena, cue, options } = board;
    const diameter = board.coarse ? 44 : 32;
    const circle = target(arena, 'stop', diameter);
    const runner = element('span', 'tactical-runner');
    const controls = element('div', 'tactical-controls');
    arena.append(runner);
    board.layout.append(controls);
    const held = new Map();
    const buttons = new Map();
    let position = 50;
    let base;
    let expected;
    let armed = false;
    let locked = false;
    let releasedAt = null;
    let lastFrame = 0;
    let frame = 0;
    let cancelSettling = null;
    let attempts = 0;
    let early = 0;
    let hits = 0;
    let totalDelay = 0;

    function renderPosition() {
      runner.style.left = position + '%';
      expected = { x: base.x - (position - 50) * .42, y: base.y };
      place(circle, expected);
    }

    function next() {
      position = 50;
      base = { x: range(34, 66), y: range(30, 66) };
      armed = false;
      locked = false;
      releasedAt = null;
      circle.hidden = true;
      renderPosition();
      cue.textContent = '按住 A 或 D 横移，让圆点出现。';
      context.setProgress('第 ' + (attempts + 1) + ' 次横移');
    }

    function advance() {
      const now = context.elapsedMs();
      const directions = new Set(held.values());
      const direction = Number(directions.has(1)) - Number(directions.has(-1));
      position = clamp(position + direction * (now - lastFrame) * .048, 10, 90);
      lastFrame = now;
      renderPosition();
      if (!armed && Math.abs(position - 50) >= 5) {
        armed = true;
        circle.hidden = false;
        cue.textContent = '圆点已出现，松开移动键。';
      }
    }

    function animate() {
      frame = 0;
      if (!context.canAnswer() || !held.size || locked) return;
      advance();
      frame = requestAnimationFrame(animate);
    }

    function updateButtons() {
      for (const [direction, button] of buttons) {
        const active = [...held.values()].includes(direction);
        button.classList.toggle('is-held', active);
        button.setAttribute('aria-pressed', String(active));
      }
    }

    function clearMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (cancelSettling) cancelSettling();
      cancelSettling = null;
      held.clear();
      updateButtons();
    }

    function press(source, direction) {
      if (!context.canAnswer() || locked || held.has(source)) return;
      if (held.size) advance();
      if (cancelSettling) cancelSettling();
      cancelSettling = null;
      releasedAt = null;
      held.set(source, direction);
      lastFrame = context.elapsedMs();
      updateButtons();
      cue.textContent = armed ? '松开移动键后再点击。' : '保持横移，直到圆点出现。';
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function release(source) {
      if (!held.has(source)) return;
      if (context.canAnswer()) advance();
      held.delete(source);
      updateButtons();
      if (held.size) return;
      cancelAnimationFrame(frame);
      frame = 0;
      if (!context.canAnswer()) return;
      if (!armed) {
        cue.textContent = '还差一点，再横移一段直到圆点出现。';
        return;
      }
      releasedAt = context.elapsedMs();
      cue.textContent = '已松键，正在停稳。';
      cancelSettling = context.wait(() => {
        cancelSettling = null;
        cue.textContent = '已停稳，点击圆点。';
      }, settleMs);
    }

    function shoot(point) {
      if (locked) return;
      if (held.size) advance();
      if (!armed || (!held.size && releasedAt === null)) {
        context.feedback('先按住移动键，看到圆点后松开。');
        return;
      }
      const delay = releasedAt === null ? 0 : context.elapsedMs() - releasedAt;
      const tooEarly = held.size > 0 || delay < settleMs;
      const correct = !tooEarly && distance(arena, expected, point) <= diameter / 2;
      locked = true;
      attempts++;
      if (tooEarly) early++;
      if (correct) {
        hits++;
        totalDelay += delay;
      }
      const timing = held.size ? '点击时仍在横移' : '松键后 ' + Math.round(delay) + ' ms';
      const result = tooEarly ? '提前点击' : correct ? '命中' : '落点偏离圆点';
      clearMotion();
      cue.textContent = result;
      context.record(correct);
      context.feedback(result + ' · ' + timing + '。', correct ? 'success' : 'error');
      context.wait(next, 470);
    }

    function cancelInput() {
      if (!held.size) return;
      clearMotion();
      releasedAt = null;
      cue.textContent = '重新按住 A 或 D，松开后继续。';
    }

    function keyboardDirection(event) {
      if (event.code === 'KeyA' || event.key.toLowerCase() === 'a') return -1;
      if (event.code === 'KeyD' || event.key.toLowerCase() === 'd') return 1;
      return 0;
    }

    window.addEventListener('keydown', (event) => {
      const direction = keyboardDirection(event);
      if (!direction || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || !context.canAnswer()) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      press('key' + direction, direction);
    }, options);
    window.addEventListener('keyup', (event) => release('key' + keyboardDirection(event)), options);
    window.addEventListener('blur', cancelInput, options);
    for (const direction of [-1, 1]) {
      const key = element('button', 'tactical-key', direction === -1 ? 'A 左移' : 'D 右移');
      key.type = 'button';
      key.setAttribute('aria-pressed', 'false');
      buttons.set(direction, key);
      controls.append(key);
      key.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || !context.canAnswer()) return;
        event.preventDefault();
        key.setPointerCapture(event.pointerId);
        press('pointer' + event.pointerId, direction);
      }, options);
      key.addEventListener('pointerup', (event) => release('pointer' + event.pointerId), options);
      for (const name of ['lostpointercapture', 'pointercancel']) {
        key.addEventListener(name, (event) => {
          if (held.has('pointer' + event.pointerId)) cancelInput();
        }, options);
      }
      key.addEventListener('keydown', (event) => {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        if (!event.repeat) press('button' + direction, direction);
      }, options);
      key.addEventListener('keyup', (event) => {
        if (event.key === ' ' || event.key === 'Enter') release('button' + direction);
      }, options);
      key.addEventListener('blur', () => {
        if (held.has('button' + direction)) cancelInput();
      }, options);
    }

    next();
    return {
      pause: cancelInput,
      dispose() { clearMotion(); board.dispose(); },
      metrics() {
        const stats = { earlyShots: early };
        if (hits) stats.meanStopDelay = Math.round(totalDelay / hits);
        return stats;
      },
    };
  }

  function startMicro(context) {
    const board = makeBoard(context, 'micro', '先点虚线起始环，再用一次小幅移动点中旁边的实心圆。', shoot);
    const { arena, cue } = board;
    const anchorSize = board.coarse ? 44 : 36;
    const size = board.coarse ? 32 : 22;
    const anchor = target(arena, 'anchor', anchorSize);
    const circle = target(arena, 'micro', size);
    let currentPoint;
    let phase;
    let startedAt;
    const times = [];

    function next() {
      phase = 'anchor';
      currentPoint = { x: range(32, 68), y: range(36, 64) };
      place(anchor, currentPoint);
      anchor.hidden = false;
      circle.hidden = true;
      cue.textContent = '点击虚线起始环。';
      context.setProgress('第 ' + (times.length + 1) + ' 次微调');
    }

    function shoot(point) {
      if (phase === 'feedback') return;
      if (phase === 'anchor') {
        if (distance(arena, currentPoint, point) > anchorSize / 2) {
          context.feedback('本次微调从虚线环内开始。');
          return;
        }
        const angle = range(0, Math.PI * 2);
        const shift = range((anchorSize + size) / 2 + 4, board.coarse ? 64 : 54);
        const width = arena.clientWidth;
        const height = arena.clientHeight;
        const marginX = 100 * (size / 2 + 2) / width;
        const marginY = 100 * (size / 2 + 2) / height;
        currentPoint = {
          x: clamp(currentPoint.x + 100 * Math.cos(angle) * shift / width, marginX, 100 - marginX),
          y: clamp(currentPoint.y + 100 * Math.sin(angle) * shift / height, marginY, 100 - marginY),
        };
        place(circle, currentPoint);
        anchor.hidden = true;
        circle.hidden = false;
        phase = 'aim';
        startedAt = context.elapsedMs();
        cue.textContent = '小幅修正，点击实心圆。';
        return;
      }
      const offset = distance(arena, currentPoint, point);
      const correct = offset <= size / 2;
      context.record(correct);
      if (!correct) {
        context.feedback('距中心 ' + Math.round(offset) + ' px，再微调一次。', 'error');
        return;
      }
      const elapsed = Math.round(context.elapsedMs() - startedAt);
      times.push(elapsed);
      phase = 'feedback';
      cue.textContent = '已命中。';
      context.feedback('微调用时 ' + elapsed + ' ms。', 'success');
      context.wait(next, 220);
    }

    next();
    return {
      dispose: board.dispose,
      metrics() {
        if (!times.length) return {};
        const sorted = [...times].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
        return { medianAdjust: Math.round(median) };
      },
    };
  }

  window.TacticalTraining = { drills: [
    { id: 'tac-preaim', title: '转角预瞄', label: '准星预置', description: '在圆点出现前，用墙上的高度线和地面刻度预判它的位置。', start: startPreaim,
      metrics: [{ key: 'meanOffset', label: '平均预瞄偏差', unit: 'px' }] },
    { id: 'tac-stop', title: '停稳首发', label: '移动与点击', description: '练习横移、松键、停稳后点击的顺序，观察每次点击的时机。', start: startStop,
      metrics: [{ key: 'earlyShots', label: '提前点击', unit: '次' }, { key: 'meanStopDelay', label: '停稳命中用时', unit: 'ms' }] },
    { id: 'tac-micro', title: '小幅修正', label: '精细控鼠', description: '从起始环移动到相邻的小圆点，记录微调速度和命中率。', start: startMicro,
      metrics: [{ key: 'medianAdjust', label: '命中用时中位数', unit: 'ms' }] },
  ] };
})();
