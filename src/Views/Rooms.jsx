import React, { useMemo, useState } from "react";
import './Rooms.css';
import { useDispatch, useSelector } from "react-redux";
import { bookRoom } from "../Actions/BookingsAction";

function Rooms() {
    const dispatch = useDispatch();

    const roomsData = useSelector((state) => state.rooms?.data) || [];
    const filters = useSelector((state) => state.home?.filters) || {};
    const user = useSelector((state) => state.auth.user);
    const bookingData = useSelector(
        (state) => state.bookings?.data ?? []
    );
    const userId = user?.id;

    const [selectedRoom, setSelectedRoom] = useState(null);
    const [guestDetails, setGuestDetails] = useState([]);
    const [error, setError] = useState("");

    const filteredRooms = useMemo(() => {

        // No search yet: show every room
        if (!filters.checkin || !filters.checkout || !filters.roomType) {
            return roomsData;
        }

        const requestedCheckin = new Date(`${filters.checkin}T14:00:00`);
        const requestedCheckout = new Date(`${filters.checkout}T11:00:00`);

        const bookedRoomIds = bookingData
            .filter((booking) =>
                ["CONFIRMED", "CHECKEDIN"].includes(booking.bookingStatus)
            )
            .filter((booking) => {
                const existingCheckin = new Date(booking.check_in);
                const existingCheckout = new Date(booking.check_out);

                return (
                    existingCheckin < requestedCheckout &&
                    existingCheckout > requestedCheckin
                );
            })
            .map((booking) => Number(booking.property?.id));

        return roomsData.filter((room) =>
            room.propType?.type === filters.roomType &&
            !bookedRoomIds.includes(Number(room.id))
        );

    }, [roomsData, bookingData, filters]);

    // Validate and open guest form
    function onClickBook(property) {
        setError("");

        if (!userId) {
            return setError("Please login to book a room.");
        }

        if (!property?.id) {
            return setError("Invalid room selected.");
        }

        if (!filters.checkin || !filters.checkout) {
            return setError("Please select check-in and check-out dates.");
        }

        const checkin = new Date(filters.checkin);
        const checkout = new Date(filters.checkout);

        if (isNaN(checkin.getTime()) || isNaN(checkout.getTime())) {
            return setError("Please select valid dates.");
        }

        if (checkout <= checkin) {
            return setError("Check-out date must be after check-in date.");
        }

        const count = Number(filters.guests);

        if (!Number.isInteger(count) || count <= 0) {
            return setError("Please enter a valid guest count.");
        }

        if (!property.price || Number(property.price) <= 0) {
            return setError("Invalid room price.");
        }

        // Generate guest forms dynamically
        setGuestDetails(
            Array.from({ length: count }, () => ({
                name: "",
                number: "",
                id: ""
            }))
        );

        setSelectedRoom(property);
    }

    // Update individual guest details
    function handleGuestChange(index, field, value) {
        setGuestDetails((prev) =>
            prev.map((guest, i) =>
                i === index
                    ? { ...guest, [field]: value }
                    : guest
            )
        );
    }

    // Submit booking
    function handleConfirmBooking() {
        setError("");

        const invalidGuest = guestDetails.some(
            (guest) =>
                !guest.name.trim() ||
                !/^\d{10}$/.test(guest.number) ||
                !guest.id.trim()
        );

        if (invalidGuest) {
            return setError(
                "Enter a valid name, 10-digit mobile number and Government ID for every guest."
            );
        }

        const checkin = new Date(filters.checkin);
        const checkout = new Date(filters.checkout);

        const days = Math.round(
            (checkout - checkin) / (1000 * 60 * 60 * 24)
        );

        const data = {
            users: { id: userId },
            property: { id: selectedRoom.id },

            guests: guestDetails.map((guest) => ({
                id: guest.id.trim(),
                name: guest.name.trim(),
                number: Number(guest.number)
            })),

            check_in: `${filters.checkin}T14:00:00`,
            check_out: `${filters.checkout}T11:00:00`,
            totalAmount: days * Number(selectedRoom.price),
            bookingStatus: "CONFIRMED"
        };

        dispatch(bookRoom(data));

        setSelectedRoom(null);
        setGuestDetails([]);
    }

    return (
        <div className="container" id="rooms">

            {error && <p className="bookingError">{error}</p>}

            {filteredRooms.map((room) => (
                <SingleRoomCard
                    key={room.id}
                    data={room}
                    filters={filters}
                    onBook={onClickBook}
                />
            ))}

            {/* Guest Details Modal */}
            {selectedRoom && (
                <div className="guestModalOverlay">
                    <div className="guestModal">

                        <div className="guestModalHeader">
                            <h2>Guest Details</h2>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedRoom(null);
                                    setError("");
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <p>
                            Enter details for all {guestDetails.length} guests.
                        </p>

                        {guestDetails.map((guest, index) => (
                            <div className="guestForm" key={index}>

                                <h3>Guest {index + 1}</h3>

                                <input
                                    type="text"
                                    placeholder="Guest Name"
                                    value={guest.name}
                                    onChange={(e) =>
                                        handleGuestChange(
                                            index, "name", e.target.value
                                        )
                                    }
                                />

                                <input
                                    type="tel"
                                    placeholder="Mobile Number (10 digits)"
                                    maxLength={10}
                                    value={guest.number}
                                    onChange={(e) =>
                                        handleGuestChange(
                                            index,
                                            "number",
                                            e.target.value.replace(/\D/g, "")
                                        )
                                    }
                                />

                                <input
                                    type="text"
                                    placeholder="Government ID (Aadhaar / Passport / DL)"
                                    value={guest.id}
                                    onChange={(e) =>
                                        handleGuestChange(
                                            index, "id", e.target.value
                                        )
                                    }
                                />

                            </div>
                        ))}

                        {error && (
                            <p className="bookingError">{error}</p>
                        )}

                        <button
                            className="bookButton"
                            onClick={handleConfirmBooking}
                        >
                            Confirm Booking
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}


function SingleRoomCard({ data, filters, onBook }) {
    return (
        <div className="roomCard">

            <img
                src={`data:image/jpeg;base64,${data.image}`}
                alt={data.name}
            />

            <div className="roomDetails">

                <div className="roomHeader">
                    <div>
                        <h3 className="roomTitle">{data.name}</h3>

                        <span className="roomType">
                            {data.propType?.description}
                        </span>
                    </div>

                    <div className="roomPrice">
                        ₹{data.price}
                        <small>per night</small>
                    </div>
                </div>

                <button
                    className="bookButton"
                    disabled={!filters.roomType}
                    onClick={() => onBook(data)}
                >
                    Book Now
                </button>

            </div>
        </div>
    );
}

export default Rooms;
