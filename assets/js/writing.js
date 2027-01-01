// No script required to read the article. Upgrade each group independently.
export function initWriting() {
  document.querySelectorAll('.gc-tabs').forEach((group, groupIndex) => {
    if (group.querySelector(':scope > [role="tablist"]')) return;
    const panels = Array.from(group.querySelectorAll(':scope > .gc-tab'));
    if (panels.length < 2) return;
    const bar = document.createElement('div');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', group.dataset.label || panels.map(p => p.firstElementChild.textContent).join(' / '));
    const tabs = panels.map((panel, i) => {
      const id = 'gc-tabs-' + groupIndex + '-' + i;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = panel.querySelector(':scope > .gc-tab-label').textContent;
      tab.setAttribute('role', 'tab');
      tab.id = id + '-tab';
      panel.id = id;
      tab.setAttribute('aria-controls', id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      bar.append(tab);
      return tab;
    });
    const activate = index => {
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(index === i));
        tab.tabIndex = index === i ? 0 : -1;
        panels[i].hidden = index !== i;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(i));
      tab.addEventListener('keydown', e => {
        const keys = {
          ArrowLeft: (i + tabs.length - 1) % tabs.length,
          ArrowRight: (i + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (!Object.hasOwn(keys, e.key) || e.metaKey || e.altKey || e.ctrlKey) return;
        e.preventDefault();
        activate(keys[e.key]);
        tabs[keys[e.key]].focus();
      });
    });
    group.prepend(bar);
    activate(0);
  });
  function revealTarget() {
    const target = document.querySelector(':target');
    if (!target) return;
    let changed = false;
    for (let panel = target.closest('.gc-tab[hidden]'); panel; panel = panel.parentElement.closest('.gc-tab[hidden]')) {
      document.getElementById(panel.getAttribute('aria-labelledby'))?.click();
      changed = true;
    }
    if (changed) target.scrollIntoView?.();
  }
  if (document.querySelector('.gc-tabs')) {
    revealTarget();
    window.addEventListener('hashchange', revealTarget);
  }
}
