// An inert template keeps third-party audio embeds off the network until requested.
export function initPlayers() {
  for (const button of document.querySelectorAll('.gc-music .gc-load')) {
    const panel = button.closest('.gc-music');
    const template = panel.querySelector('template');
    if (!template) continue;
    button.hidden = false;
    button.addEventListener('click', () => {
      const frame = panel.querySelector('iframe');
      if (frame) frame.remove();
      else panel.appendChild(template.content.cloneNode(true));
      button.setAttribute('aria-expanded', String(!frame));
    });
  }
}
