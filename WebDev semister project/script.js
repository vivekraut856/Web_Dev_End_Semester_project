


const bookingForm = document.getElementById("bookingForm");

const bookingList = document.getElementById("bookingList");

const formMessage = document.getElementById("formMessage");

const STORAGE_KEY = "accessride_bookings";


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

function saveBookings(bookings) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    );

}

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

    if (!/^[0-9+\s()-]{7,20}$/.test(booking.phone)) {

        showMessage(
            "Please enter a valid phone number.",
            "red"
        );

        return;

    }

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

function showMessage(message, color) {

    formMessage.textContent = message;

    formMessage.style.color = color;

}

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

        const heading = document.createElement("h3");

        heading.textContent = "Ride Request #" + booking.id;

        card.appendChild(heading);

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

        const status = document.createElement("span");

        status.className = "booking-status";

        if (booking.status === "Cancelled") {

            status.classList.add("cancelled-status");

        }

        status.textContent = booking.status;

        card.appendChild(status);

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


const navigationLinks = document.querySelectorAll("nav a");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {
            item.classList.remove("selected");
        });

        this.classList.add("selected");

    });

});

document.addEventListener("DOMContentLoaded", function() {

    displayBookings();

});
