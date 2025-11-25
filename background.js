// let data={
//     "event":"onStop/onStart",
//     "prefs":{
//         "startDate":"",
//         "endDate":"",
//         "locationId":""
//     }
// }
import fetchLocations from "./api/fetchLocations.js";
import { fetchOpenSlots } from "./api/fetchOpenSlots.js";
import { createNotification } from "./lib/createNotification.js";
const ALARM_JOB_NAME = "DROP_ALARM";

let cachedPrefs = {};
let firstAppointmentTimestamp = null;
chrome.runtime.onInstalled.addListener(details => {
    handleOnStop();
    fetchLocations();
})

chrome.runtime.onMessage.addListener(data => {
    switch (data.event) {
        case "onStart":
            handleOnStart(data);
            break;
        case "onStop":
            handleOnStop(data);
            break;
        default:
            break;
    }
});




chrome.notifications.onClicked.addListener((notificationId) => {
    // console.log("Notification clicked: ", notificationId);
    chrome.tabs.create({
        url: "https://ttp.cbp.dhs.gov/schedulerui/schedule-interview/location?lang=en&vo=true&returnUrl=ttp-external&service=up"
    })
})
chrome.alarms.onAlarm.addListener(() => {
    // console.log("Alarm Triggered");
    openSlotsJob();
})





const handleOnStart = (data) => {
    // console.log("onStart on background");
    // console.log(data.prefs);
    cachedPrefs = data.prefs;
    chrome.storage.local.set({
        startDate: data.prefs.startDate,
        locationId: data.prefs.locationId,
        endDate: data.prefs.endDate
    })

    setRunningStatus(true);

    // Check immediately (don't wait for the first alarm)
    fetchOpenSlots({
        locationId: cachedPrefs.locationId,
        startDate: cachedPrefs.startDate,
        endDate: cachedPrefs.endDate
    });

    // Then set up recurring checks every minute
    createAlarm();
}

const setRunningStatus = (isRunning) => {
    chrome.storage.local.set({ isRunning })
}

const handleOnStop = (data) => {
    // console.log("onStop on background");
    //clear cachedPrefs
    cachedPrefs = {};
    setRunningStatus(false);
    stopAlarm();
    firstAppointmentTimestamp = null;
}

const createAlarm = () => {
    chrome.alarms.get(ALARM_JOB_NAME, existingAlarm => {

        if (!existingAlarm) {
            openSlotsJob();
            chrome.alarms.create(ALARM_JOB_NAME, {
                periodInMinutes: 1
            })
        }
    })
}

const stopAlarm = () => {
    chrome.alarms.clearAll();
}


const openSlotsJob = () => {
    // If cachedPrefs is empty (service worker restarted), load from storage
    if (!cachedPrefs.locationId) {
        chrome.storage.local.get(["locationId", "startDate", "endDate", "tzData"], (data) => {
            cachedPrefs = data;
            performFetch();
        });
    } else {
        performFetch();
    }
}

const performFetch = () => {
    fetchOpenSlots({
        locationId: cachedPrefs.locationId,
        startDate: cachedPrefs.startDate,
        endDate: cachedPrefs.endDate
    })
        .then(data => handleOpenSlots(data))
        .catch(error => console.log(error))
}

const handleOpenSlots = (openSlots) => {
    if (openSlots && openSlots.length > 0 && firstAppointmentTimestamp != openSlots[0].timestamp) {
        firstAppointmentTimestamp = openSlots[0].timestamp;
        createNotification(openSlots[0], openSlots.length, cachedPrefs);
    }
}
