(function () {
  'use strict';

  const inkColors = [
    { name: '红', value: '#ff747f' },
    { name: '黄', value: '#f7d674' },
    { name: '绿', value: '#8ae8ab' },
    { name: '蓝', value: '#7fb8ff' },
    { name: '紫', value: '#c5a4ff' },
  ];

  const memoryItems = [
    { name: '草莓', icon: '🍓' }, { name: '月亮', icon: '🌙' },
    { name: '风筝', icon: '🪁' }, { name: '耳机', icon: '🎧' },
    { name: '茶壶', icon: '🫖' }, { name: '靴子', icon: '🥾' },
    { name: '邮筒', icon: '📮' }, { name: '蛋糕', icon: '🍰' },
    { name: '火箭', icon: '🚀' }, { name: '锤子', icon: '🔨' },
    { name: '气球', icon: '🎈' }, { name: '吉他', icon: '🎸' },
  ];

  const motions = [
    { name: '旋转', transform: 'rotate(105deg)', neutral: 'rotate(0deg)', rotates: true },
    { name: '放大', transform: 'scale(1.56)', neutral: 'scale(1)' },
    { name: '缩小', transform: 'scale(0.42)', neutral: 'scale(1)' },
    { name: '静止', transform: 'none', neutral: 'none' },
  ];

  const hanziPuzzles = [
    ['女', '子', '好', '她', '妈', '字'],
    ['氵', '每', '海', '梅', '河', '洋'],
    ['扌', '巴', '把', '抱', '拍', '吧'],
    ['纟', '工', '红', '江', '虹', '纲'],
    ['木', '目', '相', '想', '林', '样'],
    ['口', '未', '味', '咏', '昧', '妹'],
    ['日', '青', '晴', '清', '情', '晶'],
    ['足', '兆', '跳', '桃', '跑', '挑'],
    ['亻', '半', '伴', '拌', '件', '位'],
    ['女', '马', '妈', '码', '她', '好'],
    ['囗', '木', '困', '因', '团', '林'],
    ['日', '月', '明', '朋', '晶', '晴'],
    ['亻', '木', '休', '体', '林', '沐'],
    ['亻', '可', '何', '河', '呵', '住'],
    ['亻', '旦', '但', '担', '胆', '伴'],
    ['亻', '本', '体', '休', '位', '笨'],
    ['亻', '主', '住', '注', '柱', '位'],
    ['亻', '火', '伙', '伴', '秋', '灯'],
    ['氵', '工', '江', '红', '河', '虹'],
    ['氵', '可', '河', '何', '呵', '湖'],
    ['氵', '胡', '湖', '糊', '蝴', '海'],
    ['氵', '羊', '洋', '详', '样', '海'],
    ['氵', '青', '清', '晴', '情', '请'],
    ['氵', '包', '泡', '抱', '跑', '炮'],
    ['氵', '干', '汗', '杆', '肝', '江'],
    ['扌', '丁', '打', '灯', '订', '扎'],
    ['扌', '立', '拉', '粒', '泣', '拍'],
    ['扌', '包', '抱', '泡', '跑', '把'],
    ['扌', '白', '拍', '柏', '泊', '拉'],
    ['扌', '合', '拾', '给', '哈', '搭'],
    ['扌', '圭', '挂', '桂', '娃', '持'],
    ['木', '木', '林', '森', '材', '树'],
    ['木', '寸', '村', '材', '树', '时'],
    ['木', '支', '枝', '技', '肢', '权'],
    ['木', '不', '杯', '坏', '怀', '枝'],
    ['木', '兆', '桃', '挑', '跳', '树'],
    ['木', '其', '棋', '期', '旗', '桥'],
    ['口', '乞', '吃', '汽', '叫', '喝'],
    ['口', '马', '吗', '妈', '码', '吧'],
    ['口', '昌', '唱', '倡', '喝', '响'],
    ['口', '交', '咬', '校', '较', '叫'],
    ['口', '欠', '吹', '次', '饮', '叫'],
    ['忄', '青', '情', '清', '请', '晴'],
    ['忄', '白', '怕', '拍', '柏', '忙'],
    ['忄', '夬', '快', '块', '决', '怪'],
    ['忄', '亡', '忙', '忘', '芒', '怕'],
    ['相', '心', '想', '相', '息', '念'],
    ['讠', '兑', '说', '悦', '脱', '话'],
    ['讠', '舌', '话', '活', '甜', '语'],
    ['讠', '吾', '语', '悟', '梧', '话'],
    ['讠', '己', '记', '纪', '起', '认'],
    ['讠', '寺', '诗', '待', '持', '话'],
    ['纟', '氏', '纸', '低', '线', '纪'],
    ['纟', '戋', '线', '浅', '钱', '红'],
    ['纟', '田', '细', '苗', '红', '组'],
    ['纟', '合', '给', '拾', '哈', '结'],
    ['纟', '及', '级', '极', '吸', '纪'],
    ['女', '且', '姐', '组', '祖', '妹'],
    ['女', '口', '如', '她', '好', '姐'],
    ['女', '未', '妹', '昧', '味', '姐'],
    ['禾', '火', '秋', '伙', '和', '灯'],
    ['禾', '口', '和', '知', '如', '种'],
    ['工', '力', '功', '攻', '动', '红'],
    ['火', '丁', '灯', '打', '盯', '炒'],
    ['艹', '田', '苗', '草', '花', '苦'],
    ['艹', '早', '草', '苗', '菜', '卓'],
    ['艹', '化', '花', '草', '芒', '茶'],
    ['中', '心', '忠', '思', '忘', '念'],
    ['田', '心', '思', '忠', '恩', '想'],
    ['田', '力', '男', '勇', '动', '苗'],
    ['雨', '田', '雷', '雪', '霜', '苗'],
    ['门', '口', '问', '间', '闻', '闪'],
  ];

  function shuffle(values) {
    const copy = [...values];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
    }
    return copy;
  }

  function range(count) {
    return Array.from({ length: count }, (_, index) => index + 1);
  }

  function element(tag, className, label) {
    const node = document.createElement(tag);
    node.className = className;
    if (label !== undefined) node.textContent = label;
    return node;
  }

  function button(context, className, label, onClick) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', (event) => {
      if (context.canAnswer() && node.getAttribute('aria-disabled') !== 'true') onClick(event);
    });
    return node;
  }

  function layout(root, instruction) {
    const body = element('div', 'exercise-layout');
    const prompt = element('p', 'exercise-instruction', instruction);
    body.append(prompt);
    root.replaceChildren(body);
    return body;
  }

  function group(className, name) {
    const node = element('div', className);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', name);
    return node;
  }

  function showError(option, context, message) {
    option.classList.remove('is-error');
    option.classList.add('is-error');
    context.wait(() => option.classList.remove('is-error'), 260);
    context.feedback(message, 'error');
  }

  function startSearch(context) {
    const body = layout(context.root, '从 1 开始，按数字从小到大依次点击。');
    const grid = group('number-grid', '五行五列数字表');
    const numbers = range(25);
    let completed = 0;
    body.append(grid);

    function renderBoard() {
      let next = 1;
      context.setProgress(`第 ${completed + 1} 组 · 0 / ${numbers.length}`);
      grid.replaceChildren(...shuffle(numbers).map((value) => {
        const cell = button(context, 'number-cell', value, (event) => {
          const correct = value === next;
          context.record(correct);
          if (!correct) {
            showError(cell, context, `现在要找 ${next}。`);
            return;
          }

          cell.classList.add('is-correct');
          cell.setAttribute('aria-disabled', 'true');
          cell.tabIndex = -1;
          if (next === numbers.length) {
            completed += 1;
            renderBoard();
            context.feedback('这一组找齐了，从 1 开始找下一组。', 'success');
            if (event.detail === 0) grid.firstElementChild.focus();
            return;
          }

          context.setProgress(`第 ${completed + 1} 组 · ${next} / ${numbers.length}`);
          next += 1;
          context.feedback(`继续找 ${next}。`, 'success');
        });
        return cell;
      }));
    }

    renderBoard();
  }

  function startColor(context) {
    const body = layout(context.root, '选择这个字的颜色，忽略字义。');
    const stage = element('div', 'stimulus stroop-stage');
    const word = element('span', 'stroop-word');
    const options = group('option-grid exercise-choices', '选择文字颜色');
    let round = 0;
    let currentInk;

    stage.setAttribute('aria-live', 'polite');
    stage.append(word);
    body.append(stage, options);

    function showWord() {
      const wordChoices = inkColors.filter((color) => color.name !== word.textContent);
      const printedWord = shuffle(wordChoices)[0];
      currentInk = round % 5 === 4
        ? printedWord
        : shuffle(inkColors.filter((color) => color !== printedWord))[0];
      word.style.setProperty('--ink', currentInk.value);
      word.textContent = printedWord.name;
    }

    showWord();

    for (const ink of inkColors) {
      const option = button(context, 'answer-button', ink.name, () => {
        const correct = currentInk === ink;
        context.record(correct);
        if (!correct) {
          showError(option, context, '再看这个字是什么颜色。');
          return;
        }

        round += 1;
        showWord();
        context.feedback('正确，继续看下一个。', 'success');
      });
      options.append(option);
    }
  }

  function startSort(context) {
    const body = layout(context.root, '按实际数值从小到大点击，忽略字的大小。');
    const grid = group('sort-grid', '待排序的数字');
    const order = element('p', 'selected-order');
    body.append(grid, order);

    const fontSizes = [28, 36, 48, 62, 76, 92];
    let completed = 0;

    function renderRound() {
      const count = Math.min(3 + completed, fontSizes.length);
      const minimumGap = 10;
      const available = 99 - (minimumGap - 1) * (count - 1);
      // Reserve space between distinct draws so each adjacent pair differs by at least ten.
      const ascending = shuffle(range(available)).slice(0, count)
        .sort((first, second) => first - second)
        .map((value, index) => value + (minimumGap - 1) * index);
      const numbers = shuffle(ascending);
      const middleSizes = shuffle(fontSizes.slice(1, -1)).slice(0, count - 2);
      const sizes = shuffle([fontSizes[0], ...middleSizes, fontSizes.at(-1)]);
      const sortedPositions = ascending.map((number) => numbers.indexOf(number));
      const sortedSizes = sortedPositions.map((position) => sizes[position]);

      if (sortedSizes.every((size, index) => index === 0 || size > sortedSizes[index - 1])
        || sortedSizes.every((size, index) => index === 0 || size < sortedSizes[index - 1])) {
        const [first, second] = sortedPositions;
        [sizes[first], sizes[second]] = [sizes[second], sizes[first]];
      }

      let cursor = 0;
      order.textContent = '已选数字 —';
      context.setProgress(`已完成 ${completed} 组`);

      grid.replaceChildren(...numbers.map((number, index) => {
        const cell = button(context, 'sort-number', number, (event) => {
          const correct = number === ascending[cursor];
          context.record(correct);
          if (!correct) {
            showError(cell, context, '找一找剩下的最小数。');
            return;
          }

          cursor += 1;
          cell.classList.add('is-correct');
          cell.setAttribute('aria-disabled', 'true');
          cell.tabIndex = -1;
          order.textContent = `已选数字 ${ascending.slice(0, cursor).join(' → ')}`;
          if (cursor < count) {
            context.feedback('接着选剩下的最小数。', 'success');
            return;
          }

          completed += 1;
          context.feedback('这一组排序正确。', 'success');
          renderRound();
          if (event.detail === 0) grid.firstElementChild.focus();
        });
        cell.style.setProperty('--number-size', `${sizes[index]}px`);
        return cell;
      }));
    }

    renderRound();
  }

  function startMemory(context) {
    const body = layout(context.root, '记住出现的六件物品，再按原顺序选出它们。');
    const slots = group('memory-slots', '记忆顺序');
    const preview = element('div', 'stimulus memory-preview');
    const options = group('option-grid exercise-choices', '选择下一件物品');
    let completed = 0;

    preview.setAttribute('aria-live', 'polite');
    body.append(slots, preview, options);

    function renderRound() {
      const bank = shuffle(memoryItems).slice(0, 8);
      const sequence = bank.slice(0, 6);
      const slotItems = sequence.map((_, index) => element('span', 'memory-slot', index + 1));
      const roundLabel = `第 ${completed + 1} 组`;
      let answerIndex = 0;

      slots.replaceChildren(...slotItems);
      options.hidden = true;
      options.replaceChildren();
      preview.hidden = false;
      showItem(0);

      function renderChoices() {
        options.replaceChildren(...shuffle(bank).map((item) => {
          const choice = button(context, 'answer-button', undefined, (event) => {
            const correct = sequence[answerIndex] === item;
            context.record(correct);
            if (!correct) {
              showError(choice, context, '回想刚才下一件出现的物品。');
              return;
            }

            const slot = slotItems[answerIndex];
            slot.textContent = item.icon;
            slot.setAttribute('aria-label', item.name);
            slot.classList.add('is-correct');
            choice.classList.add('is-correct');
            choice.setAttribute('aria-disabled', 'true');
            choice.tabIndex = -1;
            answerIndex += 1;
            if (answerIndex === sequence.length) {
              completed += 1;
              renderRound();
              context.feedback('这一组顺序正确，观察下一组。', 'success');
              if (event.detail === 0) context.root.focus({ preventScroll: true });
              return;
            }

            context.setProgress(`${roundLabel} · ${answerIndex} / ${sequence.length}`);
            context.feedback('顺序正确，继续回忆。', 'success');
          });
          const icon = element('span', 'memory-icon', item.icon);
          icon.setAttribute('aria-hidden', 'true');
          choice.append(icon, element('span', 'memory-name', item.name));
          return choice;
        }));
        preview.hidden = true;
        options.hidden = false;
        context.setProgress(`${roundLabel} · 0 / ${sequence.length}`);
        context.feedback('选出最先出现的物品。', 'neutral');
        if (document.activeElement === context.root) options.firstElementChild.focus();
      }

      function showItem(index) {
        slotItems[index - 1]?.classList.remove('is-current');
        const item = sequence[index];
        if (!item) {
          renderChoices();
          return;
        }

        const icon = element('span', 'memory-icon', item.icon);
        icon.setAttribute('aria-hidden', 'true');
        slotItems[index].classList.add('is-current');
        preview.replaceChildren(icon, element('span', 'memory-name', item.name));
        context.setProgress(`${roundLabel} · 观察 ${index + 1} / ${sequence.length}`);
        context.wait(() => showItem(index + 1), 950);
      }
    }

    renderRound();
  }

  function startMotion(context) {
    const body = layout(context.root, '观察文字实际发生的变化，再选择对应动作。');
    const stage = element('div', 'stimulus motion-stage');
    const word = element('span', 'motion-word');
    const choices = group('option-grid exercise-choices', '选择观察到的动作');
    const replay = button(context, 'exercise-replay', '重播动作', playMotion);
    let remainingMotions = [];
    let behavior;
    let round = 0;
    let animation = null;
    let animationWasRunning = false;

    const options = motions.map((motion) => button(context, 'answer-button', motion.name, () => {
      const correct = behavior === motion;
      context.record(correct);
      if (!correct) {
        const selected = options[motions.indexOf(motion)];
        showError(selected, context, '可以重播一次，再看文字怎么动。');
        return;
      }

      round += 1;
      context.feedback('动作判断正确。', 'success');
      nextMotion();
    }));

    stage.append(word);
    choices.append(...options);
    body.append(stage, choices, replay);

    function playMotion() {
      if (replay.disabled) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const canAnimate = !reduced && typeof word.animate === 'function';
      replay.disabled = true;
      options.forEach((option) => option.setAttribute('aria-disabled', 'true'));
      animation?.cancel();
      animation = null;
      word.style.transform = behavior.neutral;

      if (behavior.rotates && canAnimate) {
        animation = word.animate([
          { transform: behavior.neutral },
          { transform: 'rotate(360deg)' },
        ], { duration: 1600, iterations: Infinity, easing: 'linear' });
      } else {
        context.wait(() => {
          if (!canAnimate) {
            word.style.transform = behavior.transform;
            return;
          }
          animation = word.animate([
            { transform: behavior.neutral },
            { transform: behavior.transform },
          ], { duration: 550, easing: 'ease-in-out', fill: 'forwards' });
        }, 210);
      }

      context.wait(() => {
        replay.disabled = false;
        options.forEach((option) => option.removeAttribute('aria-disabled'));
      }, 780);
    }

    function nextMotion() {
      if (!remainingMotions.length) remainingMotions = shuffle([...motions, ...shuffle(motions).slice(0, 2)]);
      behavior = remainingMotions.pop();
      const otherWords = motions.filter((motion) => motion !== behavior);
      const shown = remainingMotions.length === 1 ? behavior : shuffle(otherWords)[0];
      word.textContent = shown.name;
      context.setProgress(`已完成 ${round} 题`);
      playMotion();
    }

    nextMotion();
    return {
      pause() {
        animationWasRunning = animation?.playState === 'running';
        if (animationWasRunning) animation.pause();
      },
      resume() {
        if (animationWasRunning) animation?.play();
        animationWasRunning = false;
      },
      dispose() { animation?.cancel(); },
    };
  }

  function startHanzi(context) {
    const body = layout(context.root, '观察分开的部件，选出两部分拼成的汉字。');
    const stimulus = group('stimulus hanzi-parts', '分开的汉字部件');
    const left = element('span', 'hanzi-part');
    const right = element('span', 'hanzi-part');
    const plus = element('span', 'hanzi-plus', '+');
    const choices = group('option-grid exercise-choices', '选择拼合后的汉字');
    let remainingPuzzles = [];
    let round = 0;

    plus.setAttribute('aria-hidden', 'true');
    stimulus.append(left, plus, right);
    body.append(stimulus, choices);

    function renderPuzzle() {
      if (!remainingPuzzles.length) remainingPuzzles = shuffle(hanziPuzzles);
      const [first, second, answer, ...distractors] = remainingPuzzles.pop();
      left.textContent = first;
      right.textContent = second;
      context.setProgress(`已完成 ${round} 题`);

      choices.replaceChildren(...shuffle([answer, ...distractors]).map((value) => {
        const option = button(context, 'answer-button', value, (event) => {
          const correct = value === answer;
          context.record(correct);
          if (!correct) {
            showError(option, context, '再看看两个部件合在一起是什么字。');
            return;
          }

          round += 1;
          context.feedback('拼合正确。', 'success');
          renderPuzzle();
          if (event.detail === 0) choices.firstElementChild.focus();
        });
        return option;
      }));
    }

    renderPuzzle();
  }

  const drillSeconds = 60;
  const drills = [
    { id: 'search', title: '数字搜索', label: '视觉搜索', description: '在 5 × 5 表格中，从 1 到 25 依次寻找数字。', start: startSearch },
    { id: 'color', title: '颜色干扰', label: '抑制干扰', description: '根据每个字的显示颜色作答，忽略字义。', start: startColor },
    { id: 'sort', title: '数字排序', label: '选择性注意', description: '按实际数值从小到大点击，忽略字号。', start: startSort },
    { id: 'memory', title: '顺序记忆', label: '工作记忆', description: '看完依次出现的六件物品，再按顺序回忆。', start: startMemory },
    { id: 'motion', title: '动作辨认', label: '动态辨识', description: '观察文字的旋转、放大、缩小或静止，再选出它实际发生的变化。', start: startMotion },
    { id: 'hanzi', title: '汉字拼合', label: '字形整合', description: '把分开的两个部件在脑中合在一起，找出完整的汉字。', start: startHanzi },
  ];

  window.FocusExercises = { drills, drillSeconds };
}());
