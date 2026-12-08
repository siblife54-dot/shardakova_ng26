const purchasePanel = document.querySelector(".sticky-purchase");
const secondBlock = document.querySelector(".journey");
const inPagePurchaseLinks = [...document.querySelectorAll(".offer-cta, .gifts-cta")];
const mobileScreen = matchMedia("(pointer: coarse) and (max-width: 767px), (pointer: coarse) and (max-height: 480px) and (max-width: 1024px)");
const visualViewport = window.visualViewport;

function updatePurchasePanel() {
  const top = visualViewport?.offsetTop ?? 0;
  const bottom = top + (visualViewport?.height ?? window.innerHeight);
  const visible = mobileScreen.matches
    && window.scrollY > 0
    && secondBlock.getBoundingClientRect().top <= bottom
    && inPagePurchaseLinks.every(link => {
      const button = link.getBoundingClientRect();
      return button.bottom <= top || button.top >= bottom;
    });

  purchasePanel.classList.toggle("is-visible", visible);
  purchasePanel.toggleAttribute("inert", !visible);
}

function reservePurchaseSpace() {
  const height = mobileScreen.matches ? Math.ceil(purchasePanel.getBoundingClientRect().height) : 0;
  document.documentElement.style.setProperty("--sticky-purchase-space", `${height}px`);
}

let framePending = false;
function schedulePurchasePanelUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => {
    framePending = false;
    updatePurchasePanel();
  });
}

window.addEventListener("scroll", schedulePurchasePanelUpdate, { passive: true });
window.addEventListener("resize", schedulePurchasePanelUpdate);
window.addEventListener("pageshow", schedulePurchasePanelUpdate);
visualViewport?.addEventListener("resize", schedulePurchasePanelUpdate);
visualViewport?.addEventListener("scroll", schedulePurchasePanelUpdate);
mobileScreen.addEventListener("change", () => {
  reservePurchaseSpace();
  schedulePurchasePanelUpdate();
});
new ResizeObserver(reservePurchaseSpace).observe(purchasePanel, { box: "border-box" });
reservePurchaseSpace();
updatePurchasePanel();

for (const purchaseLink of document.querySelectorAll("[data-purchase-goal]")) {
  let checkoutTimer;
  purchaseLink.addEventListener("click", (event) => {
    if (event.defaultPrevented || typeof window.ym !== "function") return;
    const goal = purchaseLink.dataset.purchaseGoal;

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      window.ym(114925958, "reachGoal", goal);
      return;
    }

    event.preventDefault();
    if (checkoutTimer !== undefined) return;

    const openCheckout = () => {
      if (checkoutTimer === undefined) return;
      clearTimeout(checkoutTimer);
      checkoutTimer = undefined;
      window.location.assign(purchaseLink.href);
    };

    checkoutTimer = setTimeout(openCheckout, 300);
    window.ym(114925958, "reachGoal", goal, {}, openCheckout);
  });
}
