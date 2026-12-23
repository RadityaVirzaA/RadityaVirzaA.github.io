// Portfolio micro-interactions: live WIB clock, scroll reveals, instant copy-email feedback

function updateJakartaClock() {
  const el = document.getElementById("jakartaClock");
  if (!el) return;
  try {
    const now = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    el.textContent = `Depok, ID · ${now} WIB`;
  } catch (_) {
    el.textContent = "Depok, ID · WIB";
  }
}

function wireCopyButton(btnId) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const orig = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("radityavirza2629@gmail.com");
      btn.textContent = "Copied email ✓";
      setTimeout(() => (btn.textContent = orig), 1800);
    } catch (_) {
      window.open("https://mail.google.com/mail/?view=cm&to=radityavirza2629@gmail.com", "_blank", "noopener");
    }
  });
}

// Smooth intersection reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal:not(.in)").forEach((el) => observer.observe(el));

updateJakartaClock();
setInterval(updateJakartaClock, 30000);
wireCopyButton("heroCopyEmail");
wireCopyButton("footerCopyEmail");
