const rovers = [
 { id: "R-01", zone: "Library", status: "Online", battery: 92, temperature: 32, sonar:
120, speed: 1.2, distance: 2.4 },
 { id: "R-02", zone: "Admin Block", status: "Online", battery: 78, temperature: 35, sonar:
95, speed: 0.9, distance: 1.8 },
 { id: "R-03", zone: "R&D Block", status: "Online", battery: 65, temperature: 38, sonar:
140, speed: 1.5, distance: 3.1 },
 { id: "R-04", zone: "Hostel Gate", status: "Online", battery: 84, temperature: 33, sonar:
110, speed: 1.1, distance: 2.0 },
 { id: "R-05", zone: "Food Court", status: "Online", battery: 48, temperature: 41, sonar:
75, speed: 0.7, distance: 1.5 },
 { id: "R-06", zone: "Sports Arena", status: "Online", battery: 89, temperature: 31,
sonar: 160, speed: 1.3, distance: 2.8 }
];
//Stores the currently selected rover
//initially R-01 will select
let selectedRover = rovers[0];


// Stores historical sensor readings for the selected rover.
// These readings are used to draw the telemetry chart.
let historyData = "";


// Displays all rover information inside the fleet table.
// Also supports searching and selecting individual rovers.
function renderFleet(){

    // Finds the table body where rover information is displayed.
   const body = document.getElementById("fleet-body");

   // Gets the search text and converts it to lowercase.

   const search = document.getElementById("rover-search").toLowerCase();

   // Stops execution if the table body does not exist.

    if(!body) return;

    // Clears the previous table contents.

    body.innerHTML = "";

    // Filters rovers using their ID or zone name.
 // Only matching rover

 rovers.filter(rover =>
    rover.id.toLowerCase().includes(search) || rover.zone.toLowerCase().includes(search)
 ).forEach( rover =>{

    // Creates a new table row for each rover.

    const row = document.getElementById("tr");

    if(rover.id === selectedRover.id){
        row.classList.add("selected-rover");
    }

    row.innerHTML = `
         <td>${rover.id}</td>
         <td>${rover.zone}</td>
         <td>${rover.status}</td>
         <td>${rover.battery.toFixed(0)} % </td>
         <td>${rover.temperature.toFixed(1)} 0C </td>
         <td>${rover.sonar.toFixed(0)} m </td>
         <td>${rover.speed.toFixed(1)} m/s </td>
    `;

  // Adds a click event to each rover row.
 // When clicked, that rover becomes the selected rover.
 row.addEventListener("click", ()=> {

    // Updates the selected rover.
  selectedRover = rover;

  // Refreshes the fleet table to highlight the selection.

  renderFleet();

 });
 // Adds the completed row to the fleet table.
body.appendChild(row);

 });
}

function updateClock(){
    const clock = document.getElementById("clock");

    if(clock) clock.textContent = new Date().toLocaleTimeString();

}
updateClock();
setInterval(updateClock,1000);
function updateDashboard(){
    const online = rover.filter(rover.status === "Online").length;
    const averagebattery = rover.reduce((sum, rover) => sum + rover.battery,0);
    const distance = rover.reduce((sum,rover) => sum + rover.distance,0);
    
}