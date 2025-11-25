//Elements
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const locationId = document.getElementById("locationId");
const runningSpan = document.getElementById("runningSpan");
const stoppedSpan = document.getElementById("stoppedSpan");
const locationIdError = document.getElementById("locationIdError");
const startDateError = document.getElementById("startDateError");
const endDateError = document.getElementById("endDateError");

const hideElement = (element) => {
    element.style.display = "none";
}
const showElement = (element) => {
    element.style.display = "";
}
const disableElement = (element) => {
    element.disabled = true;
}
const enableElement = (element) => {
    element.disabled = false;
}

const handleOnStart = () => {
    disableElement(startButton);
    enableElement(stopButton);
    hideElement(stoppedSpan);
    showElement(runningSpan);
    disableElement(locationId);
    disableElement(startDate);
    disableElement(endDate);
}
const handleOnStop = () => {
    enableElement(startButton);
    disableElement(stopButton);
    hideElement(runningSpan);
    showElement(stoppedSpan);
    enableElement(locationId);
    enableElement(startDate);
    enableElement(endDate);
}

const showDateError = (dateErrorElem, errorMessage) => {
    dateErrorElem.textContent = errorMessage;
    showElement(dateErrorElem);
}

const validateStartDate = (today, startObj) => {
    const isAfterToday = !startObj.isBefore(today, 'date');
    if (!startDate.value) {
        showDateError(startDateError, "Please enter a valid start date.");
    } else if (!isAfterToday) {
        showDateError(startDateError, "Start date must not be before today");
    } else {
        hideElement(startDateError);
    }
    return startDate.value && isAfterToday;
}

const validateEndDate = (today, endObj) => {
    const startObj = spacetime(startDate.value).startOf('day');
    const isAfterStartDate = !endObj.isBefore(startObj, 'date');
    const isAfterToday = !endObj.isBefore(today, 'date');

    if (!endDate.value) {
        showDateError(endDateError, "Please enter a valid end date.");
    } else if (!isAfterStartDate) {
        showDateError(endDateError, "End date must be after the Start Date");
    } else if (!isAfterToday) {
        showDateError(endDateError, "End date must not be before today");
    } else {
        hideElement(endDateError);
    }
    return endDate.value && isAfterToday && isAfterStartDate;
}

//Date validations
const validateDates = () => {
    const today = spacetime.now().startOf('day');
    const start = spacetime(startDate.value).startOf('day');
    const end = spacetime(endDate.value).startOf('day');
    const isStartDateValid = validateStartDate(today, start);
    const isEndDateValid = validateEndDate(today, end);
    return isStartDateValid && isEndDateValid;
}

//Error message listeners
const performOnStartValidation = () => {
    const isDateValid = validateDates();
    if (locationId.value) {
        hideElement(locationIdError);
    } else {
        showElement(locationIdError);
    }
    return locationId.value && isDateValid;
}

//Event Listeners
startButton.addEventListener("click", () => {
    performOnStartValidation();
    if (locationIdError.style.display != "none" || startDateError.style.display != "none" || endDateError.style.display != "none") {
        return;
    }
    chrome.runtime.sendMessage({
        event: "onStart",
        prefs: {
            startDate: startDate.value,
            locationId: locationId.value,
            endDate: endDate.value,
            tzData: locationId.options[locationId.selectedIndex].getAttribute("data-tz")
        }
    });
    handleOnStart();
});

stopButton.addEventListener("click", () => {
    // console.log("Stop");
    // console.log("End Date: ", endDate.value);
    chrome.runtime.sendMessage({
        event: "onStop",
        prefs: {
            endDate: endDate.value
        }
    });
    handleOnStop();
});


// Load saved values from storage
chrome.storage.local.get(["locationId", "startDate", "endDate", "locations", "isRunning"], (data) => {
    if (data.startDate) startDate.value = data.startDate;
    if (data.endDate) endDate.value = data.endDate;
    if (data.locations) {
        const locations = data.locations;
        setLocations(locations);
    }
    if (data.locationId) locationId.value = data.locationId;
    //console.log("Running Status", data.isRunning);
    if (data.isRunning) {
        handleOnStart();
    } else {
        handleOnStop();
    }
});


const setLocations = (locations) => {
    locations.forEach(location => {
        const option = document.createElement("option");
        option.value = location.id;
        option.text = location.name;
        option.setAttribute("data-tz", location.tzData);
        locationId.appendChild(option);
    });
}