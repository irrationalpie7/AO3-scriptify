function createRipple(event: PointerEvent) {
  const button = event.currentTarget as HTMLButtonElement;

  const circle = document.createElement('span');
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
  circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
  circle.classList.add('ripple');

  const ripple = button.getElementsByClassName('ripple')[0];

  if (ripple) {
    ripple.remove();
  }

  button.appendChild(circle);
}

export function doRippleForClickable(element: HTMLElement): void {
  element.addEventListener('click', createRipple);
}

export function doRippleForClickablesIn(element: HTMLElement): void {
  const clickables = element.querySelectorAll('button');
  for (const clickable of clickables) {
    clickable.addEventListener('click', createRipple);
  }
}
