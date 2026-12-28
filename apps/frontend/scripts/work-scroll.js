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
    semester: "1st year 2nd semester",
    category: "Software",
    description:
      "During the second semester of our first year, in our Object-Oriented Programming subject, I built a simple point-of-sale (POS) system in Java. It has no database. The user can add food items to a cart and remove any that aren't needed. After the user enters the customer's cash payment, the program automatically calculates the change and generates a receipt.",
     images: ["/media/images/works/work1/w1-img1.webp", "/media/images/works/work1/w1-img2.webp", "/media/images/works/work1/w1-img3.webp"],
  },
  {
    name: "Work 2",
    semester: "2nd year 1st semester",
    category: "Hardware & Electronics",
    description:
      "During the first semester of our second year, we built a simple home electrical setup for our Fundamentals of Electrical Circuits subject. This project marked the beginning of our journey into the world of electricity, where we learned the basics and explored how alternating current (AC) signals work. We studied concepts such as voltage, current, resistance and power, then saw how they apply to the wiring we use every day at home. By connecting components such as switches, lamps, outlets and protective devices, we began to understand how a complete circuit operates and why proper wiring and safety matter.",
     images: ["/media/images/works/work2/w2-img1.webp", "/media/images/works/work2/w2-img2.webp", "/media/images/works/work2/w2-img3.webp", "/media/images/works/work2/w2-img4.webp"],
  },
  {
    name: "Work 3",
    semester: "2nd year 1st semester",
    category: "Software",
    description:
      "Also during the first semester of our second year, I built a Python application for our Data Structures and Algorithms subject. It is a simple program with a graphical user interface (GUI) for running sorting algorithms.",
    images: ["/media/images/works/work3/w3-img1.webp", "/media/images/works/work3/w3-img2.webp", "/media/images/works/work3/w3-img3.webp"],
  },
  {
    name: "Work 4",
    semester: "2nd year 2nd semester",
    category: "Hardware & Electronics",
    description:
      "During the second semester of our second year, in our Fundamentals of Electronic Circuits subject, we learned about alternating current (AC) and then built an adjustable DC power supply. It converts 220 V AC to a DC output of up to 12 V and is designed for a maximum current of 1.5 A. A transformer first steps down the 220 V AC to 12 V AC. A bridge rectifier, made of diodes, then converts it to pulsating DC, and a capacitor smooths out the ripple. Finally, an LM317 voltage regulator, controlled by a potentiometer, keeps the output steady and lets us adjust the voltage.",
    images: ["/media/images/works/work4/w4-img1.webp", "/media/images/works/work4/w4-img2.webp", "/media/images/works/work4/w4-img3.webp"],
  },
  {
    name: "Work 5",
    semester: "2nd year 2nd semester",
    category: "Web Development",
    description:
      "Also during the second semester of our second year, I built an inventory website called StockMatic for the Web Programming subject, with user account authentication, a database and hosting through GitHub Pages. It lets users add, remove and monitor products, and shows whether each item is in stock or running low. It also keeps a record of which employee made changes to each product.",
    images: ["/media/images/works/work5/w5-img1.webp", "/media/images/works/work5/w5-img2.webp", "/media/images/works/work5/w5-img3.webp", "/media/images/works/work5/w5-img4.webp"],
  },
  {
    name: "Work 6",
    semester: "3rd year 1st semester",
    category: "Hardware & Electronics",
    description:
      "During the first semester of our third year, we designed a DIY Arduino board in KiCad and then built it. Through this project, we learned how to make a single-sided PCB and how the Arduino's receive (RX) and transmit (TX) lines work. We then programmed our DIY Arduino through an RS-232 serial connection.",
    images: ["/media/images/works/work6/w6-img1.webp", "/media/images/works/work6/w6-img2.webp", "/media/images/works/work6/w6-img3.webp", "/media/images/works/work6/w6-img4.webp"],
  },
  {
    name: "Work 7",
    semester: "3rd year 1st semester",
    category: "Hardware & Electronics",
    description:
      "Also during the midterm period of the first semester of our third year, for our CpE Elective 1 subject, we built a parol, a traditional Filipino Christmas lantern, controlled by the DIY Arduino board that we had built.",
    images: ["/media/images/works/work7/w7-img1.webp", "/media/images/works/work7/w7-img2.webp", "/media/images/works/work7/w7-img3.webp"],
    video: "/media/videos/w7-vid1.mp4",
  },
  {
    name: "Work 8",
    semester: "3rd year 1st semester",
    category: "IoT & Web Development",
    description:
      "Also during the first semester of our third year final term, for our CpE Elective 1 subject, we built an automatic plant watering system. At its core is an ESP32 microcontroller, which hosts its own website and reads data from several sensors. The system also uses PHP and a database to store the information it collects. Through this project, we learned how hardware, sensors and web technologies can work together to automate an everyday task such as watering plants.",
    images: ["/media/images/works/work8/w8-img1.webp", "/media/images/works/work8/w8-img2.webp", "/media/images/works/work8/w8-img3.webp", "/media/images/works/work8/w8-img4.webp"],
  },
  {
    name: "Work 9",
    semester: "3rd year 2nd semester",
    category: "Networking & Security",
    description:
      "During the second semester of our third year for Computer Networks and Security, we built a simple network topology using Cisco Packet Tracer and designed it around clear department separation, proper labeling, and a professional layout. We subnetted the network so each department had its own address range, configured the router, switches, and PCs, and tested connectivity to confirm that the departments could communicate with each other. For security, we set passwords, hostnames, and banner messages on all devices, segmented the departments using VLANs, and added extra features such as DHCP and a troubleshooting demonstration.",
    images: ["/media/images/works/work9/w9-img1.webp", "/media/images/works/work9/w9-img2.webp", "/media/images/works/work9/w9-img3.webp", "/media/images/works/work9/w9-img4.webp"],
  },
  {
    name: "Work 10",
    semester: "3rd year 2nd semester",
    category: "Robotics & IoT",
    description:
      "Also during the second semester of our third year, for our Microprocessors subject, we built a line follower robot. It uses infrared (IR) sensors to detect the line and motors to move along the path. The sensors tell apart the dark line from the lighter surface, and the robot adjusts the speed of its motors to correct its direction and stay on track. We also added a maintenance website hosted on an ESP32, which lets us access the robot wirelessly for maintenance.",
    images: ["/media/images/works/work10/w10-img1.webp", "/media/images/works/work10/w10-img2.webp"],
    video: "/media/videos/w10-vid1.mp4",
  },
  {
    name: "Work 11",
    semester: "3rd year 2nd semester",
    category: "PLC & Embedded Systems",
    description:
      "Also during the second semester of our third year midterm, for our CpE Elective 2 subject, we built a simple programmable logic controller (PLC) with four inputs and four outputs, controlled by an ESP32. It works with 12–24 V input and output signals. We used PC817 optocouplers to provide isolation between signals and TIP127 transistors to switch the output loads. We also added reverse polarity protection using a P-channel MOSFET (PMOS) and a Zener diode, which protects the circuit if the VCC and GND connections are reversed. Through this project, we learned how a PLC reads input signals, processes them and controls output devices.",
    images: ["/media/images/works/work11/w11-img1.webp", "/media/images/works/work11/w11-img2.webp", "/media/images/works/work11/w11-img3.webp", "/media/images/works/work11/w11-img4.webp"],
  },
  {
    name: "Work 12",
    semester: "3rd year 2nd semester",
    category: "PLC & IoT",
    description:
      "Also during the second semester of our third year final term, for our CpE Elective 2 subject, we built OccuFlow: PLC-Based Visitor Monitoring, Ventilation Control, and Automated Access System with IoT Integration. It is a PLC-based intelligent system for visitor monitoring, climate control, and access management, built around an ESP32 with IoT integration. The setup converts 220V AC to 12V DC and is protected by a circuit breaker. It powers 12V actuators and sensors, including laser beam photoelectric sensors, PIR motion sensors, DC motors, a ventilation fan, LED indicators, and an LCD screen. The system detects people entering and exiting, automatically controls the ventilation and access mechanisms, and shows the current occupancy status through visual indicators.",
    images: ["/media/images/works/work12/w12-img1.webp", "/media/images/works/work12/w12-img2.webp", "/media/images/works/work12/w12-img3.webp"],
    video: "/media/videos/w12-vid1.mp4",
  },
  {
    name: "Work 13",
    semester: "4th year 1st semester",
    category: "Embedded Systems & IoT",
    description:
      "During the first semester of our fourth year, for our Embedded Systems subject, we built a smart hand sanitizer dispenser controlled by an ESP32 microcontroller. It uses three sensors and stores data both online in a Firebase database and offline on an SD card. We also created a website with its own domain name, hosted on a cloud PC and made accessible over the internet through a Cloudflare Tunnel. To reduce battery consumption, the device has a sleep mode that keeps the other sensors from triggering while the system is not in use. Through this project, we learned how to combine hardware, data storage, web technologies and power management in one system.",
    images: ["/media/images/works/work13/w13-img1.webp", "/media/images/works/work13/w13-img2.webp"],
    video: "/media/videos/w13-vid1.mp4",
  },
  {
    name: "Work 14",
    semester: "Final project for our thesis",
    category: "Project",
    description:
      "Built a home lab server using second-hand PC components, upgrading selected hardware to improve its performance and capabilities. Installed Proxmox VE as the virtualization platform to create and manage multiple virtual machines running Ubuntu Server and other operating systems. Configured Apache HTTP Server to host websites, providing a personal environment for learning server administration, virtualization, and web hosting.",
    images: [
      "/media/images/works/work14/w14-img1.webp",
      "/media/images/works/work14/w14-img2.webp",
      "/media/images/works/work14/w14-img3.webp",
      "/media/images/works/work14/w14-img4.webp",
      "/media/images/works/work14/w14-img5.webp",
    ],
  },
];

const getFolderMedia = (folder) => [
  ...folder.images.map((path) => ({ path, type: "image" })),
  ...(folder.video ? [{ path: folder.video, type: "video" }] : []),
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
    media,
    alt = "",
    isClone = false,
    isPortrait = false,
  ) => {
    if (media.type === "video") {
      const video = document.createElement("video");
      video.className = "work-slide-image work-slide-video";
      video.controls = true;
      video.preload = "metadata";
      video.playsInline = true;
      if (!isClone && alt) {
        video.src = media.path;
      } else {
        video.dataset.src = media.path;
      }
      if (isClone || !alt) {
        video.setAttribute("aria-hidden", "true");
      }
      return video;
    }

    const image = document.createElement("img");
    image.className = "work-slide-image";
    if (isPortrait) {
      image.classList.add("is-portrait");
    }
    image.decoding = "async";
    if (isClone || !alt) {
      image.dataset.src = media.path;
    } else {
      image.src = media.path;
    }
    image.alt = alt;
    image.draggable = false;
    if (isClone || !alt) {
      image.setAttribute("aria-hidden", "true");
    }
    return image;
  };

  const loadSlide = (mediaElement) => {
    if (!mediaElement.hasAttribute("src") && mediaElement.dataset.src) {
      mediaElement.src = mediaElement.dataset.src;
      delete mediaElement.dataset.src;
    }
    if (mediaElement instanceof HTMLImageElement) {
      return mediaElement.decode();
    }
    return new Promise((resolve, reject) => {
      if (mediaElement.readyState >= 1) {
        resolve();
        return;
      }
      mediaElement.addEventListener("loadedmetadata", () => resolve(), { once: true });
      mediaElement.addEventListener("error", () => reject(new Error("Could not load work video")), { once: true });
    });
  };

  const renderWorkImageTrack = (folderIndex, imageIndex) => {
    const folder = workFolders[folderIndex];
    const media = getFolderMedia(folder);
    const isPortrait = (index) =>
      folder.containImageNumbers?.includes(index + 1) ?? false;
    const slides = [
      createSlide(
        media[media.length - 1],
        "",
        true,
        isPortrait(media.length - 1),
      ),
      ...media.map((item, index) =>
        createSlide(
          item,
          index === imageIndex
            ? `${folder.name} media ${index + 1} of ${media.length}`
            : "",
          false,
          isPortrait(index),
        ),
      ),
      createSlide(media[0], "", true, isPortrait(0)),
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
    const media = getFolderMedia(folder);
    const renderedFolderIndex = Number(workImagePagination.dataset.folderIndex);

    if (renderedFolderIndex !== folderIndex) {
      const buttons = media.map((_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "work-image-progress";
        button.setAttribute(
          "aria-label",
          `Show media ${index + 1} of ${media.length} in ${folder.name}`,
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
    const media = getFolderMedia(folder);
    const imagePath = folder.images[0] || "";
    const mediaCount = media.length;
    const wrapsForward =
      !folderChanged &&
      direction > 0 &&
      previousImageIndex === mediaCount - 1 &&
      imageIndex === 0;
    const wrapsBackward =
      !folderChanged &&
      direction < 0 &&
      previousImageIndex === 0 &&
      imageIndex === mediaCount - 1;
    const trackIndex = folderChanged
      ? 1
      : wrapsForward
        ? mediaCount + 1
        : wrapsBackward
          ? 0
          : imageIndex + 1;
    const resetTrackIndex = wrapsForward
      ? 1
      : wrapsBackward
        ? mediaCount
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

    if (folderChanged) {
      workStage.classList.add("is-changing");
    }
    activeWorkImages.forEach((image, index) => {
      if (index === imageIndex) {
        if (image instanceof HTMLImageElement) {
          image.alt = `${folder.name} image ${index + 1} of ${mediaCount}`;
        }
        image.removeAttribute("aria-hidden");
      } else {
        if (image instanceof HTMLImageElement) {
          image.alt = "";
        }
        image.setAttribute("aria-hidden", "true");
      }
    });
    if (folderChanged) {
      workCategory.textContent = folder.semester;
      workTitle.textContent = folder.name;
      workDescription.textContent =
        folder.description ||
        `Project details for ${folder.name} will be added soon.`;
      workSliderControls.setAttribute("aria-label", `${folder.name} images`);
      previousButton.setAttribute(
        "aria-label",
        `Previous image in ${folder.name}`,
      );
      nextButton.setAttribute("aria-label", `Next image in ${folder.name}`);
    }
    nextBackgroundLayer.decoding = "async";
    if (imagePath) {
      nextBackgroundLayer.src = imagePath;
    }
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
    const media = getFolderMedia(workFolders[activeFolderIndex]);
    const nextImageIndex =
      (activeImageIndex + direction + media.length) % media.length;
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
