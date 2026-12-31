    // --- SIM 8: Communication Cycle ---
    const commDesc = {
      Sender: "<strong>Sender:</strong> The originator of the idea or message. Must choose clear words and appropriate tone before encoding.",
      Encoding: "<strong>Encoding:</strong> Translating thoughts into symbols, spoken/written language, or non-verbal cues (kinesics, vocalics).",
      Channel: "<strong>Channel:</strong> The medium carrying the message (face-to-face, email, phone, presentation).",
      Noise: "<strong>Noise / Barriers:</strong> Physical, psychological, semantic, or linguistic disturbances that distort the message.",
      Receiver: "<strong>Receiver:</strong> The target audience who decodes and interprets the message based on context.",
      Feedback: "<strong>Feedback:</strong> The receiver's response that completes the communication loop and confirms understanding."
    };
    document.querySelectorAll(".comm-node").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".comm-node").forEach(b => b.className = "comm-node p-3 rounded-xl bg-white border border-warmBorder font-medium hover:border-amberMid");
        btn.className = "comm-node p-3 rounded-xl bg-amberSoft border border-amberMid font-medium";
        document.getElementById("commDetail").innerHTML = commDesc[btn.dataset.stage];
      });
    });

