const workSection = document.querySelector("#work");
const workStage = workSection?.querySelector(".work_img1");
const workImage = workSection?.querySelector(".w1");
const workCategory = workSection?.querySelector(".work-category");
const workTitle = workSection?.querySelector(".work-title");
const workDescription = workSection?.querySelector(".work-description");
const workBackgroundLayers = workSection?.querySelectorAll(
  ".work-background-layer",
);

const projects = [
  {
    image: "apps/frontend/libs/images/works/w-img1.jpg",
    alt: "Electrical installation model for a residential smart-home project",
    category: "Hardware · Electrical systems",
    title: "Smart Home Electrical Model",
    description:
      "A scale model showing room-by-room wiring and electrical components for a residential smart-home setup.",
  },
  {
    image: "apps/frontend/libs/images/works/w-img2.jpeg",
    alt: "Students presenting their completed smart-home electrical model",
    category: "Teamwork · Project presentation",
    title: "Building It Together",
    description:
      "Our team brought the electrical model to life, combining planning, wiring, and hands-on testing into one working project.",
  },
  {
    image: "apps/frontend/libs/images/pr2.2.png",
    alt: "Sorting algorithm visualizer showing a sequence of values as bars",
    category: "Software · Data structures",
    title: "Sorting Algorithm Visualizer",
    description:
      "A desktop application that demonstrates sorting algorithms, including Bubble, Insertion, Selection, Shell, and Merge Sort.",
  },
];

if (
  workSection instanceof HTMLElement &&
  workStage instanceof HTMLElement &&
  workImage instanceof HTMLImageElement &&
  workCategory instanceof HTMLElement &&
  workTitle instanceof HTMLElement &&
  workDescription instanceof HTMLElement &&
  workBackgroundLayers instanceof NodeList &&
  workBackgroundLayers.length === 2 &&
  [...workBackgroundLayers].every((layer) => layer instanceof HTMLImageElement)
) {
  let activeProject = 0;
  let activeBackgroundLayer = 0;
  let transitionId = 0;
  let transitionTimer;
  let scrollFrame = 0;

  const displayProject = (index) => {
    if (index === activeProject) {
      return;
    }

    activeProject = index;
    const project = projects[index];
    const currentTransition = ++transitionId;
    const nextBackgroundIndex = 1 - activeBackgroundLayer;
    const nextBackgroundLayer = workBackgroundLayers[nextBackgroundIndex];

    window.clearTimeout(transitionTimer);
    workStage.classList.add("is-changing");

    transitionTimer = window.setTimeout(() => {
      if (currentTransition !== transitionId) {
        return;
      }

      workImage.src = project.image;
      workImage.alt = project.alt;
      workCategory.textContent = project.category;
      workTitle.textContent = project.title;
      workDescription.textContent = project.description;
      nextBackgroundLayer.src = project.image;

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

  const updateProjectFromScroll = () => {
    scrollFrame = 0;
    const scrollDistance = workSection.offsetHeight - window.innerHeight;
    const progress =
      scrollDistance > 0
        ? Math.min(
            1,
            Math.max(
              0,
              -workSection.getBoundingClientRect().top / scrollDistance,
            ),
          )
        : 0;
    const projectIndex = Math.min(
      projects.length - 1,
      Math.floor(progress * projects.length),
    );

    displayProject(projectIndex);
  };

  const scheduleUpdate = () => {
    if (scrollFrame === 0) {
      scrollFrame = window.requestAnimationFrame(updateProjectFromScroll);
    }
  };

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  scheduleUpdate();
}
