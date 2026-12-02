
/* ==========================================
   SMARTPACK - ALGORITHM EXPLORER
   Four Knapsack Algorithms
========================================== */

let selectedAlgorithm = "brute";

// Maximum limits to keep calculations manageable
const MAX_ITEMS = 20;
const MAX_CAPACITY = 5000;


// ==========================================
// 1. DISPLAY ERROR MESSAGES
// ==========================================

function showError(message) {
    const errorBox = document.getElementById("errorMessage");

    errorBox.textContent = message;
    errorBox.style.display = "block";
}

function clearError() {
    const errorBox = document.getElementById("errorMessage");

    errorBox.textContent = "";
    errorBox.style.display = "none";
}


// ==========================================
// 2. ADD NEW ITEMS
// ==========================================

document.getElementById("addItemBtn").addEventListener("click", function () {

    clearError();

    const tbody = document.getElementById("itemRows");

    if (tbody.children.length >= MAX_ITEMS) {
        showError("You can enter a maximum of 20 items.");
        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>
            <input type="text"
                class="item-name"
                placeholder="Item name">
        </td>

        <td>
            <input type="number"
                class="item-weight"
                min="1"
                step="1"
                placeholder="Weight">
        </td>

        <td>
            <input type="number"
                class="item-value"
                min="1"
                step="1"
                placeholder="Value">
        </td>

        <td>
            <button type="button"
                class="remove-btn"
                onclick="removeItem(this)">
                Remove
            </button>
        </td>
    `;

    tbody.appendChild(row);
});


// ==========================================
// 3. REMOVE ITEMS
// ==========================================

function removeItem(button) {

    const tbody = document.getElementById("itemRows");

    if (tbody.children.length <= 1) {
        showError("At least one item is required.");
        return;
    }

    button.closest("tr").remove();

    clearError();
}

// Make removeItem accessible to HTML buttons
window.removeItem = removeItem;


// ==========================================
// 4. VALIDATE USER INPUT
// ==========================================

function getUserInput() {

    const capacity = Number(
        document.getElementById("capacity").value
    );

    if (
        !Number.isSafeInteger(capacity) ||
        capacity <= 0 ||
        capacity > MAX_CAPACITY
    ) {
        throw new Error(
            "Bag capacity must be a positive whole number between 1 and 5000 kg."
        );
    }

    const rows = document.querySelectorAll("#itemRows tr");

    if (rows.length === 0) {
        throw new Error("Please enter at least one item.");
    }

    if (rows.length > MAX_ITEMS) {
        throw new Error("Maximum 20 items are allowed.");
    }

    const items = [];

    rows.forEach((row, index) => {

        const name = row.querySelector(".item-name").value.trim();

        const weight = Number(
            row.querySelector(".item-weight").value
        );

        const value = Number(
            row.querySelector(".item-value").value
        );

        if (name === "") {
            throw new Error(
                "Please enter the name of item " + (index + 1) + "."
            );
        }

        if (
            !Number.isSafeInteger(weight) ||
            weight <= 0
        ) {
            throw new Error(
                "Enter a positive whole-number weight for " + name + "."
            );
        }

        if (
            !Number.isSafeInteger(value) ||
            value <= 0
        ) {
            throw new Error(
                "Enter a positive whole-number value for " + name + "."
            );
        }

        items.push({
            name: name,
            weight: weight,
            value: value,
            index: index
        });

    });

    return {
        capacity: capacity,
        items: items
    };
}


// ==========================================
// 5. ALGORITHM 1 - BRUTE FORCE
// ==========================================

function bruteForce(items, capacity) {

    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    function solve(index, currentWeight, currentValue, chosen) {

        // Base case: all items have been considered
        if (index === items.length) {

            if (currentValue > bestValue) {

                bestValue = currentValue;
                bestWeight = currentWeight;
                bestItems = [...chosen];

            }

            return;
        }

        // Choice 1: Include the current item
        if (
            currentWeight + items[index].weight <= capacity
        ) {

            chosen.push(items[index]);

            solve(
                index + 1,
                currentWeight + items[index].weight,
                currentValue + items[index].value,
                chosen
            );

            chosen.pop();
        }

        // Choice 2: Exclude the current item
        solve(
            index + 1,
            currentWeight,
            currentValue,
            chosen
        );
    }

    solve(0, 0, 0, []);

    return {
        value: bestValue,
        weight: bestWeight,
        items: bestItems,
        complexity: "O(2^n)",
        steps: [
            "Start with an empty bag and zero total value.",
            "Consider the first item.",
            "Try including the item if it fits within the capacity.",
            "Try excluding the item as another possibility.",
            "Repeat these choices for every item.",
            "Compare all valid combinations.",
            "Return the combination with the highest total value."
        ]
    };
}


// ==========================================
// 6. ALGORITHM 2 - GREEDY
// ==========================================

function greedy(items, capacity) {

    // Calculate value-to-weight ratio
    const sortedItems = [...items].sort((a, b) => {

        const ratioA = a.value / a.weight;
        const ratioB = b.value / b.weight;

        if (ratioB !== ratioA) {
            return ratioB - ratioA;
        }

        return b.value - a.value;
    });

    let totalWeight = 0;
    let totalValue = 0;

    const selectedItems = [];

    // Select items with highest ratio first
    for (const item of sortedItems) {

        if (totalWeight + item.weight <= capacity) {

            selectedItems.push(item);

            totalWeight += item.weight;
            totalValue += item.value;
        }
    }

    return {
        value: totalValue,
        weight: totalWeight,
        items: selectedItems,
        complexity: "O(n log n)",
        steps: [
            "Calculate the value-to-weight ratio of every item.",
            "Sort items in descending order of their ratios.",
            "Start with an empty bag.",
            "Select the item with the highest ratio if it fits.",
            "Continue checking the remaining items.",
            "Skip an item if it exceeds the remaining capacity.",
            "Return the selected items and their total value."
        ]
    };
}


// ==========================================
// 7. ALGORITHM 3 - DYNAMIC PROGRAMMING
// ==========================================

function dynamicProgramming(items, capacity) {

    const n = items.length;

    // Create DP table
    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    // Fill the DP table
    for (let i = 1; i <= n; i++) {

        const item = items[i - 1];

        for (let w = 0; w <= capacity; w++) {

            // Item cannot fit
            if (item.weight > w) {

                dp[i][w] = dp[i - 1][w];

            } else {

                // Compare including and excluding the item
                const exclude = dp[i - 1][w];

                const include =
                    item.value +
                    dp[i - 1][w - item.weight];

                dp[i][w] = Math.max(include, exclude);
            }
        }
    }

    // Reconstruct selected items
    let remainingCapacity = capacity;

    const selectedItems = [];

    for (let i = n; i > 0; i--) {

        if (
            dp[i][remainingCapacity] !==
            dp[i - 1][remainingCapacity]
        ) {

            const item = items[i - 1];

            selectedItems.push(item);

            remainingCapacity -= item.weight;
        }
    }

    selectedItems.reverse();

    const totalWeight = selectedItems.reduce(
        (sum, item) => sum + item.weight, 0
    );

    return {
        value: dp[n][capacity],
        weight: totalWeight,
        items: selectedItems,
        complexity: "O(n × W)",
        steps: [
            "Create a table to store the best possible values.",
            "Start with zero items and zero capacity.",
            "Consider each item one by one.",
            "If an item cannot fit, keep the previous result.",
            "If it fits, compare including and excluding the item.",
            "Store the maximum value in the table.",
            "Trace backwards through the table to identify selected items.",
            "Return the optimal combination."
        ]
    };
}


// ==========================================
// 8. ALGORITHM 4 - BACKTRACKING
// ==========================================

function backtracking(items, capacity) {

    // Sort by value-to-weight ratio
    const sortedItems = [...items].sort((a, b) => {

        return (b.value / b.weight) -
               (a.value / a.weight);
    });

    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    // Calculate an optimistic fractional upper bound
    function calculateBound(index, currentWeight, currentValue) {

        if (currentWeight > capacity) {
            return 0;
        }

        let bound = currentValue;
        let remaining = capacity - currentWeight;

        for (let i = index; i < sortedItems.length; i++) {

            const item = sortedItems[i];

            if (item.weight <= remaining) {

                bound += item.value;
                remaining -= item.weight;

            } else {

                // Fractional part gives an upper bound
                bound +=
                    (item.value / item.weight) * remaining;

                break;
            }
        }

        return bound;
    }

    function search(index, currentWeight, currentValue, chosen) {

        // Stop if capacity is exceeded
        if (currentWeight > capacity) {
            return;
        }

        // Update the best solution
        if (currentValue > bestValue) {

            bestValue = currentValue;
            bestWeight = currentWeight;
            bestItems = [...chosen];
        }

        // All items have been considered
        if (index === sortedItems.length) {
            return;
        }

        // Prune branches that cannot improve the answer
        const bound = calculateBound(
            index,
            currentWeight,
            currentValue
        );

        if (bound <= bestValue) {
            return;
        }

        const item = sortedItems[index];

        // Choice 1: Include current item
        if (currentWeight + item.weight <= capacity) {

            chosen.push(item);

            search(
                index + 1,
                currentWeight + item.weight,
                currentValue + item.value,
                chosen
            );

            chosen.pop();
        }

        // Choice 2: Exclude current item
        search(
            index + 1,
            currentWeight,
            currentValue,
            chosen
        );
    }

    search(0, 0, 0, []);

    return {
        value: bestValue,
        weight: bestWeight,
        items: bestItems,
        complexity: "O(n × 2^n) worst case",
        steps: [
            "Sort items by value-to-weight ratio.",
            "Start with an empty bag.",
            "Choose whether to include or exclude the current item.",
            "Check that the selected items do not exceed capacity.",
            "Calculate an optimistic upper bound for the remaining items.",
            "Prune a branch if it cannot improve the best solution.",
            "Continue exploring the promising branches.",
            "Return the best valid combination found."
        ]
    };
}


// ==========================================
// 9. DISPLAY RESULTS
// ==========================================

function displayResults(result, algorithmName) {

    document.getElementById("resultIntro").textContent =
        algorithmName + " completed successfully!";

    const selectedNames = result.items.length > 0
        ? result.items.map(item => item.name).join(", ")
        : "No items selected";

    document.getElementById("selectedItems").textContent =
        selectedNames;

    document.getElementById("totalWeight").textContent =
        result.weight + " kg";

    document.getElementById("totalValue").textContent =
        result.value;

    document.getElementById("timeComplexity").textContent =
        result.complexity;

    const stepsList = document.getElementById("stepsList");

    stepsList.innerHTML = "";

    result.steps.forEach(step => {

        const li = document.createElement("li");

        li.textContent = step;

        stepsList.appendChild(li);
    });

    document.getElementById("results").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// 10. SELECT AN ALGORITHM
// ==========================================

const algorithmButtons = document.querySelectorAll(
    ".algorithm-btn"
);

algorithmButtons.forEach(button => {

    button.addEventListener("click", function () {

        algorithmButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedAlgorithm = this.dataset.algorithm;

        clearError();
    });
});


// ==========================================
// 11. RUN SELECTED ALGORITHM
// ==========================================

document.getElementById("runBtn").addEventListener(
    "click",
    function () {

        clearError();

        try {

            const input = getUserInput();

            const items = input.items;
            const capacity = input.capacity;

            let result;
            let algorithmName;

            switch (selectedAlgorithm) {

                case "brute":

                    result = bruteForce(items, capacity);
                    algorithmName = "Brute Force";
                    break;

                case "greedy":

                    result = greedy(items, capacity);
                    algorithmName = "Greedy Algorithm";
                    break;

                case "dp":

                    result = dynamicProgramming(items, capacity);
                    algorithmName = "Dynamic Programming";
                    break;

                case "backtracking":

                    result = backtracking(items, capacity);
                    algorithmName = "Backtracking";
                    break;

                default:

                    throw new Error("Please select a valid algorithm.");
            }

            displayResults(result, algorithmName);

        } catch (error) {

            showError(error.message);

        }
    }
);

console.log("SmartPack JavaScript loaded successfully!");
