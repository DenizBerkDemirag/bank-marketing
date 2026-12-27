async function loadData(page = 1) {
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/dataset?page=${page}&page_size=10`,
    );

    const result = await response.json();

    // Page information and buttons
    currentPage = result.page;
    totalPages = result.total_pages;

    document.querySelector("#page-info").textContent =
      `Page ${currentPage} / ${totalPages}`;

    document.querySelector("#next-btn").disabled = currentPage >= totalPages;
    document.querySelector("#prev-btn").disabled = currentPage === 1;
    // --------------

    const tableBody = document.querySelector("#dataset-body");

    tableBody.innerHTML = "";

    result.data.forEach((row, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
                <td>${(page - 1) * 10 + index + 1}</td>
                <td>${row.age}</td>
                <td>${row.job}</td>
                <td>${row.marital}</td>
                <td>${row.education}</td>
                <td>${row.default}</td>
                <td>${row.balance}</td>
                <td>${row.housing}</td>
                <td>${row.loan}</td>
                <td>${row.contact}</td>
                <td>${row.day}</td>
                <td>${row.month}</td>
                <td>${row.campaign}</td>
                <td>${row.pdays}</td>
                <td>${row.previous}</td>
                <td>${row.poutcome}</td>
                <td>${row.y}</td>
            `;

      tableBody.appendChild(tr);
    });

    const inputTable = document.querySelector(".input-table thead tr");

    if (inputTable.children.length === 0) {
      result.columns.forEach((column) => {
        if (column === "duration") return; // Skip the 'duration' column
        if (column === "y") return; // Skip the 'y' column
        column = column.charAt(0).toUpperCase() + column.slice(1); // Capitalize the first letter
        const th = document.createElement("th");
        th.textContent = column;
        inputTable.appendChild(th);
      });
    }

    const datasetHeader = document.querySelector("#dataset-header tr");

    if (datasetHeader.children.length === 0) {
      const idHeader = document.createElement("th");
      idHeader.textContent = "ID";
      datasetHeader.appendChild(idHeader);

      result.columns.forEach((column) => {
        if (column === "duration") return; // Skip the 'duration' column
        column = column.charAt(0).toUpperCase() + column.slice(1); // Capitalize the first letter
        const th = document.createElement("th");
        th.textContent = column;
        datasetHeader.appendChild(th);
      });
    }
  } catch (error) {
    console.error("Error loading data:", error);
  }
}

loadData();

document.querySelector("#prev-btn").addEventListener("click", () => {
  if (currentPage > 1) {
    loadData(currentPage - 1);
  }
});

document.querySelector("#next-btn").addEventListener("click", () => {
  if (currentPage < totalPages) {
    loadData(currentPage + 1);
  }
});

document.querySelector("#predict-btn").addEventListener("click", async () => {
  const inputFields = document.querySelectorAll(
    ".input-table tbody input, .input-table tbody select",
  );
  const inputData = {};

  inputFields.forEach((field) => {
    inputData[field.name] =
      field.type === "number" ? Number(field.value) : field.value;
  });

  try {
    const response = await fetch(`http://127.0.0.1:8000/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(inputData),
    });

    if (!response.ok) {
      console.error("Prediction request failed:");
    }

    const result = await response.json();

    const predictionResult = document.querySelector(".prediction-result");

    predictionResult.innerHTML = ``;

    predictionResult.innerHTML = `
      <p style="font-size: 20px;">${result.result}</p>

      <p><strong>Probability:</strong> ${result.probability}</p>

      <p><strong>Threshold:</strong> ${result.threshold}</p>
      `;
  } catch (error) {
    console.error("Prediction error:", error);
    document.querySelector(".prediction-result").textContent = error.message;
  }
});
