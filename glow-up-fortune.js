const fortuneSection = document.getElementById("holiday-gifts");
const fortuneCounter = fortuneSection.querySelector(".gifts-counter");
const joined = Number(fortuneCounter.querySelector("[data-fortune-joined]").textContent);
const progress = fortuneCounter.querySelector("progress");
const limit = progress.max;
const allocated = Math.min(joined, limit);
const remaining = limit - allocated;
const soldOut = remaining === 0;
const giftForms = { one: "подарок остался", few: "подарка осталось", other: "подарков осталось", many: "подарков осталось" };

fortuneSection.querySelectorAll("[data-fortune-limit]").forEach(node => { node.textContent = limit; });
fortuneCounter.querySelector("[data-fortune-remaining]").textContent = remaining;
fortuneCounter.querySelector("[data-fortune-remaining-label]").textContent = giftForms[new Intl.PluralRules("ru").select(remaining)];
fortuneCounter.querySelector(".gifts-progress").style.setProperty("--fortune-progress", `${allocated / limit * 100}%`);
fortuneCounter.querySelector(".gifts-progress-text").textContent = `${allocated} из ${limit}`;
progress.value = allocated;

fortuneSection.querySelector(".gifts-invitation").hidden = soldOut;
fortuneSection.querySelector(".gifts-sold-out").hidden = !soldOut;
fortuneSection.querySelector(".gifts-cta-text > span").hidden = soldOut;
if (soldOut) {
  fortuneSection.querySelector(".gifts-intro").textContent = "Присоединяйся к клубу и начни своё преображение";
}

const fortuneObserver = new IntersectionObserver(([entry], observer) => {
  if (entry.intersectionRatio < 0.2) return;
  fortuneCounter.classList.add("is-in-view");
  observer.disconnect();
}, { threshold: 0.2 });

fortuneObserver.observe(fortuneCounter);
