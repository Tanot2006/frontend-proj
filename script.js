// Global variables to store trip data
let totalPlannedBudget = 0;
let daysData = []; // Array of objects, one for each day

// Get HTML elements using document.getElementById()
const tripForm = document.getElementById("trip-form");
const destinationInput = document.getElementById("destination");
const startDateInput = document.getElementById("start-date");
const endDateInput = document.getElementById("end-date");
const budgetInput = document.getElementById("total-budget");
const formError = document.getElementById("form-error");

const overviewSection = document.getElementById("overview-section");
const itinerarySection = document.getElementById("itinerary-section");
const daysContainer = document.getElementById("days-container");

const overviewDestination = document.getElementById("overview-destination");
const overviewDates = document.getElementById("overview-dates");
const overviewDays = document.getElementById("overview-days");
const overviewBudget = document.getElementById("overview-budget");
const overviewExpenses = document.getElementById("overview-expenses");
const overviewRemaining = document.getElementById("overview-remaining");

// Listen for form submission
tripForm.addEventListener("submit", handleTripSubmit);

// Function to handle form submission and validate inputs
function handleTripSubmit(event) {
  event.preventDefault(); // Stop page from refreshing

  const destination = destinationInput.value.trim();
  const startDateValue = startDateInput.value;
  const endDateValue = endDateInput.value;
  const budgetValue = Number(budgetInput.value);

  // Check if all fields are filled
  if (destination === "" || startDateValue === "" || endDateValue === "" || budgetInput.value === "") {
    formError.textContent = "Please fill in all fields.";
    return;
  }

  // Check if budget is a positive number
  if (isNaN(budgetValue) || budgetValue <= 0) {
    formError.textContent = "Please enter a valid positive budget.";
    return;
  }

  const startDate = new Date(startDateValue);
  const endDate = new Date(endDateValue);

  // Check if start date is after end date
  if (startDate > endDate) {
    formError.textContent = "Start date cannot be after end date.";
    return;
  }

  // Clear any previous error
  formError.textContent = "";

  // Calculate total number of days (inclusive of start and end date)
  const oneDayMs = 1000 * 60 * 60 * 24;
  const diffTime = endDate - startDate;
  const totalDays = Math.round(diffTime / oneDayMs) + 1;

  // Save budget and create day objects
  totalPlannedBudget = budgetValue;
  createDaysData(startDate, totalDays);

  // Show overview and itinerary sections
  overviewSection.classList.remove("hidden");
  itinerarySection.classList.remove("hidden");

  // Update overview and render day cards
  updateOverview(destination, startDateValue, endDateValue, totalDays);
  renderDayCards();
  updateBudgetSummary();
}

// Function to create an array of day objects
function createDaysData(startDate, totalDays) {
  daysData = [];

  for (let i = 0; i < totalDays; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);

    const formattedDate = currentDate.toDateString();

    daysData.push({
      dayNumber: i + 1,
      date: formattedDate,
      places: [] // Each day starts with an empty list of places
    });
  }
}

// Function to display trip overview details
function updateOverview(destination, startDate, endDate, totalDays) {
  overviewDestination.textContent = destination;
  overviewDates.textContent = startDate + " to " + endDate;
  overviewDays.textContent = totalDays;
  overviewBudget.textContent = "₹" + totalPlannedBudget;
}

// Function to display all day cards on the page
function renderDayCards() {
  daysContainer.innerHTML = "";

  for (let i = 0; i < daysData.length; i++) {
    const day = daysData[i];

    // Create card container
    const dayCard = document.createElement("div");
    dayCard.className = "day-card";

    // Create card header
    const dayHeader = document.createElement("div");
    dayHeader.className = "day-header";
    dayHeader.innerHTML = "<h4>Day " + day.dayNumber + "</h4><span class='day-date'>" + day.date + "</span>";

    // Create form to add a place
    const placeForm = document.createElement("form");
    placeForm.className = "place-form";

    const placeInput = document.createElement("input");
    placeInput.type = "text";
    placeInput.placeholder = "Place name";
    placeInput.required = true;

    const costInput = document.createElement("input");
    costInput.type = "number";
    costInput.placeholder = "Cost (₹)";
    costInput.min = "0";
    costInput.step = "any";
    costInput.required = true;

    const addButton = document.createElement("button");
    addButton.type = "submit";
    addButton.className = "btn btn-primary";
    addButton.textContent = "Add Place";

    placeForm.appendChild(placeInput);
    placeForm.appendChild(costInput);
    placeForm.appendChild(addButton);

    // Handle adding a place to this day
    placeForm.addEventListener("submit", function (event) {
      event.preventDefault();
      addPlace(i, placeInput.value, costInput.value);
    });

    // Create list of places for this day
    const placesList = document.createElement("ul");
    placesList.className = "places-list";

    if (day.places.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-text";
      emptyMessage.textContent = "No places added yet.";
      placesList.appendChild(emptyMessage);
    } else {
      for (let j = 0; j < day.places.length; j++) {
        const place = day.places[j];

        const listItem = document.createElement("li");
        listItem.className = "place-item";

        const placeInfo = document.createElement("div");
        placeInfo.className = "place-info";
        placeInfo.innerHTML = "<span>" + place.name + "</span><span class='place-cost'>₹" + place.cost + "</span>";

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-danger";
        removeButton.textContent = "Remove";

        // Handle removing this place
        removeButton.addEventListener("click", function () {
          removePlace(i, j);
        });

        listItem.appendChild(placeInfo);
        listItem.appendChild(removeButton);
        placesList.appendChild(listItem);
      }
    }

    dayCard.appendChild(dayHeader);
    dayCard.appendChild(placeForm);
    dayCard.appendChild(placesList);

    daysContainer.appendChild(dayCard);
  }
}

// Function to add a place to a specific day
function addPlace(dayIndex, placeName, placeCost) {
  const name = placeName.trim();
  const cost = Number(placeCost);

  if (name === "" || isNaN(cost) || cost < 0) {
    return;
  }

  daysData[dayIndex].places.push({
    name: name,
    cost: cost
  });

  renderDayCards();
  updateBudgetSummary();
}

// Function to remove a place from a specific day
function removePlace(dayIndex, placeIndex) {
  daysData[dayIndex].places.splice(placeIndex, 1);

  renderDayCards();
  updateBudgetSummary();
}

// Function to calculate total expenses and remaining budget
function updateBudgetSummary() {
  let totalExpenses = 0;

  for (let i = 0; i < daysData.length; i++) {
    const places = daysData[i].places;
    for (let j = 0; j < places.length; j++) {
      totalExpenses += places[j].cost;
    }
  }

  const remainingBudget = totalPlannedBudget - totalExpenses;

  overviewExpenses.textContent = "₹" + totalExpenses;
  overviewRemaining.textContent = "₹" + remainingBudget;

  // Highlight remaining budget in red if over budget
  if (remainingBudget < 0) {
    overviewRemaining.classList.add("over-budget");
  } else {
    overviewRemaining.classList.remove("over-budget");
  }
}
