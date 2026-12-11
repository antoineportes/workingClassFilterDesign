//  BODY > NAV (top)
function toggleDropdown(event)
{
  event.stopPropagation();
  const menu = document.querySelector('body > nav .dropdown menu');
  const btn = document.querySelector('body > nav .dropdown button');
  const isOpen = menu.classList.contains('show');
  if (isOpen)
  {
    menu.classList.remove('show');
    btn.setAttribute('aria-expanded', 'false');
  }
  else
  {
    menu.classList.add('show');
    btn.setAttribute('aria-expanded', 'true');
  }
}
////  Close on click (anywhere)
window.addEventListener
(
  'click', () =>
  {
    const menu = document.querySelector('body > nav .dropdown menu');
    const btn = document.querySelector('body > nav .dropdown button');
    if (menu && menu.classList.contains('show'))
    {
      menu.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
    }
  }
);


//  POP-UPs
document.body.addEventListener
(
  'mouseover', (e) =>
  {
    const trigger = e.target.closest('wc-popup');
    if (!trigger) return;
    const popup = trigger.querySelector('.actual-popup');
    if (!popup) return;
    document.body.appendChild(popup);
    const rect = trigger.getBoundingClientRect();
    popup.style.left = `${rect.left + (rect.width * 0.5)}px`;
    popup.style.top = `${rect.top}px`;
    popup.offsetHeight;
    popup.classList.add('is-visible');
    trigger.addEventListener
    (
      'mouseleave', () =>
      {
        popup.classList.remove('is-visible');
        setTimeout
        (
          () =>
            {
              if (!popup.classList.contains('is-visible'))
              {
                trigger.appendChild(popup);
              }
            }, 200
          );
      },
      { once: true }
    );
  }
);