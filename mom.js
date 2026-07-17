const fallback = {
  title: "Little Things, Just for You",
  from: "With love",
  theme: "berry",
  coupons: [
    { title: "Breakfast in Bed", detail: "Your favorite breakfast, made and delivered with love." },
    { title: "A Chore-Free Day", detail: "Put your feet up. I will take care of the household chores." },
    { title: "Coffee Date", detail: "A cozy drink, a sweet treat, and plenty of time to catch up." },
    { title: "Movie Night", detail: "You pick the movie and snacks. I will handle everything else." },
    { title: "Tech Support", detail: "Patient help with one device, app, password, or mysterious button." },
    { title: "Dinner, My Treat", detail: "A homemade meal or a dinner out at a place you choose." },
    { title: "One Big Hug", detail: "Redeem anytime. No expiration date and unlimited affection included." },
    { title: "Mom's Choice", detail: "One thoughtful favor of your choosing, within reason and with a smile." },
    { title: "A Slow Morning", detail: "Sleep in as long as you like while I handle breakfast and the morning routine." },
    { title: "Memory Lane", detail: "An afternoon looking through old photos and sharing our favorite stories." },
    { title: "Sweet Treat Delivery", detail: "Your favorite dessert, freshly made or picked up and delivered to you." },
    { title: "An Adventure Together", detail: "A walk, museum, garden, or little day trip chosen especially for us." }
  ]
};

const url = new URL(window.location.href);
if (url.searchParams.get("reset") === "1") {
  localStorage.removeItem("momCouponRedemptions");
  url.searchParams.delete("reset");
  window.history.replaceState({}, "", url);
}

function loadBooklet() {
  try {
    const saved = JSON.parse(localStorage.getItem("momCouponBooklet"));
    return saved?.coupons?.length ? saved : fallback;
  } catch { return fallback; }
}

let booklet = loadBooklet();
let currentIndex = 0;
let redeemed = loadRedemptions();
const cover = document.querySelector("#giftCover");
const book = document.querySelector("#booklet");
const coupon = document.querySelector("#digitalCoupon");
const dialog = document.querySelector("#redeemDialog");

function loadRedemptions() {
  try { return JSON.parse(localStorage.getItem("momCouponRedemptions")) || {}; }
  catch { return {}; }
}

function couponKey(item) {
  return `${item.title}|${item.detail}`;
}

function render() {
  const item = booklet.coupons[currentIndex];
  const redemptionDate = redeemed[couponKey(item)];
  const redeemedCount = booklet.coupons.filter(entry => redeemed[couponKey(entry)]).length;
  document.body.dataset.theme = booklet.theme || "berry";
  document.querySelector("#coverBookTitle").textContent = booklet.title;
  document.querySelector("#coverFrom").textContent = booklet.from;
  document.querySelector("#bookletTitle").textContent = booklet.title;
  document.querySelector("#couponNumber").textContent = `COUPON ${String(currentIndex + 1).padStart(2, "0")}`;
  document.querySelector("#couponTitle").textContent = item.title;
  document.querySelector("#couponDetail").textContent = item.detail;
  document.querySelector("#couponPosition").textContent = `Coupon ${currentIndex + 1} of ${booklet.coupons.length}`;
  document.querySelector("#progressText").textContent = `${redeemedCount} of ${booklet.coupons.length} lovely things enjoyed`;
  document.querySelector("#progressFill").style.width = `${(redeemedCount / booklet.coupons.length) * 100}%`;
  document.querySelector("#previousCoupon").disabled = currentIndex === 0;
  document.querySelector("#nextCoupon").disabled = currentIndex === booklet.coupons.length - 1;
  document.querySelector("#redeemedStamp").hidden = !redemptionDate;
  document.querySelector("#redeemedDate").textContent = redemptionDate || "";
  const redeemButton = document.querySelector("#redeemButton");
  redeemButton.disabled = Boolean(redemptionDate);
  redeemButton.textContent = redemptionDate ? "Coupon enjoyed" : "Redeem this coupon";
  renderDots();
}

function renderDots() {
  document.querySelector("#pageDots").innerHTML = booklet.coupons.map((item, index) => {
    const classes = ["page-dot", index === currentIndex ? "active" : "", redeemed[couponKey(item)] ? "redeemed" : ""].filter(Boolean).join(" ");
    return `<span class="${classes}"></span>`;
  }).join("");
}

function moveTo(index, direction) {
  if (index < 0 || index >= booklet.coupons.length) return;
  coupon.classList.add(direction === "next" ? "change-left" : "change-right");
  window.setTimeout(() => {
    currentIndex = index;
    render();
    coupon.classList.remove("change-left", "change-right");
  }, 220);
}

function celebrate() {
  const container = document.querySelector("#confetti");
  const colors = ["#a92f59", "#e9a72e", "#28705f", "#e66587", "#266a86"];
  container.innerHTML = "";
  for (let index = 0; index < 70; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--confetti-color", colors[index % colors.length]);
    piece.style.setProperty("--fall-time", `${1.8 + Math.random() * 1.7}s`);
    piece.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    piece.style.animationDelay = `${Math.random() * .35}s`;
    container.append(piece);
  }
  window.setTimeout(() => { container.innerHTML = ""; }, 3900);
}

document.querySelector("#openGift").addEventListener("click", () => {
  cover.hidden = true;
  book.hidden = false;
  render();
});
document.querySelector("#backToCover").addEventListener("click", () => {
  book.hidden = true;
  cover.hidden = false;
});
document.querySelector("#previousCoupon").addEventListener("click", () => moveTo(currentIndex - 1, "previous"));
document.querySelector("#nextCoupon").addEventListener("click", () => moveTo(currentIndex + 1, "next"));
document.querySelector("#redeemButton").addEventListener("click", () => {
  document.querySelector("#dialogCouponTitle").textContent = booklet.coupons[currentIndex].title;
  dialog.showModal();
});
document.querySelector("#cancelRedeem").addEventListener("click", () => dialog.close());
document.querySelector("#confirmRedeem").addEventListener("click", () => {
  const date = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(new Date());
  redeemed[couponKey(booklet.coupons[currentIndex])] = date;
  localStorage.setItem("momCouponRedemptions", JSON.stringify(redeemed));
  dialog.close();
  render();
  celebrate();
});
document.addEventListener("keydown", event => {
  if (book.hidden || dialog.open) return;
  if (event.key === "ArrowLeft") moveTo(currentIndex - 1, "previous");
  if (event.key === "ArrowRight") moveTo(currentIndex + 1, "next");
});

render();
