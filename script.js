
// Get HTML elements
const headInput = document.getElementById("head");
const requestsInput = document.getElementById("requests");
const diskSizeInput = document.getElementById("diskSize");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

const statusDiv = document.getElementById("status");
const sequenceDiv = document.getElementById("sequence");
const tableDiv = document.getElementById("movementTable");
const totalDiv = document.getElementById("totalMovement");
const averageDiv = document.getElementById("averageMovement");
const comparisonDiv = document.getElementById("comparison");
const visualizationDiv = document.getElementById("visualization");
const explanationDiv = document.getElementById("explanation");

let animationTimer = null;


// Start Simulation
startBtn.addEventListener("click", function () {

    // Stop previous animation
    if (animationTimer !== null) {
        clearInterval(animationTimer);
        animationTimer = null;
    }

    // Clear previous results
    sequenceDiv.innerHTML = "";
    tableDiv.innerHTML = "";
    totalDiv.innerHTML = "";
    averageDiv.innerHTML = "";
    comparisonDiv.innerHTML = "";
    visualizationDiv.innerHTML = "";
    explanationDiv.innerHTML = "";

    // Get input values
    const head = Number(headInput.value);
    const diskSize = Number(diskSizeInput.value);

    const rawRequests = requestsInput.value.trim();

    // Check empty fields
    if (
        headInput.value.trim() === "" ||
        rawRequests === "" ||
        diskSizeInput.value.trim() === ""
    ) {
        alert("Please fill all the input fields.");
        return;
    }

    // Split requests using commas
    const requestValues = rawRequests.split(",").map(
        value => value.trim()
    );

    // Check empty request values
    if (requestValues.some(value => value === "")) {
        alert("Please enter valid cylinder numbers separated by commas.");
        return;
    }

    // Convert requests into numbers
    const requests = requestValues.map(Number);

    // Validate head and disk size
    if (
        !Number.isInteger(head) ||
        !Number.isInteger(diskSize) ||
        diskSize <= 0 ||
        head < 0 ||
        head >= diskSize
    ) {
        alert("Enter a valid head position and disk size.");
        return;
    }

    // Validate disk requests
    if (
        requests.some(value => !Number.isInteger(value)) ||
        requests.some(value => value < 0 || value >= diskSize)
    ) {
        alert("Enter valid cylinder numbers separated by commas.");
        return;
    }


    // SSTF Algorithm
    let currentHead = head;

    let pendingRequests = [...requests];

    let sequence = [head];

    let totalMovement = 0;

    let movements = [];


    // Repeat until all requests are completed
    while (pendingRequests.length > 0) {

        let nearestIndex = 0;

        let shortestDistance = Math.abs(
            pendingRequests[0] - currentHead
        );

        // Find the nearest request
        for (let i = 1; i < pendingRequests.length; i++) {

            let distance = Math.abs(
                pendingRequests[i] - currentHead
            );

            if (distance < shortestDistance) {

                shortestDistance = distance;

                nearestIndex = i;
            }
        }

        // Select nearest request
        let nextRequest = pendingRequests[nearestIndex];

        // Calculate head movement
        let movement = Math.abs(
            nextRequest - currentHead
        );

        totalMovement += movement;

        // Store movement details
        movements.push({
            from: currentHead,
            to: nextRequest,
            distance: movement
        });

        // Update current head position
        currentHead = nextRequest;

        sequence.push(currentHead);

        // Remove completed request
        pendingRequests.splice(nearestIndex, 1);
    }


    // Display status
    statusDiv.textContent =
        "Simulation completed successfully!";


    // Display seek sequence
    sequenceDiv.innerHTML =
        "<h3>Seek Sequence</h3>" +
        sequence.join(" → ");


    // Display movement table
    let tableHTML = `
        <h3>Head Movement Details</h3>

        <table>

            <tr>
                <th>Step</th>
                <th>From</th>
                <th>To</th>
                <th>Movement</th>
            </tr>
    `;

    movements.forEach((item, index) => {

        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.from}</td>
                <td>${item.to}</td>
                <td>${item.distance}</td>
            </tr>
        `;

    });

    tableHTML += "</table>";

    tableDiv.innerHTML = tableHTML;


    // Display total movement
    totalDiv.textContent =
        "Total Head Movement: " +
        totalMovement +
        " cylinders";


    // Calculate average movement
    const averageMovement =
        totalMovement / requests.length;

    averageDiv.textContent =
        "Average Head Movement: " +
        averageMovement.toFixed(2) +
        " cylinders";


    // Calculate FCFS head movement
    let fcfsHead = head;

    let fcfsMovement = 0;

    requests.forEach(request => {

        fcfsMovement += Math.abs(
            request - fcfsHead
        );

        fcfsHead = request;

    });


    // Compare FCFS and SSTF
    comparisonDiv.innerHTML = `

        <h3>FCFS vs SSTF Comparison</h3>

        <table>

            <tr>
                <th>Algorithm</th>
                <th>Total Head Movement</th>
            </tr>

            <tr>
                <td>FCFS</td>
                <td>${fcfsMovement} cylinders</td>
            </tr>

            <tr>
                <td>SSTF</td>
                <td>${totalMovement} cylinders</td>
            </tr>

        </table>
    `;


    // Display step-by-step explanation
    let explanationHTML = `
        <h3>Step-by-Step Explanation</h3>

        <div class="explanation-step">
            Initial head position: ${head}
        </div>
    `;

    movements.forEach((item, index) => {

        explanationHTML += `
            <div class="explanation-step">
                Step ${index + 1}:
                Move from cylinder ${item.from}
                to cylinder ${item.to}.
                Movement = |${item.to} - ${item.from}|
                = ${item.distance} cylinders.
            </div>
        `;

    });

    explanationDiv.innerHTML = explanationHTML;


    // Create disk visualization
    visualizationDiv.innerHTML = `

        <h3>Disk Head Movement Animation</h3>

        <div class="disk-track-container">

            <div class="disk-track" id="diskTrack">

                <div class="disk-head-marker" id="headMarker">

                    <span class="disk-head-label" id="headLabel">
                        ${head}
                    </span>

                </div>

            </div>

            <div class="disk-endpoints">
                <span>0</span>
                <span>${diskSize - 1}</span>
            </div>

        </div>

        <div class="disk-legend">

            <div class="legend-item">
                <span class="legend-dot pending"></span>
                Pending Request
            </div>

            <div class="legend-item">
                <span class="legend-dot completed"></span>
                Completed Request
            </div>

            <div class="legend-item">
                <span class="legend-dot current"></span>
                Current Head
            </div>

        </div>

        <div class="animation-info" id="animationInfo">
            Starting at cylinder ${head}
        </div>

        <div class="disk-step" id="diskStep">
            Step 0 of ${movements.length}
        </div>
    `;


    // Get visualization elements
    const track = document.getElementById("diskTrack");

    const marker = document.getElementById("headMarker");

    const label = document.getElementById("headLabel");

    const info = document.getElementById("animationInfo");

    const stepInfo = document.getElementById("diskStep");


    // Add request markers
    requests.forEach(request => {

        const requestMarker = document.createElement("div");

        requestMarker.className = "request-marker";

        requestMarker.dataset.position = request;

        const percentage = diskSize === 1
            ? 0
            : (request / (diskSize - 1)) * 100;

        requestMarker.style.left = percentage + "%";

        requestMarker.innerHTML = `
            <span class="request-marker-label">
                ${request}
            </span>
        `;

        track.appendChild(requestMarker);

    });


    // Function to move disk head
    function updateHead(position, step) {

        const percentage = diskSize === 1
            ? 0
            : (position / (diskSize - 1)) * 100;

        marker.style.left = percentage + "%";

        label.textContent = position;

        info.textContent =
            "Disk head is now at cylinder " + position;

        stepInfo.textContent =
            "Step " + step + " of " + movements.length;

    }


    // Set initial head position
    updateHead(head, 0);


    // Animate disk head
    let currentStep = 0;

    animationTimer = setInterval(() => {

        currentStep++;

        // Stop animation after all requests
        if (currentStep > movements.length) {

            clearInterval(animationTimer);

            animationTimer = null;

            info.textContent = "Simulation completed!";

            return;
        }

        // Get next head position
        const position = sequence[currentStep];

        updateHead(position, currentStep);


        // Find matching pending request marker
        const matchingMarker = Array.from(

            track.querySelectorAll(
                ".request-marker:not(.completed)"
            )

        ).find(item =>

            Number(item.dataset.position) === position

        );


        // Mark request as completed
        if (matchingMarker) {

            matchingMarker.classList.add("completed");

        }

    }, 1000);

});


// Reset Simulation
resetBtn.addEventListener("click", function () {

    // Stop animation
    if (animationTimer !== null) {

        clearInterval(animationTimer);

        animationTimer = null;

    }

    // Clear input fields
    headInput.value = "";

    requestsInput.value = "";

    diskSizeInput.value = "";


    // Reset status
    statusDiv.textContent =
        "Enter the values and start the simulation.";


    // Clear all results
    sequenceDiv.innerHTML = "";

    tableDiv.innerHTML = "";

    totalDiv.innerHTML = "";

    averageDiv.innerHTML = "";

    comparisonDiv.innerHTML = "";

    visualizationDiv.innerHTML = "";

    explanationDiv.innerHTML = "";

});
