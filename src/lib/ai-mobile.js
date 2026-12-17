/* Phone layout controller: one pane at a time, bottom tab bar, big run/stop buttons. */
import './mobile.css';
import {getVm} from './ai-sync.js';

const PANES = [['blocks', '🧩', 'Blocks'], ['stage', '🎮', 'Stage'], ['sprites', '🐱', 'Sprites']];

export default () => {
    const mq = window.matchMedia('(max-width: 800px)');
    const bar = document.createElement('div');
    bar.id = 'ai-mobile-bar';
    const setPane = name => {
        document.body.dataset.pane = name;
        bar.querySelectorAll('button[data-pane]').forEach(b => b.classList.toggle('on', b.dataset.pane === name));
        // Blockly needs a resize when its container becomes visible
        setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };
    PANES.forEach(([id, icon, label]) => {
        const b = document.createElement('button');
        b.dataset.pane = id;
        b.innerHTML = `<span>${icon}</span>${label}`;
        b.addEventListener('click', () => setPane(id));
        bar.appendChild(b);
    });
    const run = document.createElement('button');
    run.className = 'go';
    run.innerHTML = '<span>▶</span>Run';
    run.addEventListener('click', () => {
        const vm = getVm();
        if (!vm) return;
        vm.start();
        vm.greenFlag();
        setPane('stage');
    });
    const stop = document.createElement('button');
    stop.className = 'stop';
    stop.innerHTML = '<span>■</span>Stop';
    stop.addEventListener('click', () => {
        const vm = getVm();
        if (vm) vm.stopAll();
    });
    bar.appendChild(run);
    bar.appendChild(stop);
    document.body.appendChild(bar);
    const apply = () => {
        document.body.classList.toggle('ai-mobile', mq.matches);
        if (mq.matches && !document.body.dataset.pane) setPane('stage');
        window.dispatchEvent(new Event('resize'));
    };
    mq.addEventListener('change', apply);
    apply();
};
