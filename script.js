// PDF.js Worker
pdfjsLib.GlobalWorkerOptions.workerSrc =
"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const { jsPDF } = window.jspdf;

// =========================
// IMAGE → PDF
// =========================
document.getElementById("imageToPdfBtn").addEventListener("click", async () => {

    const input = document.getElementById("imageInput");

    if (input.files.length === 0) {
        alert("Please select image(s).");
        return;
    }

    const pdf = new jsPDF();

    for (let i = 0; i < input.files.length; i++) {

        const file = input.files[i];

        const dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.readAsDataURL(file);
        });

        const img = new Image();

        await new Promise((resolve) => {
            img.onload = resolve;
            img.src = dataUrl;
        });

        if (i > 0) pdf.addPage();

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(
            dataUrl,
            "JPEG",
            10,
            10,
            pageWidth - 20,
            pageHeight - 20
        );
    }

    pdf.save("Converted.pdf");
});

// =========================
// PDF → IMAGE
// =========================
document.getElementById("pdfToImageBtn").addEventListener("click", async () => {

    const file = document.getElementById("pdfInput").files[0];

    if (!file) {
        alert("Please select a PDF.");
        return;
    }

    const preview = document.getElementById("imagePreview");
    preview.innerHTML = "";

    const pdf = await pdfjsLib.getDocument(URL.createObjectURL(file)).promise;

    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {

        const page = await pdf.getPage(pageNo);

        const viewport = page.getViewport({ scale: 2 });

        const canvas = document.createElement("canvas");

        const ctx = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
            canvasContext: ctx,
            viewport
        }).promise;

        const img = document.createElement("img");
        img.src = canvas.toDataURL("image/png");

        const download = document.createElement("a");
        download.href = img.src;
        download.download = `page-${pageNo}.png`;
        download.innerText = "Download";
        download.style.display = "block";
        download.style.marginTop = "8px";
        download.style.textAlign = "center";

        const box = document.createElement("div");
        box.appendChild(img);
        box.appendChild(download);

        preview.appendChild(box);
    }
});