// export const handleNotification = (activeAppointments) => {
//     if(activeAppointments.length>0){
//         createNotification(activeAppointments[0]);
//     }
// }

export const createNotification = (openSlot, numberOfSlots, prefs) => {
    const { tzData } = prefs;
    let message = "Found an open interview at " + openSlot.timestamp + " (" + tzData + "timezone)";
    if (numberOfSlots > 1) {
        message += " and " + (numberOfSlots - 1) + " additional open interviews";
    }
    chrome.notifications.create({
        type: "basic",
        title: "Global Entry Drop",
        message: message,
        iconUrl: "images/Wind turbine.png"
    })
}



