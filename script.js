
// ======================================
// ACCESSRIDE JAVASCRIPT
// ======================================

const bookingForm = document.getElementById("bookingForm");

const bookingList = document.getElementById("bookingList");

const formMessage = document.getElementById("formMessage");

const STORAGE_KEY = "accessride_bookings";


// ======================================
// GET BOOKINGS FROM LOCAL STORAGE
// ======================================

function getBookings() {

    try {
        const bookings = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(bookings) ? bookings : [];

    } catch (error) {
        return [];
    }

}


// ======================================
// SAVE BOOKINGS
// ======================================

function saveBookings(bookings) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    );

}


// ======================================
// SET MINIMUM TRAVEL DATE
// ======================================

const travelDate = document.getElementById("travelDate");

function setMinimumDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    travelDate.min = `${year}-${month}-${day}`;

}

setMinimumDate();


// ======================================
// SUBMIT BOOKING FORM
// ======================================

bookingForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const booking = {

        id: Date.now().toString(),

        name: document.getElementById("fullName").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        pickup: document.getElementById("pickup").value.trim(),

        destination:
            document.getElementById("destination").value.trim(),

        date: document.getElementById("travelDate").value,

        time: document.getElementById("travelTime").value,

        assistance:
            document.getElementById("assistance").value,

        requirements:
            document.getElementById("requirements").value.trim(),

        status: "Pending"

    };


    // Validate pickup and destination

    if (
        booking.pickup.toLowerCase() ===
        booking.destination.toLowerCase()
    ) {

        showMessage(
            "Pickup and destination cannot be the same.",
            "red"
        );

        return;

    }


    // Validate phone number

    if (!/^[0-9+\s()-]{7,20}$/.test(booking.phone)) {

        showMessage(
            "Please enter a valid phone number.",
            "red"
        );

        return;

    }


    // Validate travel date and time

    const selectedDate = new Date(
        `${booking.date}T${booking.time}`
    );

    if (
        isNaN(selectedDate.getTime()) ||
        selectedDate.getTime() <= Date.now()
    ) {

        showMessage(
            "Please select a future travel date and time.",
            "red"
        );

        return;

    }


    // Save booking

    try {

        const bookings = getBookings();

        bookings.push(booking);

        saveBookings(bookings);

        showMessage(
            "Your ride request has been submitted successfully!",
            "green"
        );

        bookingForm.reset();

        setMinimumDate();

        displayBookings();

    } catch (error) {

        showMessage(
            "Unable to save your request. Please try again.",
            "red"
        );

    }

});


// ======================================
// DISPLAY MESSAGE
// ======================================

function showMessage(message, color) {

    formMessage.textContent = message;

    formMessage.style.color = color;

}


// ======================================
// DISPLAY ALL BOOKINGS
// ======================================

function displayBookings() {

    const bookings = getBookings();

    bookingList.innerHTML = "";

    if (bookings.length === 0) {

        bookingList.innerHTML = `
            <div class="empty-state">
                <div>🚘</div>
                <h3>No Bookings Yet</h3>
                <p>Your ride requests will appear here.</p>
            </div>
        `;

        return;

    }


    bookings.forEach(booking => {

        const card = document.createElement("div");

        card.className = "booking-item";


        // Create booking heading

        const heading = document.createElement("h3");

        heading.textContent = "Ride Request #" + booking.id;

        card.appendChild(heading);


        // Booking details

        const details = [

            ["Passenger", booking.name],
            ["Phone", booking.phone],
            ["Pickup", booking.pickup],
            ["Destination", booking.destination],
            ["Travel Date", booking.date],
            ["Travel Time", booking.time],
            ["Assistance", booking.assistance],
            ["Additional Requirements", booking.requirements || "None"]

        ];


        details.forEach(([label, value]) => {

            const paragraph = document.createElement("p");

            const strong = document.createElement("strong");

            strong.textContent = label + ": ";

            paragraph.appendChild(strong);

            paragraph.appendChild(
                document.createTextNode(value || "")
            );

            card.appendChild(paragraph);

        });


        // Booking status

        const status = document.createElement("span");

        status.className = "booking-status";

        if (booking.status === "Cancelled") {

            status.classList.add("cancelled-status");

        }

        status.textContent = booking.status;

        card.appendChild(status);


        // Cancel booking button

        if (booking.status !== "Cancelled") {

            const cancelButton =
                document.createElement("button");

            cancelButton.className = "cancel-btn";

            cancelButton.textContent = "Cancel Booking";

            cancelButton.addEventListener("click", function() {

                cancelBooking(booking.id);

            });

            card.appendChild(cancelButton);

        }


        bookingList.appendChild(card);

    });

}


// ======================================
// CANCEL BOOKING
// ======================================

function cancelBooking(id) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) {
        return;
    }


    const bookings = getBookings();

    const booking = bookings.find(
        item => item.id === id
    );

    if (!booking) {
        alert("Booking not found.");
        return;
    }


    booking.status = "Cancelled";

    try {

        saveBookings(bookings);

        displayBookings();

        alert("Your booking has been cancelled successfully!");

    } catch (error) {

        alert("Unable to cancel booking. Please try again.");

    }

}


// ======================================
// NAVIGATION LINK HIGHLIGHT
// ======================================

const navigationLinks = document.querySelectorAll("nav a");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {
            item.classList.remove("selected");
        });

        this.classList.add("selected");

    });

});


// ======================================
// LOAD BOOKINGS WHEN PAGE OPENS
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    displayBookings();

});
