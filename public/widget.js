(function () {
  var containers = document.querySelectorAll("[data-brokerage]");
  containers.forEach(function (container) {
    var brokerage = container.getAttribute("data-brokerage") || "charter";
    var theme = container.getAttribute("data-theme") || "light";
    var appOrigin = new URL(document.currentScript.src).origin;
    var frame = document.createElement("iframe");
    frame.src = appOrigin + "/request?embed=1&brokerage=" + encodeURIComponent(brokerage);
    frame.title = "Private charter request";
    frame.loading = "lazy";
    frame.style.width = "100%";
    frame.style.minHeight = "760px";
    frame.style.border = theme === "light" ? "1px solid #d5dde6" : "0";
    frame.style.borderRadius = "14px";
    frame.style.background = "white";
    frame.setAttribute("allow", "payment");
    container.replaceChildren(frame);
  });
})();
