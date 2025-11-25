const LOCATION_ENDPOINT = "https://ttp.cbp.dhs.gov/schedulerapi/locations/?temporary=false&inviteOnly=false&operational=true&serviceName=Global+Entry";

export default function fetchLocations() {
    fetch(LOCATION_ENDPOINT)
        .then(response => response.json())
        .then(data => {

            const filteredLocations = data.map(location => ({
                "id": location.id,
                "name": location.name,
                "shortName": location.shortName,
                "tzData": location.tzData
            }))
            filteredLocations.sort((a, b) => a.name.localeCompare(b.name));
            chrome.storage.local.set({ locations: filteredLocations })
        })
        .catch(error => console.log(error))
}