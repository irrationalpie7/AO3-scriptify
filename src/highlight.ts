const quoteRegexString = `"|“|”|&quot;|&ldquo;|&rdquo;`;

function deactivateLinks(element: HTMLElement) {
  if (element.nodeName === 'A') {
    const a = element as HTMLAnchorElement;
    a.title = a.href || a.title;
    a.removeAttribute('href');
  }
  const anchors = Array.from(element.querySelectorAll('a'));
  anchors.forEach(a => deactivateLinks(a));
}

/** Add correct classes, and deactive contained links */
function quotify(element: HTMLElement) {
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
function insertAsParent(newParent: HTMLElement, children: ChildNode[]) {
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
function wrapElements(quoteGroup: ChildNode[]) {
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

function isRecursiveCase(children: ChildNode[]): boolean {
  // If there's any child that's (a) a text node and (b) has non-space text
  // then we need to stop recursing so we don't omit this node
  // FIXME: the one scenario I can think of where this might not be a good fit is for lists with sub-lists, where we might want to split the header of the sub-list from the sub-list items
  return !children.some(
    child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim(),
  );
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
function hasNoText(element: Element): boolean {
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
function splitTextAtQuotes(
  children: Node[],
  quotes: Node[][],
  inQuote: boolean,
): boolean {
  // base case: split text at quotes
  const addToQuote = (child: Node, finalize: boolean) => {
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
      inQuote = splitTextAtQuotes(
        Array.from(child.childNodes),
        quotes,
        inQuote,
      );
      return;
    }

    // There's always at least one match, because we checked the zero-matches
    // case earlier
    const matches = [
      ...textContent.matchAll(new RegExp(quoteRegexString, 'gi')),
    ];
    let prevIndex = 0;
    let remainder = child as Text;
    matches.forEach(({index, length}) => {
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
      } else {
        // Shouldn't be possible? But if it happens, print it.
        console.log(
          `weird case: splitIndex is ${splitIndex}, textContent has length ${remainder.textContent.length} and is '${remainder.textContent}'`,
          remainder,
        );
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
export function recursivelyHighlight(
  element: HTMLElement,
  mode: 'quote' | 'paragraph',
) {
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
    children.forEach(child => recursivelyHighlight(child as HTMLElement, mode));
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
  const quotes: ChildNode[][] = [];
  splitTextAtQuotes(children, quotes, false);
  for (const quote of quotes) {
    wrapElements(quote);
  }
}
