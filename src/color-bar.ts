import {
  numDistinctColors,
  isLight,
  initializeColors,
  createOrShowEditPane,
} from './pick-colors';
import {doRippleForClickable, doRippleForClickablesIn} from './form-tweaks';

const colorState = {num: -1, increase: false, locked: false, lockIndex: 0};

/**
 * @param {boolean} permanently
 */
function addColor(permanently: boolean): void {
  if (permanently) {
    colorState.increase = false;
  } else {
    colorState.increase = true;
  }
  if (colorState.num >= numDistinctColors() - 1) {
    colorState.num = numDistinctColors() - 1;
    return;
  }
  colorState.num++;
  addColorToColorBar(colorState.num);

  if (allColorsExist()) {
    const plusButton = document.querySelector<HTMLButtonElement>(
      '#scriptify-button-plus',
    );
    plusButton!.disabled = true;
  }
}

function getButton(colorId: number): HTMLButtonElement | null {
  const buttonList = document.querySelector('#scriptify-button-list');
  return (
    buttonList?.querySelector<HTMLButtonElement>(
      `#scriptify-button-${colorId}`,
    ) ?? null
  );
}

function getActiveButton(): HTMLButtonElement | null {
  const buttonList = document.querySelector('#scriptify-button-list');
  return buttonList?.querySelector<HTMLButtonElement>('.active-button') ?? null;
}

/**
 * @param {number} colorId
 * @returns {boolean}
 */
function lockColor(colorId: number): boolean {
  if (colorId > colorState.num || colorId < 0) {
    return false;
  }

  const button = getButton(colorId);
  if (!button) {
    return false;
  }

  const prevActive = getActiveButton();
  if (prevActive) {
    prevActive.disabled = false;
    prevActive.classList.remove('active-button');
  }

  button.disabled = true;
  button.classList.add('active-button');
  colorState.locked = true;
  colorState.lockIndex = colorId;
  return true;
}

/**
 *
 */
function unlockColors(): void {
  const prevActive = getActiveButton();
  if (prevActive) {
    prevActive.disabled = false;
    prevActive.classList.remove('active-button');
  }

  const button = document.querySelector<HTMLButtonElement>(
    '#scriptify-button-rotate',
  )!;
  button.disabled = true;
  button.classList.add('active-button');
  colorState.locked = false;
}

/**
 * Whether all valid colors are present in the color bar
 *
 * @returns {boolean}
 */
function allColorsExist(): boolean {
  return colorState.num === numDistinctColors() - 1;
}

/**
 * Add + button to color bar
 */
function addPlusToColorBar(): void {
  const buttonList = document.querySelector('#scriptify-button-list');

  const button = document.createElement('button');
  button.id = 'scriptify-button-plus';
  button.classList.add('inverse');
  button.textContent = '+';
  button.addEventListener('click', () => {
    addColor(true);
  });

  const listItem = document.createElement('li');
  buttonList?.appendChild(listItem);
  listItem.appendChild(button);
}

/**
 * Update color bar
 *
 * @param {number} i
 */
function addColorToColorBar(i: number): void {
  const buttonList = document.querySelector('#scriptify-button-list');

  const button = document.createElement('button');
  button.id = `scriptify-button-${i}`;
  button.classList.add(`color-${i}`);
  button.textContent = `${i < 10 ? i : String.fromCharCode(65 + i - 10)}`;
  const color = i;
  button.addEventListener('click', () => lockColor(color));

  const listItem = document.createElement('li');
  buttonList?.insertBefore(listItem, buttonList?.lastChild);
  listItem.appendChild(button);
  doRippleForClickable(button);
}

/**
 * Changes a quote's color
 *
 * @param {HTMLElement} quote
 */
function click(quote: HTMLElement): void {
  // Check whether quote is *supposed* to be clickable
  if (!quote.classList.contains('active-quote')) {
    return;
  }

  const tryCurColor = Number(quote.dataset.color);
  const curColor = Number.isNaN(tryCurColor)
    ? Number(quote.dataset.original)
    : tryCurColor;
  const newColor = colorState.locked
    ? colorState.lockIndex
    : (curColor + 1) % (colorState.num + 1);

  if (
    (colorState.increase && newColor !== 0) ||
    (colorState.locked && colorState.lockIndex === colorState.num)
  ) {
    addColor(false);
  }

  if (newColor === colorState.num) {
    colorState.increase = true;
  } else {
    colorState.increase = false;
  }

  quote.classList.remove(`color-${curColor}`);
  quote.classList.add(`color-${newColor}`);
  quote.dataset.color = `${newColor}`;
  quote.removeAttribute('data-original');
}

/**
 * Make quotes clickable
 *
 * @param {HTMLElement} quote
 */
export function enableQuoteClicking(quote: HTMLElement) {
  // make quote act like a button:
  quote.role = 'button';
  quote.tabIndex = 0;
  quote.classList.add('active-quote');
  quote.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      click(quote);
      return;
    }
    if (e.ctrlKey) {
      return;
    }
    if (e.key === 'Escape') {
      toggleColorOff(quote);
    }
    if (e.key === '+') {
      unlockColors();
      click(quote);
      return;
    }
    if (!/[a-zA-Z0-9]/.test(e.key)) {
      return;
    }
    if (/[0-9]/.test(e.key)) {
      // attempt to lock color, or return
      if (!lockColor(Number(e.key))) {
        return;
      }
    }
    if (/[a-zA-Z]/.test(e.key)) {
      // 'A' should be 10
      // attempt to lock color, or return
      if (!lockColor(e.keyCode - 65 + 10)) {
        return;
      }
    }
    click(quote);
  });
  quote.addEventListener('click', () => click(quote));
  quote.addEventListener('contextmenu', event => {
    // Toggle plain background on right-click
    event.preventDefault();
    toggleColorOff(quote);
  });
}

function toggleColorOff(quote: HTMLElement) {
  // Toggle data values
  const [value, backup] = quote.dataset.color
    ? ['color', 'original']
    : ['original', 'color'];
  quote.dataset[backup] = quote.dataset[value];
  quote.removeAttribute(`data-${value}`);
  // Toggle formatting
  const colorClass = `color-${quote.dataset[backup]}`;
  if (quote.classList.contains(colorClass)) {
    quote.classList.remove(colorClass);
  } else {
    quote.classList.add(colorClass);
  }
}
/**
 * Inject color bar
 *
 * @returns {HTMLDivElement}
 */
export function injectColorBar(): HTMLDivElement {
  console.log('initializing colors');
  initializeColors();
  console.log(document.getElementById('color-0'));
  console.log('colors initialized?');
  const colorBar = document.createElement('div');
  colorBar.id = 'color-bar';
  colorBar.classList.add('hidden');
  const work = document.querySelector('#workskin');
  work?.parentNode?.insertBefore(colorBar, work);
  colorBar.parentElement!.style.overflow = 'unset';

  const div = document.createElement('div');
  colorBar.appendChild(div);

  const editButton = document.createElement('button');
  editButton.classList.add('material-icons');
  editButton.classList.add('edit');
  editButton.classList.add('inverse');
  editButton.textContent = 'edit';
  editButton.addEventListener('click', () => createOrShowEditPane(colorBar));
  // FIXME: fix edit pane (managed to crash firefox with it lol)
  // div.appendChild(editButton);

  const modeButton = document.createElement('button');
  modeButton.classList.add('material-icons');
  modeButton.classList.add('mode');
  // pick initial light/dark mode
  const body = document.querySelector('body');
  if (body && isLight(window.getComputedStyle(body).backgroundColor)) {
    modeButton.classList.add('dark-mode');
    modeButton.textContent = 'dark_mode';
    colorBar.classList.add('light-mode');
  } else {
    modeButton.classList.add('light-mode');
    modeButton.textContent = 'light_mode';
    colorBar.classList.add('dark-mode');
  }
  div.appendChild(modeButton);
  modeButton.addEventListener('click', () => {
    if (modeButton.classList.contains('dark-mode')) {
      // update button
      modeButton.classList.remove('dark-mode');
      modeButton.classList.add('light-mode');
      modeButton.textContent = 'light_mode';
      // update color bar
      colorBar.classList.add('dark-mode');
      colorBar.classList.remove('light-mode');
    } else {
      // update button
      modeButton.classList.remove('light-mode');
      modeButton.classList.add('dark-mode');
      modeButton.textContent = 'dark_mode';
      // update color bar
      colorBar.classList.add('light-mode');
      colorBar.classList.remove('dark-mode');
    }
  });

  const pin_button = document.createElement('input');
  pin_button.id = 'pin_button';
  pin_button.type = 'checkbox';
  pin_button.classList.add('pin');
  pin_button.checked = true;
  colorBar.classList.add('sticky');
  pin_button.addEventListener('change', () => {
    if (pin_button.checked) {
      colorBar.classList.add('sticky');
    } else {
      colorBar.classList.remove('sticky');
    }
  });
  pin_button.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      pin_button.click();
    }
  });

  const pin_button_label = document.createElement('label');
  pin_button_label.htmlFor = 'pin_button';
  pin_button_label.textContent = 'push_pin';
  pin_button_label.classList.add('material-icons');
  pin_button_label.classList.add('pin-label');
  pin_button_label.classList.add('inverse');
  pin_button_label.appendChild(pin_button);

  const info = document.createElement('p');
  info.innerHTML =
    'Rotate through available colors or pick a particular color to paint.';
  div.appendChild(info);

  const buttonList = document.createElement('ul');
  buttonList.id = 'scriptify-button-list';
  div.appendChild(buttonList);
  div.appendChild(pin_button_label);

  const button = document.createElement('button');
  button.id = `scriptify-button-rotate`;
  button.textContent = `Rotate`;
  button.addEventListener('click', () => {
    const prevActive = getActiveButton();
    if (prevActive) {
      prevActive.disabled = false;
      prevActive.classList.remove('active-button');
    }

    button.disabled = true;
    button.classList.add('active-button');
    colorState.locked = false;
  });
  button.classList.add('active-button');
  button.disabled = true;
  // start unlocked
  colorState.locked = false;
  const listItem = document.createElement('li');
  buttonList?.appendChild(listItem);
  listItem.appendChild(button);

  addPlusToColorBar();
  addColor(true);
  addColor(false);

  doRippleForClickablesIn(colorBar);

  return colorBar;
}
