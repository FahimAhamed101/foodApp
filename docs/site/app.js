const copyButtons = () => {
  document.querySelectorAll("pre").forEach((block) => {
    const code = block.querySelector("code");
    if (!code) return;

    const button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "Copy";

    button.addEventListener("click", async () => {
      const text = code.getAttribute("data-copy") || code.textContent || "";
      try {
        await navigator.clipboard.writeText(text.trim());
        button.textContent = "Copied";
        setTimeout(() => {
          button.textContent = "Copy";
        }, 1500);
      } catch (error) {
        button.textContent = "Failed";
        setTimeout(() => {
          button.textContent = "Copy";
        }, 1500);
      }
    });

    block.appendChild(button);
  });
};

const enableScrollTop = () => {
  const button = document.getElementById("scrollTop");
  if (!button) return;

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

document.addEventListener("DOMContentLoaded", () => {
  copyButtons();
  enableScrollTop();
});
