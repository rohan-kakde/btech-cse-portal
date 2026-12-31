    // --- SIM 7: Flexbox Playground ---
    function updateFlex() {
      const pad = document.getElementById("sliderPad").value;
      const bdr = document.getElementById("sliderBdr").value;
      const jc = document.getElementById("selJustify").value;
      const ai = document.getElementById("selAlign").value;
      document.getElementById("valPad").textContent = pad + "px";
      document.getElementById("valBdr").textContent = bdr + "px";
      const fp = document.getElementById("flexPreview");
      fp.style.justifyContent = jc;
      fp.style.alignItems = ai;
      fp.querySelectorAll(".flex-box").forEach(box => {
        box.style.padding = pad + "px";
        box.style.borderWidth = bdr + "px";
      });
    }
    ["sliderPad", "sliderBdr", "selJustify", "selAlign"].forEach(id => document.getElementById(id).addEventListener("input", updateFlex));

