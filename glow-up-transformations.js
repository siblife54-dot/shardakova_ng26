for (const comparison of document.querySelectorAll(".comparison")) {
  const track = comparison.querySelector(".comparison-track");
  const controls = comparison.querySelector(".comparison-controls");
  const [previous, next] = controls.querySelectorAll("button");
  const count = comparison.querySelector(".comparison-count");
  const slides = Array.from(track.children);
  const number = (index) => String(index).padStart(2, "0");

  const slideOffset = (index) => slides[index].offsetLeft - slides[0].offsetLeft;
  const currentSlide = () => {
    const remaining = track.scrollWidth - track.clientWidth;
    if (remaining <= 1 || track.scrollLeft <= 1) return 0;
    if (track.scrollLeft >= remaining - 1) return slides.length - 1;
    return Math.min(slides.length - 1, Math.round(track.scrollLeft / slideOffset(1)));
  };

  const updateControls = () => {
    const remaining = track.scrollWidth - track.clientWidth;
    controls.hidden = remaining <= 1;
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= remaining - 1;
    if (count) {
      const position = `${number(currentSlide() + 1)} / ${number(slides.length)}`;
      if (count.textContent !== position) count.textContent = position;
    }
  };

  const scrollSlide = (direction) => {
    const index = Math.max(0, Math.min(slides.length - 1, currentSlide() + direction));
    track.scrollTo({
      left: slideOffset(index),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  previous.addEventListener("click", () => scrollSlide(-1));
  next.addEventListener("click", () => scrollSlide(1));
  track.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    scrollSlide(event.key === "ArrowLeft" ? -1 : 1);
  });
  track.addEventListener("scroll", updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();

  const dialog = comparison.querySelector(".comparison-dialog");
  if (!dialog) continue;

  const zoomedPhoto = new Image();
  zoomedPhoto.alt = "Фото до и после";
  dialog.append(zoomedPhoto);

  track.addEventListener("click", (event) => {
    const thumbnail = event.target.closest(".comparison-expand");
    if (!thumbnail) return;
    zoomedPhoto.src = thumbnail.querySelector("img").src;
    dialog.showModal();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}
