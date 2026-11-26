export default function FlavorSelectModule() {
  const selects = [...document.querySelectorAll(".flavorSelectJS")];
  if (!selects.length) return;

  document.addEventListener("click", (event) => {
    selects.forEach((select) => {
      if (select.open && !select.contains(event.target)) select.open = false;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    selects.forEach((select) => {
      if (!select.open) return;
      select.open = false;
      select.querySelector("summary")?.focus();
    });
  });
}
