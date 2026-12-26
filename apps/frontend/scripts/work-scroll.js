const workSection = document.querySelector("#work");
const workStage = workSection?.querySelector(".work_img1");
const workImageFrame = workSection?.querySelector(".work-image-frame");
const workImage = workSection?.querySelector(".w1");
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
  workImageFrame instanceof HTMLElement &&
  workImage instanceof HTMLImageElement &&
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
  let controlsHideTimer;
  let scrollFrame = 0;
  let keyboardNavigation = false;

  const displayImage = (folderIndex, imageIndex) => {
    if (
      folderIndex === activeFolderIndex &&
      imageIndex === activeImageIndex
    ) {
      return;
    }

    activeFolderIndex = folderIndex;
    activeImageIndex = imageIndex;

    const folder = workFolders[folderIndex];
    const imagePath = folder.images[imageIndex];
    const currentTransition = ++transitionId;
    const nextBackgroundIndex = 1 - activeBackgroundLayer;
    const nextBackgroundLayer = workBackgroundLayers[nextBackgroundIndex];

    window.clearTimeout(transitionTimer);
    workStage.classList.add("is-changing");

    transitionTimer = window.setTimeout(() => {
      if (currentTransition !== transitionId) {
        return;
      }

      workImage.src = imagePath;
      workImage.alt = `${folder.name} image ${imageIndex + 1} of ${folder.images.length}`;
      workCategory.textContent = `Work folder ${folderIndex + 1} of ${workFolders.length}`;
      workTitle.textContent = folder.name;
      workDescription.textContent = `Image ${imageIndex + 1} of ${folder.images.length}`;
      workSliderControls.setAttribute("aria-label", `${folder.name} images`);
      previousButton.setAttribute("aria-label", `Previous image in ${folder.name}`);
      nextButton.setAttribute("aria-label", `Next image in ${folder.name}`);
      nextBackgroundLayer.src = imagePath;

      Promise.all([workImage.decode(), nextBackgroundLayer.decode()]).then(
        () => {
          if (currentTransition === transitionId) {
            nextBackgroundLayer.classList.add("is-active");
            workBackgroundLayers[activeBackgroundLayer].classList.remove(
              "is-active",
            );
            activeBackgroundLayer = nextBackgroundIndex;
            workStage.classList.remove("is-changing");
          }
        },
        (error) => {
          if (currentTransition === transitionId) {
            workStage.classList.remove("is-changing");
          }
          console.error("Could not load the selected work image.", error);
        },
      );
    }, 180);
  };

  const changeImage = (direction) => {
    const images = workFolders[activeFolderIndex].images;
    const nextImageIndex =
      (activeImageIndex + direction + images.length) % images.length;
    displayImage(activeFolderIndex, nextImageIndex);
  };

  const hideControlsAfterDelay = () => {
    window.clearTimeout(controlsHideTimer);
    workStage.classList.add("show-controls");
    controlsHideTimer = window.setTimeout(() => {
      if (
        !workImageFrame.matches(":hover") &&
        !(
          keyboardNavigation &&
          workImageFrame.contains(document.activeElement)
        )
      ) {
        workStage.classList.remove("show-controls");
      }
    }, 2000);
  };

  const revealControls = () => {
    window.clearTimeout(controlsHideTimer);
    workStage.classList.remove("show-controls");
  };

  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      keyboardNavigation = true;
    }
  });
  workImageFrame.addEventListener("pointerdown", () => {
    keyboardNavigation = false;
  });
  workImageFrame.addEventListener("pointerenter", revealControls);
  workImageFrame.addEventListener("pointerleave", hideControlsAfterDelay);
  workImageFrame.addEventListener("focusin", (event) => {
    if (keyboardNavigation && event.target instanceof HTMLElement) {
      revealControls();
      workStage.classList.add("show-controls");
    }
  });
  workImageFrame.addEventListener("focusout", (event) => {
    if (!workImageFrame.contains(event.relatedTarget)) {
      hideControlsAfterDelay();
    }
  });

  previousButton.addEventListener("click", () => changeImage(-1));
  nextButton.addEventListener("click", () => changeImage(1));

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
      displayImage(folderIndex, 0);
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
