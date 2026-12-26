// ==UserScript==
// @name AO3 Scriptify
// @description Color-code dialogue
// @version 5.0.1
// @author irrationalpie7
// @match https://archiveofourown.org/*
// @downloadURL https://github.com/irrationalpie7/AO3-scriptify/raw/main/scriptify.pub.user.js
// @grant GM.getResourceUrl
// @grant GM_getResourceText
// @namespace irrationalpie7
// @require https://colorjs.io/dist/color.global.min.js
// @resource scriptify_css scriptify.css
// @resource icon_css https://fonts.googleapis.com/icon?family=Material+Icons
// @updateURL https://github.com/irrationalpie7/AO3-scriptify/raw/main/scriptify.pub.user.js
// ==/UserScript==

/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
var __webpack_exports__ = {};

;// CONCATENATED MODULE: ./src/form-tweaks.ts
function createRipple(event) {
    const button = event.currentTarget;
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
function doRippleForClickable(element) {
    element.addEventListener('click', createRipple);
}
function doRippleForClickablesIn(element) {
    const clickables = element.querySelectorAll('button');
    for (const clickable of clickables) {
        clickable.addEventListener('click', createRipple);
    }
}

;// CONCATENATED MODULE: ./src/pick-colors.ts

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
const colorArray = [];
const colorSets = [
    {
        name: 'Classic (d3 rainbow)',
        colors: origColors,
        origColors: [...origColors],
    },
    { name: 'Brewer 12', colors: brewerSet, origColors: [...brewerSet] },
    { name: 'Brewer 12 paired', colors: brewerPairs, origColors: [...brewerPairs] },
    // The last two options are hideously confusing :/
    {
        name: 'Current live colors',
        colors: colorArray,
        origColors: [...colorArray],
    },
    // Note: must be last
    { name: 'Custom - text input', colors: [], origColors: [] },
];
function initializeColors() {
    setColors(colorSets[0].origColors);
}
/**
 *
 * @param {string[]} newColorArray
 */
function setColors(newColorArray) {
    colorArray.length = 0;
    colorArray.push(...newColorArray);
    colorArray.forEach((_color, i) => injectColorCss(i));
}
/**
 *
 * @param {number} i (index)
 * @param {string} color (css color)
 */
function setColor(i, color) {
    colorArray[i] = color;
    injectColorCss(i);
}
/**
 *
 * @param {HTMLOListElement} colorPickerList
 * @param {HTMLTextAreaElement} liveColors
 */
function resetColorInputs(colorPickerList, liveColors) {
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
function createOrShowEditPane(colorBar) {
    const editPane = document.querySelector('#edit-pane');
    if (editPane) {
        editPane.classList.remove('edit-pane-hidden');
        // Set focus to color set selector
        document.querySelector('#color-set-selector')?.focus();
        return;
    }
    // These elements need to be updated by various callbacks, so let's specify them up here.
    const liveColors = document.createElement('textarea');
    liveColors.disabled = true;
    const colorPickerList = document.createElement('ol');
    colorPickerList.id = 'edit-colors-list';
    const div = document.createElement('div');
    div.id = 'edit-pane';
    const closeButton = document.createElement('button');
    closeButton.innerHTML = '<span class="material-icons">close</span>';
    closeButton.id = 'close-edit-button';
    closeButton.classList.add('inverse');
    div.appendChild(closeButton);
    closeButton.addEventListener('click', () => div.classList.add('edit-pane-hidden'));
    const h1 = document.createElement('h2');
    h1.textContent = 'Edit Colors';
    div.appendChild(h1);
    div.appendChild(createSetForm(liveColors, colorPickerList));
    div.appendChild(document.createElement('hrule'));
    div.appendChild(createTweakForm(liveColors, colorPickerList));
    colorBar.appendChild(div);
    doRippleForClickablesIn(div);
    // Set focus to color set selector
    document.querySelector('#color-set-selector')?.focus();
}
/**
 *
 * @param {HTMLTextAreaElement} liveColors
 * @param {HTMLOListElement} colorPickerList
 * @returns {HTMLFormElement}
 */
function createSetForm(liveColors, colorPickerList) {
    const form = document.createElement('form');
    const selectLabel = document.createElement('label');
    selectLabel.htmlFor = 'color-set-selector';
    selectLabel.textContent =
        'Pick a new set of colors (resets all color tweaks):';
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
    form.appendChild(selectLabel);
    form.appendChild(colorSetSelector);
    form.appendChild(colorPickerList);
    form.appendChild(applyButton);
    const copyButton = document.createElement('button');
    form.appendChild(copyButton);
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
        colorTextArea.setCustomValidity(pattern.test(colorTextArea.value)
            ? ''
            : 'Text area must contain a list of 6-digit hex color codes like #12345F separated by comma or semicolon');
    });
    colorTextArea.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            applyButton.click();
            return;
        }
    });
    colorTextArea.value = colorArray.join(', ');
    form.appendChild(colorTextAreaLabel);
    form.appendChild(colorTextArea);
    form.addEventListener('submit', e => {
        e.preventDefault();
        const textPattern = '(#[0-9a-fA-F]{6}[,;] *)*#[0-9a-fA-F]{6}([,;] *)?';
        const pattern = new RegExp(`^(?:${textPattern})$`);
        colorTextArea.setCustomValidity(pattern.test(colorTextArea.value)
            ? ''
            : 'Text area must contain a list of 6-digit hex color codes like #12345F separated by comma or semicolon');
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
        form.requestSubmit();
    });
    copyButton.type = 'button';
    copyButton.classList.add('inverse');
    copyButton.innerHTML =
        'Copy <span class="material-icons copy">content_copy</span>';
    copyButton.addEventListener('click', () => {
        colorTextArea.select();
        colorTextArea.setSelectionRange(0, 99999); // For mobile devices
        navigator.clipboard.writeText(colorTextArea.value);
    });
    return form;
}
/**
 *
 * @param {HTMLTextAreaElement} liveColors
 * @param {HTMLOListElement} colorPickerList
 * @returns {HTMLFormElement}
 */
function createTweakForm(liveColors, colorPickerList) {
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
    return form;
}
/**
 * Add css for the specified color.
 *
 * If a style rule for color i already exists, replaces it.
 *
 * @param {number} i
 */
function injectColorCss(i) {
    const style = document.querySelector(`#color-${i}`) ||
        document.createElement('style');
    if (style.id !== `color-${i}`) {
        style.id = `color-${i}`;
        document.head.appendChild(style);
    }
    style.innerHTML = `#workskin#workskin#workskin .color-${i},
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
function getColor(i) {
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
function numDistinctColors() {
    return colorArray.length;
}
/**
 * Pick a contrasting text color for that background color.
 *
 * @param {number} i
 * @returns {string} CSS color
 */
function getTextColor(i) {
    if (isLight(getColor(i))) {
        return 'black';
    }
    return 'white';
}
/**
 * Checks whether a color.js color is light
 *
 * @param {string} color A Css color string
 * @returns {boolean}
 */
function isLight(color) {
    const background = new Color(color);
    // https://colorjs.io/docs/contrast.html#accessible-perceptual-contrast-algorithm-apca
    const contrastWhite = Math.abs(background.contrast(new Color('white'), 'APCA'));
    const contrastBlack = Math.abs(background.contrast(new Color('black'), 'APCA'));
    // the farther from zero, the better the contrast
    return contrastBlack > contrastWhite;
}

;// CONCATENATED MODULE: ./src/color-bar.ts


const colorState = { num: -1, increase: false, locked: false, lockIndex: 0 };
/**
 * @param {boolean} permanently
 */
function addColor(permanently) {
    if (permanently) {
        colorState.increase = false;
    }
    else {
        colorState.increase = true;
    }
    if (colorState.num >= numDistinctColors() - 1) {
        colorState.num = numDistinctColors() - 1;
        return;
    }
    colorState.num++;
    addColorToColorBar(colorState.num);
    if (allColorsExist()) {
        const plusButton = document.querySelector('#scriptify-button-plus');
        plusButton.disabled = true;
    }
}
function getButton(colorId) {
    const buttonList = document.querySelector('#scriptify-button-list');
    return (buttonList?.querySelector(`#scriptify-button-${colorId}`) ?? null);
}
function getActiveButton() {
    const buttonList = document.querySelector('#scriptify-button-list');
    return buttonList?.querySelector('.active-button') ?? null;
}
/**
 * @param {number} colorId
 * @returns {boolean}
 */
function lockColor(colorId) {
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
function unlockColors() {
    const prevActive = getActiveButton();
    if (prevActive) {
        prevActive.disabled = false;
        prevActive.classList.remove('active-button');
    }
    const button = document.querySelector('#scriptify-button-rotate');
    button.disabled = true;
    button.classList.add('active-button');
    colorState.locked = false;
}
/**
 * Whether all valid colors are present in the color bar
 *
 * @returns {boolean}
 */
function allColorsExist() {
    return colorState.num === numDistinctColors() - 1;
}
/**
 * Add + button to color bar
 */
function addPlusToColorBar() {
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
function addColorToColorBar(i) {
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
function click(quote) {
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
    if ((colorState.increase && newColor !== 0) ||
        (colorState.locked && colorState.lockIndex === colorState.num)) {
        addColor(false);
    }
    if (newColor === colorState.num) {
        colorState.increase = true;
    }
    else {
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
function enableQuoteClicking(quote) {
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
function toggleColorOff(quote) {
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
    }
    else {
        quote.classList.add(colorClass);
    }
}
/**
 * Inject color bar
 *
 * @returns {HTMLDivElement}
 */
function injectColorBar() {
    console.log('initializing colors');
    initializeColors();
    console.log(document.getElementById('color-0'));
    console.log('colors initialized?');
    const colorBar = document.createElement('div');
    colorBar.id = 'color-bar';
    colorBar.classList.add('hidden');
    const work = document.querySelector('#workskin');
    work?.parentNode?.insertBefore(colorBar, work);
    colorBar.parentElement.style.overflow = 'unset';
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
    }
    else {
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
        }
        else {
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
        }
        else {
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

;// CONCATENATED MODULE: ./src/export.ts
function exportHtmlFile() {
    const exportDoc = document.implementation.createHTMLDocument(document.title);
    const work = document.querySelector('#main');
    if (!work) {
        console.log('Found no work to export.');
        return;
    }
    const new_work = exportDoc.importNode(work, true);
    exportDoc.body.appendChild(new_work);
    new_work.querySelector('#color-bar')?.remove();
    new_work.querySelector('#highlight-title')?.remove();
    new_work.querySelector('#highlight-form')?.remove();
    let i = 0;
    const styles = [];
    let style = document.querySelector(`#color-${i}`);
    while (style) {
        styles.push(style.textContent
            // @ts-ignore
            ?.replaceAll('\n', ' ')
            .replace(/.*{/, '')
            .replace(/}.*/, '')
            .replace(/ +/g, ' ')
            .trim());
        i++;
        style = document.querySelector(`#color-${i}`);
    }
    new_work.querySelectorAll('.script-quote').forEach(quote => {
        quote.removeAttribute('role');
        quote.removeAttribute('tabindex');
        quote.setAttribute('style', styles[Number(quote.dataset.color)]);
    });
    // clean up work, removing interactive elements and icons
    const extras = Array.from(new_work.querySelectorAll('span.material-icons, progress'));
    extras.forEach(extra => extra.remove());
    new_work.querySelectorAll('button').forEach(button => {
        const span = exportDoc.createElement('span');
        span.textContent = button.textContent?.trim() || '';
        button.parentNode?.replaceChild(span, button);
    });
    // Do the actual export
    // Create element with <a> tag
    const link = document.createElement('a');
    // Create a blob object with the file content which you want to add to the file
    const file = new Blob([new XMLSerializer().serializeToString(exportDoc)], {
        type: 'text/plain',
    });
    // Add file content in the object URL
    link.href = URL.createObjectURL(file);
    // Add file name
    link.download = 'export.html';
    // Add click event to <a> tag to save file.
    link.click();
    URL.revokeObjectURL(link.href);
}

;// CONCATENATED MODULE: ./src/highlight.ts
const quoteRegexString = `"|“|”|&quot;|&ldquo;|&rdquo;`;
function deactivateLinks(element) {
    if (element.nodeName === 'A') {
        const a = element;
        a.title = a.href || a.title;
        a.removeAttribute('href');
    }
    const anchors = Array.from(element.querySelectorAll('a'));
    anchors.forEach(a => deactivateLinks(a));
}
/** Add correct classes, and deactive contained links */
function quotify(element) {
    if (element.nodeType === Node.TEXT_NODE) {
        wrapElements([element]);
        return;
    }
    element.classList.add('script-quote');
    element.classList.add('color-0');
    element.dataset.color = '0';
    deactivateLinks(element);
}
/**
 * Insert an intermediate parent between children and their original parent.
 *
 * Does nothing if `children` is empty, or if first child has no parent.
 * No guarantee that the resulting html is valid (e.g. for lists or tables).
 *
 * @param newParent The new intermediate parent
 * @param children Consecutive children of the same parent
 */
function insertAsParent(newParent, children) {
    if (children.length === 0) {
        console.log(`tried to insert parent for no children`);
        return;
    }
    const firstChild = children[0];
    const origParent = firstChild.parentNode;
    if (!origParent) {
        console.log(`tried to insert parent for orphan`);
        return;
    }
    origParent.replaceChild(newParent, firstChild);
    newParent.appendChild(firstChild);
    for (let i = 1; i < children.length; i++) {
        origParent?.removeChild(children[i]);
        newParent.appendChild(children[i]);
    }
}
/**
 * Wrap this set of elements in a colored span.
 *
 * @param {ChildNode[]} quoteGroup
 * @returns
 */
function wrapElements(quoteGroup) {
    if (quoteGroup.length === 0) {
        return;
    }
    const parent = quoteGroup[0].parentElement;
    // Shouldn't be possible anymore, but good to check
    const badIndex = quoteGroup.findIndex(q => q.parentElement !== parent);
    if (badIndex !== -1) {
        console.log(`error in ${quoteGroup.map(q => q.textContent)}`);
        quoteGroup = quoteGroup.slice(0, badIndex);
    }
    const quoteSpan = document.createElement('span');
    insertAsParent(quoteSpan, quoteGroup);
    quotify(quoteSpan);
}
function isRecursiveCase(children) {
    // If there's any child that's (a) a text node and (b) has non-space text
    // then we need to stop recursing so we don't omit this node
    // FIXME: the one scenario I can think of where this might not be a good fit is for lists with sub-lists, where we might want to split the header of the sub-list from the sub-list items
    return !children.some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
}
const textless = new Set([
    'AUDIO',
    'VIDEO',
    'IMG',
    'INPUT',
    'BR',
    'HR',
    'SCRIPT',
    'STYLE',
]);
function hasNoText(element) {
    if (!element.textContent?.trim()) {
        // element has no text content, or the text is all whitespace
        return true;
    }
    return textless.has(element.nodeName);
}
/**
 *
 * @param children A node's children
 * @param quotes Each sublist is a list of children to be considered a quote
 * @param inQuote Whether the first child begins already inside a quote
 * @returns
 */
function splitTextAtQuotes(children, quotes, inQuote) {
    // base case: split text at quotes
    const addToQuote = (child, finalize) => {
        if (quotes.length === 0) {
            quotes.push([]);
        }
        // quotes now has length at least 1
        const lastGroup = quotes[quotes.length - 1];
        lastGroup.push(child);
        if (finalize) {
            // freeze the previous quote by starting a new quote
            quotes.push([]);
        }
    };
    children.forEach(child => {
        const textContent = child.textContent ?? '';
        if (!textContent.match(new RegExp(quoteRegexString, 'i'))) {
            if (inQuote) {
                // NOTE: okay I found an edge case where things get weird:
                // - I'm a list and I start a " quote for some dumbass reason
                // - New item 1
                // - New item 2
                // - New item " quote end
                // In this case, New items 1 & 2 end up in the same group, so we
                // try to put them as the children of a span. Idk what happens,
                // but hopefully no one does this???
                // And then there's also three separate span-buttons to accomodate
                // this stupid-ass scenario. Oh well
                addToQuote(child, false);
            }
            return;
        }
        if (child.nodeType !== Node.TEXT_NODE) {
            // I think this creates unlinked split buttons at boundaries if needed?
            // which, good enough, honestly
            quotes.push([]);
            inQuote = splitTextAtQuotes(Array.from(child.childNodes), quotes, inQuote);
            return;
        }
        // There's always at least one match, because we checked the zero-matches
        // case earlier
        const matches = [
            ...textContent.matchAll(new RegExp(quoteRegexString, 'gi')),
        ];
        let prevIndex = 0;
        let remainder = child;
        matches.forEach(({ index, length }) => {
            const offset = index - prevIndex;
            const splitIndex = inQuote ? offset + length : offset;
            prevIndex += splitIndex;
            // Right now, inQuote represents whether the section *before*
            // splitIndex is in a quote. And that's exactly what
            // addToQuote(remainder) adds
            if (inQuote) {
                // End previous quote
                addToQuote(remainder, /* finalize = */ true);
            }
            inQuote = !inQuote;
            if (splitIndex >= 0 && splitIndex <= remainder.textContent.length) {
                // If splitIndex is out of bands, splitText() panics
                remainder = remainder.splitText(splitIndex);
            }
            else {
                // Shouldn't be possible? But if it happens, print it.
                console.log(`weird case: splitIndex is ${splitIndex}, textContent has length ${remainder.textContent.length} and is '${remainder.textContent}'`, remainder);
            }
        });
        if (inQuote) {
            addToQuote(remainder, false);
        }
    });
    quotes.push([]);
    return inQuote;
}
/**
 * Recursively searches for a paragraph, or element which contains no paragraphs.
 *
 * In the base case, this also moves children of <span> elements with no attributes
 * directly into their parents, since we only consider quote marks in text node
 * children when choosing where to start/end highlights.
 */
function recursivelyHighlight(element, mode) {
    // // debug
    // const w = document.querySelector('#workskin');
    // const p = document.createElement('p');
    // p.innerHTML = `”But it’s not just memory loss - it’s <em>all</em> his memories. He doesn’t remember anything!” He could tell that David was getting upset. If he was upset about Shane’s condition or of the lack of answers, Shane wasn’t sure.`;
    // w?.insertBefore(p, w.firstChild);
    // element = p;
    // Skip elements with no text content
    if (hasNoText(element)) {
        return;
    }
    const children = Array.from(element.childNodes);
    // recursive case
    if (isRecursiveCase(children)) {
        children.forEach(child => recursivelyHighlight(child, mode));
        return;
    }
    if (mode === 'paragraph') {
        quotify(element);
        return;
    }
    // mode === 'quote', so if we've somehow ended up with an anchor
    // element here, deactivate it, or any quote inside it won't pick up right
    if (element.nodeName === 'A') {
        deactivateLinks(element);
    }
    // base case: split text at quotes
    const quotes = [];
    splitTextAtQuotes(children, quotes, false);
    for (const quote of quotes) {
        wrapElements(quote);
    }
}

;// CONCATENATED MODULE: ./src/setup.ts



/**
 * Generate the dom elements for color-coding dialogue on a work page.
 *
 * This function is a no-op if the elements already exist, or this is not a work
 * page. The elements start off hidden.
 */
function setupHighlighting() {
    // Document positioning. Note: this selector only works on a work page.
    const metaDescriptionList = document.querySelector('dl.work.meta.group');
    if (metaDescriptionList === null) {
        console.log('Unable to determine where to insert highlighting buttons--aborting');
        return false;
    }
    if (document.getElementById('highlight-title') !== null) {
        // No need to set up: it's already been done
        return false;
    }
    const highlightTitle = document.createElement('dt');
    highlightTitle.textContent = 'Scriptify:';
    highlightTitle.id = 'highlight-title';
    const highlightFormWrapper = document.createElement('dd');
    highlightFormWrapper.id = 'highlight-form';
    metaDescriptionList.appendChild(highlightTitle);
    metaDescriptionList.appendChild(highlightFormWrapper);
    const highlightForm = document.createElement('form');
    highlightFormWrapper.appendChild(highlightForm);
    // Pick mode
    const modeRadio = document.createElement('fieldset');
    modeRadio.innerHTML = `<legend>Select a mode:</legend>
    <div>
      <input type="radio" id="quote-mode" name="mode" value="quote" checked aria-describedby="quote-description" />
      <label for="quote-mode">Dialogue</label>
      <p id="quote-description">Detect spoken dialogue using quotation marks</p>
    </div>

    <div>
      <input type="radio" id="para-mode" name="mode" value="paragraph" aria-describedby="para-description" />
      <label for="para-mode">Paragraphs</label>
      <p id="para-description">Highlight each paragraph as a chunk. This may be more successful for social media-style works.</p>
    </div>`;
    highlightForm.appendChild(modeRadio);
    const startButton = document.createElement('button');
    startButton.textContent = 'Start color-coding dialogue';
    highlightForm.appendChild(startButton);
    const colorBar = injectColorBar();
    // Prevent closing tab while highlighting isn't finished
    const beforeUnloadListener = (event) => {
        event.preventDefault();
        // Included for legacy support
        event.returnValue = true;
    };
    highlightForm.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(highlightForm);
        const mode = data.get('mode');
        startButton.disabled = true;
        const work = document.querySelector('#workskin');
        if (work) {
            // TODO: add toggle ability
            recursivelyHighlight(work, mode);
            addEventListener('beforeunload', beforeUnloadListener, { capture: true });
        }
        Array.from(document.querySelectorAll('.script-quote')).forEach(quote => enableQuoteClicking(quote));
        colorBar.classList.remove('hidden');
        highlightForm.remove();
        const exportButton = document.createElement('button');
        exportButton.textContent = 'Export';
        exportButton.addEventListener('click', () => exportHtmlFile());
        highlightFormWrapper.appendChild(exportButton);
        const warning = document.createElement('p');
        warning.innerHTML =
            "<strong>Warning:</strong> once you start color-coding dialogue, refreshing the page <em>will</em> ruin all your hard work! If copy/paste doesn't work or is too messy, use the export button. You can look at the resulting file in any browser, or upload it to google drive and then open it as a doc.";
        highlightFormWrapper.appendChild(warning);
        const tips = document.createElement('p');
        tips.innerHTML =
            'Some <a href="https://github.com/irrationalpie7/AO3-scriptify?tab=readme-ov-file#keyboard-tips-and-tricks" target="_blank">keyboard tips and tricks</a>.';
        highlightFormWrapper.appendChild(tips);
    });
    return true;
}

;// CONCATENATED MODULE: ./src/scriptify-main.ts

(async function () {
    ('use strict');
    const success = setupHighlighting();
    if (success) {
        injectCssResource('scriptify_css');
        injectCssResource('icon_css');
    }
    /**
     * Fetch the text of a (script)monkey resource.
     * @param resourceName
     * @returns {Promise<string|null>}
     */
    async function getResourceText(resourceName) {
        try {
            // @ts-ignore
            return GM_getResourceText(resourceName);
        }
        catch (e) {
            if (e instanceof ReferenceError) {
                // @ts-ignore
                return GM.getResourceUrl(resourceName)
                    .then((url) => fetch(url))
                    .then((resp) => resp.text())
                    .catch(function (error) {
                    console.log('Request failed', error);
                    return null;
                });
            }
        }
        return null;
    }
    /**
     * Inject this css resource into the current page.
     * @param {string} cssResourceName
     */
    async function injectCssResource(cssResourceName) {
        const cssText = await getResourceText(cssResourceName);
        if (cssText) {
            var style = document.createElement('style');
            style.innerHTML = cssText;
            document.head.appendChild(style);
        }
    }
})();

/******/ })()
;
//# sourceMappingURL=scriptify.pub.user.js.map