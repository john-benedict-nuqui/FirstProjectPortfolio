const plainText = document.querySelector(".typing-plain");
const accentText = document.querySelector(".typing-line .ben");

if (
  plainText instanceof HTMLElement &&
  accentText instanceof HTMLElement &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const segments = [
    { element: plainText, text: "It's " },
    { element: accentText, text: "Ben" },
  ];

  plainText.textContent = "";
  accentText.textContent = "";

  let segmentIndex = 0;
  let characterIndex = 0;

  const typeNextCharacter = () => {
    const segment = segments[segmentIndex];
    if (!segment) {
      return;
    }

    segment.element.append(segment.text[characterIndex]);
    characterIndex += 1;

    if (characterIndex === segment.text.length) {
      segmentIndex += 1;
      characterIndex = 0;
    }

    if (segmentIndex < segments.length) {
      window.setTimeout(typeNextCharacter, 115);
    }
  };

  window.setTimeout(typeNextCharacter, 250);
}
