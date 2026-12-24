import {enableQuoteClicking, injectColorBar} from './color-bar';
import {exportHtmlFile} from './export';
import {recursivelyHighlight} from './highlight';

/**
 * Generate the dom elements for color-coding dialogue on a work page.
 *
 * This function is a no-op if the elements already exist, or this is not a work
 * page. The elements start off hidden.
 */
export function setupHighlighting(): boolean {
  // Document positioning. Note: this selector only works on a work page.
  const metaDescriptionList = document.querySelector('dl.work.meta.group');
  if (metaDescriptionList === null) {
    console.log(
      'Unable to determine where to insert highlighting buttons--aborting',
    );
    return false;
  }

  if (document.getElementById('highlight-title') !== null) {
    // No need to set up: it's already been done
    return false;
  }

  const highlightTitle = document.createElement('dt');
  highlightTitle.textContent = 'Scriptify:';
  highlightTitle.id = 'highlight-title';

  const highlightForm = document.createElement('dd');
  highlightForm.id = 'highlight-form';

  metaDescriptionList.appendChild(highlightTitle);
  metaDescriptionList.appendChild(highlightForm);

  const startButton = document.createElement('button');
  startButton.textContent = 'Start color-coding dialogue';
  highlightForm.appendChild(startButton);

  const colorBar = injectColorBar();

  // Prevent closing tab while highlighting isn't finished
  const beforeUnloadListener = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    // Included for legacy support
    event.returnValue = true;
  };
  startButton.addEventListener('click', () => {
    startButton.disabled = true;
    const work = document.querySelector('#workskin');
    if (work) {
      // TODO: add toggle ability
      recursivelyHighlight(work as HTMLElement, 'quote');
      addEventListener('beforeunload', beforeUnloadListener, {capture: true});
    }

    Array.from(document.querySelectorAll<HTMLElement>('.script-quote')).forEach(
      quote => enableQuoteClicking(quote),
    );
    colorBar.classList.remove('hidden');

    startButton.remove();
    const exportButton = document.createElement('button');
    exportButton.textContent = 'Export';
    exportButton.addEventListener('click', () => exportHtmlFile());
    highlightForm.appendChild(exportButton);

    const warning = document.createElement('p');
    warning.innerHTML =
      "<strong>Warning:</strong> once you start color-coding dialogue, refreshing the page <em>will</em> ruin all your hard work! If copy/paste doesn't work or is too messy, use the export button. You can look at the resulting file in any browser, or upload it to google drive and then open it as a doc.";
    highlightForm.appendChild(warning);

    const tips = document.createElement('p');
    tips.innerHTML =
      'Some <a href="https://github.com/irrationalpie7/AO3-scriptify?tab=readme-ov-file#keyboard-tips-and-tricks" target="_blank">keyboard tips and tricks</a>.';
    highlightForm.appendChild(tips);
  });

  return true;
}
