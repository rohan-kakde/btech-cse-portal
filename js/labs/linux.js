    // --- SIM 11: Linux Terminal ---
    const termCmds = {
      ls: "syllabus.pdf   notes.md   lab_c/   python_scripts/",
      pwd: "/home/student/btech-cse",
      whoami: "student",
      date: new Date().toString(),
      uname: "Linux cse-sandbox 6.5.0-nep2024 x86_64 GNU/Linux"
    };
    document.getElementById("termInput").addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const cmd = e.target.value.trim();
      e.target.value = "";
      const out = document.getElementById("termOutput");
      if (cmd === "clear") { out.innerHTML = ""; return; }
      const resp = termCmds[cmd] || `bash: ${cmd}: command not found (try: ls, pwd, whoami, date, uname, clear)`;
      out.innerHTML += `<div><span class="text-emerald-400">student@cse-portal:~$</span> ${cmd}</div><div class="text-amberSoft">${resp}</div>`;
      out.scrollTop = out.scrollHeight;
    });

