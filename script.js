import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/+esm";

const imageInput = document.getElementById("imageInput");
const predictBtn = document.getElementById("predictBtn");
const originalContainer = document.getElementById("originalContainer");
const originalImg = document.getElementById("originalImg");
const resultContainer = document.getElementById("resultContainer");
const resultBox = document.getElementById("resultBox");
const errorMsg = document.getElementById("errorMsg");

let uploadedFile = null;

imageInput.addEventListener("change", (e) => {
  uploadedFile = e.target.files[0];
  errorMsg.textContent = "";
  resultContainer.style.display = "none";

  if (uploadedFile) {
    originalImg.src = URL.createObjectURL(uploadedFile);
    originalContainer.style.display = "block";
  }
});

predictBtn.addEventListener("click", async () => {
  if (!uploadedFile) {
    alert("Please upload an image first!");
    return;
  }

  predictBtn.disabled = true;
  predictBtn.textContent = "Processing...";
  errorMsg.textContent = "";

  try {
    const client = await Client.connect("Garvitpujari/Garbage-7");
    const result = await client.predict("/predict", { img: uploadedFile });

    console.log("Raw result:", result);

    // ✅ PARSING BLOCK STARTS HERE
    resultBox.innerHTML = "";

    if (result.data && result.data.length > 0) {
      const output = result.data[0];

      if (typeof output === "string") {
        resultBox.innerHTML = `<h4>${output}</h4>`;
      } else if (output.label) {
        const topLabel = document.createElement("h4");
        topLabel.textContent = `Predicted: ${output.label}`;
        resultBox.appendChild(topLabel);

        if (output.confidences) {
          const ul = document.createElement("ul");
          output.confidences.forEach((item) => {
            const li = document.createElement("li");
            li.textContent = `${item.label}: ${(item.confidence * 100).toFixed(2)}%`;
            ul.appendChild(li);
          });
          resultBox.appendChild(ul);
        }
      }
      resultContainer.style.display = "block";
    } else {
      errorMsg.textContent = "No valid response from model.";
    }
    // ✅ PARSING BLOCK ENDS HERE

  } catch (err) {
    console.error(err);
    errorMsg.textContent = "Something went wrong!";
  } finally {
    predictBtn.disabled = false;
    predictBtn.textContent = "Segregate Garbage";
  }
});
