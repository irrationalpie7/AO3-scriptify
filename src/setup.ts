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
  const beforeUnloadListener = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    // Included for legacy support
    event.returnValue = true;
  };
  highlightForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(highlightForm);
    const mode = data.get('mode') as 'quote' | 'paragraph';
    startButton.disabled = true;
    const work = document.querySelector('#workskin');
    if (work) {
      // TODO: add toggle ability
      recursivelyHighlight(work as HTMLElement, mode);
      addEventListener('beforeunload', beforeUnloadListener, {capture: true});
    }

    Array.from(document.querySelectorAll<HTMLElement>('.script-quote')).forEach(
      quote => enableQuoteClicking(quote),
    );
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
