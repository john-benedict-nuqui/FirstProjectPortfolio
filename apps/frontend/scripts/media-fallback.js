const unavailableImageSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#edf6f5"/>
        <stop offset="1" stop-color="#d8e9e6"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" rx="24" fill="url(#background)"/>
    <g fill="none" stroke="#527773" stroke-linecap="round" stroke-linejoin="round" stroke-width="10">
      <rect x="250" y="95" width="140" height="112" rx="14"/>
      <circle cx="294" cy="135" r="13"/>
      <path d="m265 188 42-43 27 27 20-20 21 21"/>
    </g>
    <text x="320" y="264" fill="#234340" font-family="Arial, sans-serif" font-size="26" text-anchor="middle">
      Image currently unavailable
    </text>
    <text x="320" y="302" fill="#527773" font-family="Arial, sans-serif" font-size="18" text-anchor="middle">
      Please check back later
    </text>
  </svg>
`;
const unavailableImageSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(unavailableImageSvg)}`;

document.addEventListener(
  "error",
  (event) => {
    const media = event.target;
    if (media instanceof HTMLImageElement && !media.dataset.fallbackApplied) {
      media.dataset.fallbackApplied = "true";
      media.src = unavailableImageSrc;
      media.alt = media.alt
        ? `${media.alt} (image currently unavailable)`
        : "Image currently unavailable";
      media.classList.add("media-unavailable");
      return;
    }

    if (media instanceof HTMLVideoElement) {
      const notice = document.createElement("div");
      notice.className = "video-unavailable";
      notice.setAttribute("role", "status");
      notice.textContent = "Video currently unavailable. Please check back later.";
      media.replaceWith(notice);
    }
  },
  true,
);
