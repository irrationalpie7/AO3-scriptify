import {doRippleForClickablesIn} from './form-tweaks';

// Original set of colors, generated with 14 steps of d3.interpolateRainbow
// (Plus bright red as the last/error color)
const origColors = [
  '#585fd2',
  '#aff05b',
  '#a83cb3',
  '#34f07e',
  '#ff507a',
  '#1fb3d3',
  '#f89b31',
  '#3988e1',
  '#d2c934',
  '#6e40aa',
  '#6bf75c',
  '#df40a1',
  '#1bd9ac',
  '#ff704e',
  '#ff0000',
];

// Colors from https://colorbrewer2.org/#type=qualitative&scheme=Set3&n=12
const brewerSet = [
  '#8dd3c7',
  '#ffffb3',
  '#bebada',
  '#fb8072',
  '#80b1d3',
  '#fdb462',
  '#b3de69',
  '#fccde5',
  '#d9d9d9',
  '#bc80bd',
  '#ccebc5',
  '#ffed6f',
];

// Colors from https://colorbrewer2.org/#type=qualitative&scheme=Paired&n=12
const brewerPairs = [
  '#a6cee3',
  '#1f78b4',
  '#b2df8a',
  '#33a02c',
  '#fb9a99',
  '#e31a1c',
  '#fdbf6f',
  '#ff7f00',
  '#cab2d6',
  '#6a3d9a',
  '#ffff99',
  '#b15928',
];

const colorArray: string[] = [];
const colorSets = [
  {name: 'Classic (d3 rainbow)', colors: origColors},
  {name: 'Brewer 12', colors: brewerSet},
  {name: 'Brewer 12 paired', colors: brewerPairs},
  {name: 'Current live colors', colors: colorArray},
  // Note: must be last
  {name: 'Custom - text input', colors: []},
];

export function initializeColors() {
  setColors(origColors);
}

/**
 *
 * @param {string[]} newColorArray
 */
function setColors(newColorArray: string[]) {
  colorArray.length = 0;
  colorArray.concat(newColorArray);
  colorArray.forEach((_color, i) => injectColorCss(i));
}

/**
 *
 * @param {number} i (index)
 * @param {string} color (css color)
 */
export function setColor(i: number, color: string) {
  colorArray[i] = color;
  injectColorCss(i);
}

/**
 *
 * @param {HTMLOListElement} colorPickerList
 * @param {HTMLTextAreaElement} liveColors
 */
function resetColorInputs(
  colorPickerList: HTMLOListElement,
  liveColors: HTMLTextAreaElement,
) {
  colorPickerList.textContent = '';
  colorArray.forEach((color, i) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    li.appendChild(span);
    span.classList.add('color-picker-span');
    colorPickerList.appendChild(li);
    const input = document.createElement('input');
    span.appendChild(input);
    input.type = 'color';
    input.id = `color-picker-${i}`;
    input.name = `color-picker-${i}`;
    input.value = color;
    const label = document.createElement('label');
    label.htmlFor = `color-picker-${i}`;
    label.classList.add(`color-${i}`);
    label.innerHTML = `Color ${i} (<span class="mono-color">${color.toUpperCase()}</span>)`;
    span.appendChild(label);
    input.addEventListener('change', () => {
      setColor(i, input.value);
      label.textContent = `Color ${i} (${input.value})`;
      liveColors.value = colorArray.join(', ');
    });
  });
  liveColors.value = colorArray.join(', ');
}

export function createOrShowEditPane(colorBar: HTMLDivElement) {
  const editPane = document.querySelector('#edit-pane');
  if (editPane) {
    editPane.classList.remove('edit-pane-hidden');
    // Set focus to color set selector
    document.querySelector<HTMLSelectElement>('#color-set-selector')?.focus();
    return;
  }

  // These elements need to be updated by various callbacks, so let's specify them up here.
  const liveColors = document.createElement('textarea');
  liveColors.disabled = true;
  const colorPickerList = document.createElement('ol');

  const div = document.createElement('div');
  div.id = 'edit-pane';

  const closeButton = document.createElement('button');
  closeButton.innerHTML = '<span class="material-icons">close</span>';
  closeButton.id = 'close-edit-button';
  closeButton.classList.add('inverse');
  div.appendChild(closeButton);
  closeButton.addEventListener('click', () =>
    div.classList.add('edit-pane-hidden'),
  );

  const h1 = document.createElement('h1');
  h1.textContent = 'Edit Colors';
  div.appendChild(h1);

  div.appendChild(createSetForm(liveColors, colorPickerList));
  div.appendChild(document.createElement('hrule'));
  div.appendChild(createTweakForm(liveColors, colorPickerList));

  colorBar.appendChild(div);
  doRippleForClickablesIn(div);

  // Set focus to color set selector
  document.querySelector<HTMLSelectElement>('#color-set-selector')?.focus();
}

/**
 *
 * @param {HTMLTextAreaElement} liveColors
 * @param {HTMLOListElement} colorPickerList
 * @returns {HTMLFormElement}
 */
function createSetForm(
  liveColors: HTMLTextAreaElement,
  colorPickerList: HTMLOListElement,
): HTMLFormElement {
  const form = document.createElement('form');

  const p0 = document.createElement('p');
  p0.innerHTML = `<span class="material-icons">info</span> Picking <strong>"${
    colorSets[colorSets.length - 2]
  }"</strong> will update the text list of colors below to reflect the current state of the page, and keep it up-to-date. Picking <strong>"${
    colorSets[colorSets.length - 1]
  }"</strong> will make the text area editable if you want to input hex color codes directly and/or re-order colors.`;
  form.appendChild(p0);

  const p = document.createElement('p');
  const selectLabel = document.createElement('label');
  selectLabel.htmlFor = 'color-set-selector';
  selectLabel.textContent = 'Pick a new set of colors:';
  const colorSetSelector = document.createElement('select');
  colorSetSelector.id = 'color-set-selector';
  colorSetSelector.name = 'color-set-selector';
  colorSets.forEach((set, i) => {
    const option = document.createElement('option');
    option.value = `${i}`;
    option.textContent = set.name;
    colorSetSelector.appendChild(option);
  });
  colorSetSelector.selectedIndex = 0;
  const applyButton = document.createElement('button');
  applyButton.textContent = 'Apply selected set';
  applyButton.classList.add('inverse');
  p.appendChild(selectLabel);
  p.appendChild(colorSetSelector);
  p.appendChild(applyButton);
  form.appendChild(p);

  const p2 = document.createElement('p');
  const colorTextAreaLabel = document.createElement('label');
  colorTextAreaLabel.htmlFor = 'color-text-area';
  colorTextAreaLabel.textContent =
    'Colors associated with the current set (picking "Other" above will allow you to edit this field, but it won\'t save your value if you swap back to a different set!):';
  const colorTextArea = document.createElement('textarea');
  colorTextArea.disabled = true;
  colorTextArea.id = 'color-text-area';
  colorTextArea.title =
    'List of 6-digit hex color codes like #12345F separated by comma or semicolon';
  colorTextArea.addEventListener('input', () => {
    const textPattern = '(#[0-9a-fA-F]{6}[,;] *)*#[0-9a-fA-F]{6}([,;] *)?';
    const pattern = new RegExp(`^(?:${textPattern})$`);

    colorTextArea.setCustomValidity(
      pattern.test(colorTextArea.value)
        ? ''
        : 'Text area must contain a list of 6-digit hex color codes like #12345F separated by comma or semicolon',
    );
  });
  colorTextArea.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      applyButton.click();
      return;
    }
  });
  colorTextArea.value = colorArray.join(', ');
  p2.appendChild(colorTextAreaLabel);
  p2.appendChild(colorTextArea);
  form.appendChild(p2);

  form.addEventListener('submit', e => {
    e.preventDefault();

    const textPattern = '(#[0-9a-fA-F]{6}[,;] *)*#[0-9a-fA-F]{6}([,;] *)?';
    const pattern = new RegExp(`^(?:${textPattern})$`);

    colorTextArea.setCustomValidity(
      pattern.test(colorTextArea.value)
        ? ''
        : 'Text area must contain a list of 6-digit hex color codes like #12345F separated by comma or semicolon',
    );

    form.reportValidity();

    if (!form.checkValidity()) {
      return false;
    }

    if (colorSetSelector.selectedIndex === colorSets.length - 1) {
      const matcher = /#[0-9a-fA-F]{6}/g;
      colorSets[colorSetSelector.selectedIndex].colors =
        colorTextArea.value.match(matcher)?.slice() || [];
    }
    setColors(colorSets[colorSetSelector.selectedIndex].colors);
    resetColorInputs(colorPickerList, liveColors);

    return false;
  });

  colorSetSelector.addEventListener('change', () => {
    colorTextArea.disabled =
      colorSetSelector.selectedIndex !== colorSets.length - 1;
    if (!colorTextArea.disabled) {
      colorTextArea.select();
      colorTextArea.setSelectionRange(0, 99999); // For mobile devices
      colorTextArea.focus();
    }
    if (colorSetSelector.selectedIndex === colorSets.length - 1) {
      colorSets[colorSetSelector.selectedIndex].colors = colorArray.slice();
    }
    colorTextArea.value =
      colorSets[colorSetSelector.selectedIndex].colors.join(', ');
  });

  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.classList.add('inverse');
  copyButton.innerHTML =
    'Copy <span class="material-icons copy">content_copy</span>';
  copyButton.addEventListener('click', () => {
    colorTextArea.select();
    colorTextArea.setSelectionRange(0, 99999); // For mobile devices
    navigator.clipboard.writeText(colorTextArea.value);
  });
  p.appendChild(copyButton);

  return form;
}

/**
 *
 * @param {HTMLTextAreaElement} liveColors
 * @param {HTMLOListElement} colorPickerList
 * @returns {HTMLFormElement}
 */
function createTweakForm(
  liveColors: HTMLTextAreaElement,
  colorPickerList: HTMLOListElement,
): HTMLFormElement {
  const form = document.createElement('form');

  const h2 = document.createElement('h2');
  h2.textContent = 'Tweak Colors';
  const p = document.createElement('p');
  p.textContent = 'Changes here apply immediately. Current live colors: ';
  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.classList.add('inverse');
  copyButton.innerHTML =
    'Copy <span class="material-icons copy">content_copy</span>';
  copyButton.addEventListener('click', () => {
    liveColors.select();
    liveColors.setSelectionRange(0, 99999); // For mobile devices
    navigator.clipboard.writeText(liveColors.value);
  });
  p.appendChild(copyButton);
  p.appendChild(liveColors);
  colorPickerList.start = 0;
  resetColorInputs(colorPickerList, liveColors);
  form.appendChild(h2);
  form.appendChild(p);
  form.appendChild(colorPickerList);
  return form;
}

/**
 * Add css for the specified color.
 *
 * If a style rule for color i already exists, replaces it.
 *
 * @param {number} i
 */
function injectColorCss(i: number): void {
  const style =
    document.querySelector(`#color-${i}`) || document.createElement('style');
  if (style.id !== `color-${i}`) {
    style.id = `color-${i}`;
    document.head.appendChild(style);
  }
  style.innerHTML = `.color-${i},
      button.color-${i},
      button.color-${i}:focus,
      button.color-${i}:hover {
      background-color: ${getColor(i)};
      color: ${getTextColor(i)}
      }`;
}

/**
 * Pick the i-th background color
 *
 * @param {number} i
 * @returns {string} CSS color
 */
function getColor(i: number): string {
  if (i >= colorArray.length) {
    // we are out of colors; return final color
    return colorArray[colorArray.length - 1];
  }
  return colorArray[i];
}

/**
 * The number of distinct colors in the current color set
 * @returns {number}
 */
export function numDistinctColors(): number {
  return colorArray.length;
}

/**
 * Pick a contrasting text color for that background color.
 *
 * @param {number} i
 * @returns {string} CSS color
 */
function getTextColor(i: number): string {
  if (isLight(getColor(i))) {
    return 'black';
  }
  return 'white';
}

// See https://colorjs.io for more complete documentation
declare class Color {
  constructor(value: string);
  contrast(color: Color, type: string): number;
}

/**
 * Checks whether a color.js color is light
 *
 * @param {string} color A Css color string
 * @returns {boolean}
 */
export function isLight(color: string): boolean {
  const background = new Color(color);
  // https://colorjs.io/docs/contrast.html#accessible-perceptual-contrast-algorithm-apca
  const contrastWhite = Math.abs(
    background.contrast(new Color('white'), 'APCA'),
  );
  const contrastBlack = Math.abs(
    background.contrast(new Color('black'), 'APCA'),
  );

  // the farther from zero, the better the contrast
  return contrastBlack > contrastWhite;
}
