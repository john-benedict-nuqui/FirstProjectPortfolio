const workSection = document.querySelector("#work");
const workStage = workSection?.querySelector(".work_img1");
const workImageTrack = workSection?.querySelector(".work-image-track");
const workImageViewport = workSection?.querySelector(".work-image-viewport");
const workImagePagination = workSection?.querySelector(".work-image-pagination");
const workCategory = workSection?.querySelector(".work-category");
const workTitle = workSection?.querySelector(".work-title");
const workDescription = workSection?.querySelector(".work-description");
const previousButton = workSection?.querySelector(".work-slide-previous");
const nextButton = workSection?.querySelector(".work-slide-next");
const workSliderControls = workSection?.querySelector(".work-slider-controls");
const workBackgroundLayers = workSection?.querySelectorAll(
  ".work-background-layer",
);

const workFolders = [
  {
    name: "Work 1",
    containImageNumbers: [2],
    images: [
      "/media/images/works/work1/w1-img1.webp",
      "/media/images/works/work1/w1-img2.webp",
      "/media/images/works/work1/w1-img3.webp",
      "/media/images/works/work1/w1-img4.webp",
    ],
  },
  {
    name: "Work 2",
    images: [
      "/media/images/works/work2/w2-img1.webp",
      "/media/images/works/work2/w2-img2.webp",
      "/media/images/works/work2/w2-img3.webp",
    ],
  },
  {
    name: "Work 3",
    containImageNumbers: [4],
    images: [
      "/media/images/works/work3/w3-img1.webp",
      "/media/images/works/work3/w3-img2.webp",
      "/media/images/works/work3/w3-img3.webp",
      "/media/images/works/work3/w3-img4.webp",
    ],
  },
];

if (
  workSection instanceof HTMLElement &&
  workStage instanceof HTMLElement &&
  workImageTrack instanceof HTMLElement &&
  workImageViewport instanceof HTMLElement &&
  workImagePagination instanceof HTMLElement &&
  workCategory instanceof HTMLElement &&
  workTitle instanceof HTMLElement &&
  workDescription instanceof HTMLElement &&
  previousButton instanceof HTMLButtonElement &&
  nextButton instanceof HTMLButtonElement &&
  workSliderControls instanceof HTMLElement &&
  workBackgroundLayers instanceof NodeList &&
  workBackgroundLayers.length === 2 &&
  [...workBackgroundLayers].every((layer) => layer instanceof HTMLImageElement)
) {
  let activeFolderIndex = 0;
  let activeImageIndex = 0;
  let activeBackgroundLayer = 0;
  let transitionId = 0;
  let transitionTimer;
  let transitionEndHandler;
  let scrollFrame = 0;
  let activeWorkImages = [];
  const contrastCanvas = document.createElement("canvas");
  contrastCanvas.width = 1;
  contrastCanvas.height = 1;
  const contrastContext = contrastCanvas.getContext("2d", {
    willReadFrequently: true,
  });
  const toLinear = (component) => {
    const value = component / 255;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  };
  const getRelativeLuminance = (red, green, blue) =>
    0.2126 * toLinear(red) +
    0.7152 * toLinear(green) +
    0.0722 * toLinear(blue);
  const darkTextLuminance = getRelativeLuminance(1, 38, 34);

  const updateWorkTextContrast = (image) => {
    if (!contrastContext) {
      console.error("Could not create a canvas to analyze the work image.");
      return;
    }

    contrastContext.drawImage(image, 0, 0, 1, 1);
    const [red, green, blue] = contrastContext.getImageData(0, 0, 1, 1).data;
    const backgroundLuminance = getRelativeLuminance(red, green, blue);
    const lightTextContrast = 1.05 / (backgroundLuminance + 0.05);
    const darkTextContrast =
      (backgroundLuminance + 0.05) / (darkTextLuminance + 0.05);

    workSection.classList.toggle(
      "has-dark-background",
      lightTextContrast > darkTextContrast,
    );
  };

  const clearPendingTransition = () => {
    window.clearTimeout(transitionTimer);
    if (transitionEndHandler) {
      workImageTrack.removeEventListener(
        "transitionend",
        transitionEndHandler,
      );
      transitionEndHandler = undefined;
    }
  };

  const createSlide = (
    imagePath,
    alt = "",
    isClone = false,
    isPortrait = false,
  ) => {
    const image = document.createElement("img");
    image.className = "work-slide-image";
    if (isPortrait) {
      image.classList.add("is-portrait");
    }
    image.decoding = "async";
    if (isClone || !alt) {
      image.dataset.src = imagePath;
    } else {
      image.src = imagePath;
    }
    image.alt = alt;
    image.draggable = false;
    if (isClone || !alt) {
      image.setAttribute("aria-hidden", "true");
    }
    return image;
  };

  const loadSlide = (image) => {
    if (!image.hasAttribute("src") && image.dataset.src) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }
    return image.decode();
  };

  const renderWorkImageTrack = (folderIndex, imageIndex) => {
    const folder = workFolders[folderIndex];
    const isPortrait = (index) =>
      folder.containImageNumbers?.includes(index + 1) ?? false;
    const slides = [
      createSlide(
        folder.images[folder.images.length - 1],
        "",
        true,
        isPortrait(folder.images.length - 1),
      ),
      ...folder.images.map((imagePath, index) =>
        createSlide(
          imagePath,
          index === imageIndex
            ? `${folder.name} image ${index + 1} of ${folder.images.length}`
            : "",
          false,
          isPortrait(index),
        ),
      ),
      createSlide(folder.images[0], "", true, isPortrait(0)),
    ];

    workImageTrack.classList.add("is-resetting");
    workImageTrack.replaceChildren(...slides);
    workImageTrack.style.transform = `translateX(-${(imageIndex + 1) * 100}%)`;
    activeWorkImages = slides.slice(1, -1);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        workImageTrack.classList.remove("is-resetting");
      });
    });

    return activeWorkImages[imageIndex];
  };

  const updatePagination = (folderIndex, imageIndex) => {
    const folder = workFolders[folderIndex];
    const renderedFolderIndex = Number(workImagePagination.dataset.folderIndex);

    if (renderedFolderIndex !== folderIndex) {
      const buttons = folder.images.map((_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "work-image-progress";
        button.setAttribute(
          "aria-label",
          `Show image ${index + 1} of ${folder.images.length} in ${folder.name}`,
        );
        button.addEventListener("click", () => {
          displayImage(
            folderIndex,
            index,
            index >= activeImageIndex ? 1 : -1,
          );
        });
        return button;
      });

      workImagePagination.replaceChildren(...buttons);
      workImagePagination.dataset.folderIndex = String(folderIndex);
      workImagePagination.setAttribute(
        "aria-label",
        `${folder.name} image selection`,
      );
    }

    [...workImagePagination.children].forEach((button, index) => {
      button.classList.toggle("is-active", index === imageIndex);
      if (index === imageIndex) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
    });
  };

  const displayImage = (folderIndex, imageIndex, direction = 1) => {
    if (
      folderIndex === activeFolderIndex &&
      imageIndex === activeImageIndex
    ) {
      return;
    }

    const currentTransition = ++transitionId;
    clearPendingTransition();
    const folderChanged = folderIndex !== activeFolderIndex;
    const previousImageIndex = activeImageIndex;
    activeFolderIndex = folderIndex;
    activeImageIndex = imageIndex;

    const folder = workFolders[folderIndex];
    const imagePath = folder.images[imageIndex];
    const wrapsForward =
      !folderChanged &&
      direction > 0 &&
      previousImageIndex === folder.images.length - 1 &&
      imageIndex === 0;
    const wrapsBackward =
      !folderChanged &&
      direction < 0 &&
      previousImageIndex === 0 &&
      imageIndex === folder.images.length - 1;
    const trackIndex = folderChanged
      ? 1
      : wrapsForward
        ? folder.images.length + 1
        : wrapsBackward
          ? 0
          : imageIndex + 1;
    const resetTrackIndex = wrapsForward
      ? 1
      : wrapsBackward
        ? folder.images.length
        : null;
    const targetImage = folderChanged
      ? renderWorkImageTrack(folderIndex, imageIndex)
      : activeWorkImages[imageIndex];
    const transitionImage = wrapsForward
      ? workImageTrack.firstElementChild
      : wrapsBackward
        ? workImageTrack.lastElementChild
        : targetImage;
    const nextBackgroundIndex = 1 - activeBackgroundLayer;
    const nextBackgroundLayer = workBackgroundLayers[nextBackgroundIndex];

    workStage.classList.add("is-changing");
    activeWorkImages.forEach((image, index) => {
      if (index === imageIndex) {
        image.alt = `${folder.name} image ${index + 1} of ${folder.images.length}`;
        image.removeAttribute("aria-hidden");
      } else {
        image.alt = "";
        image.setAttribute("aria-hidden", "true");
      }
    });
    workCategory.textContent = `Work folder ${folderIndex + 1} of ${workFolders.length}`;
    workTitle.textContent = folder.name;
    workDescription.textContent = `Image ${imageIndex + 1} of ${folder.images.length}`;
    workSliderControls.setAttribute("aria-label", `${folder.name} images`);
    previousButton.setAttribute("aria-label", `Previous image in ${folder.name}`);
    nextButton.setAttribute("aria-label", `Next image in ${folder.name}`);
    nextBackgroundLayer.decoding = "async";
    nextBackgroundLayer.src = imagePath;
    updatePagination(folderIndex, imageIndex);

    Promise.all([
      loadSlide(targetImage),
      transitionImage === targetImage
        ? Promise.resolve()
        : loadSlide(transitionImage),
      nextBackgroundLayer.decode(),
    ]).then(
      () => {
        if (currentTransition !== transitionId) {
          return;
        }

        const completeTransition = () => {
          if (currentTransition !== transitionId) {
            return;
          }

          clearPendingTransition();
          updateWorkTextContrast(nextBackgroundLayer);
          if (resetTrackIndex !== null) {
            workImageTrack.classList.add("is-resetting");
            workImageTrack.style.transform = `translateX(-${resetTrackIndex * 100}%)`;
            window.requestAnimationFrame(() => {
              workImageTrack.classList.remove("is-resetting");
            });
          }
          nextBackgroundLayer.classList.add("is-active");
          workBackgroundLayers[activeBackgroundLayer].classList.remove(
            "is-active",
          );
          activeBackgroundLayer = nextBackgroundIndex;
          workStage.classList.remove("is-changing");
        };

        if (
          folderChanged ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          if (!folderChanged) {
            workImageTrack.style.transform = `translateX(-${trackIndex * 100}%)`;
          }
          completeTransition();
          return;
        }

        transitionEndHandler = (event) => {
          if (
            event.target === workImageTrack &&
            event.propertyName === "transform"
          ) {
            completeTransition();
          }
        };
        workImageTrack.addEventListener("transitionend", transitionEndHandler);
        transitionTimer = window.setTimeout(completeTransition, 800);
        workImageTrack.style.transform = `translateX(-${trackIndex * 100}%)`;
      },
      (error) => {
        if (currentTransition !== transitionId) {
          return;
        }

        workStage.classList.remove("is-changing");
        console.error("Could not load the selected work image.", error);
      },
    );
  };

  const changeImage = (direction) => {
    const images = workFolders[activeFolderIndex].images;
    const nextImageIndex =
      (activeImageIndex + direction + images.length) % images.length;
    displayImage(activeFolderIndex, nextImageIndex, direction);
  };

  previousButton.addEventListener("click", () => changeImage(-1));
  nextButton.addEventListener("click", () => changeImage(1));
  renderWorkImageTrack(activeFolderIndex, activeImageIndex);
  updatePagination(activeFolderIndex, activeImageIndex);
  workBackgroundLayers[activeBackgroundLayer].decode().then(
    () => updateWorkTextContrast(workBackgroundLayers[activeBackgroundLayer]),
    (error) => console.error("Could not analyze the current work image.", error),
  );

  const updateFolderFromScroll = () => {
    scrollFrame = 0;
    const scrollDistance = workSection.offsetHeight - window.innerHeight;
    const progress =
      scrollDistance > 0
        ? Math.min(
            1,
            Math.max(0, -workSection.getBoundingClientRect().top / scrollDistance),
          )
        : 0;
    const folderIndex = Math.min(
      workFolders.length - 1,
      Math.floor(progress * workFolders.length),
    );

    if (folderIndex !== activeFolderIndex) {
      displayImage(folderIndex, 0, folderIndex > activeFolderIndex ? 1 : -1);
    }
  };

  const scheduleUpdate = () => {
    if (scrollFrame === 0) {
      scrollFrame = window.requestAnimationFrame(updateFolderFromScroll);
    }
  };

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  scheduleUpdate();
}
