
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "primeicons/primeicons.css";
import "./Bookings.css";

import {
    getBookingByUserId,
    cancelBooking,
    checkInBooking,
    checkOutBooking
} from "../Actions/BookingsAction";

function Bookings() {
    const dispatch = useDispatch();

    const bookingData = useSelector(
        (state) => state.bookings?.data ?? []
    );

    const user = useSelector((state) => state.auth.user);
    const userId = user?.id;

    const [sortOrder, setSortOrder] = useState("newest");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [guestSearch, setGuestSearch] = useState("");
    const [expandedBookings, setExpandedBookings] = useState([]);
    const [editingBooking, setEditingBooking] = useState(null);

    // Fetch bookings when the user is available
    useEffect(() => {
        if (userId != null) {
            dispatch(getBookingByUserId({ userId }));
        }
    }, [dispatch, userId]);

    function toggleGuestDetails(bookingId) {
        setExpandedBookings((prev) =>
            prev.includes(bookingId)
                ? prev.filter((id) => id !== bookingId)
                : [...prev, bookingId]
        );
    }

    // Handle booking status changes
    function handleStatusChange(bookingId, status) {
        setEditingBooking(null);

        switch (status) {
            case "CANCELLED":
                dispatch(cancelBooking(bookingId, userId));
                break;

            case "CHECKEDIN":
                dispatch(checkInBooking(bookingId, userId));
                break;

            case "COMPLETED":
                dispatch(checkOutBooking(bookingId, userId));
                break;

            default:
                break;
        }
    }

    const filteredBookings = bookingData
        .filter((booking) => {
            const matchesUser =
                String(booking.users?.id) === String(userId);

            const matchesStatus =
                statusFilter === "ALL" ||
                booking.bookingStatus === statusFilter;

            const guests = Array.isArray(booking.guests)
                ? booking.guests
                : [];

            const search = guestSearch.trim().toLowerCase();

            const matchesGuest =
                !search ||
                guests.some((guest) =>
                    guest.name?.toLowerCase().includes(search) ||
                    guest.id?.toLowerCase().includes(search)
                );

            return matchesUser && matchesStatus && matchesGuest;
        })
        .sort((a, b) => {
            const dateA = new Date(a.check_in);
            const dateB = new Date(b.check_in);

            return sortOrder === "newest"
                ? dateB - dateA
                : dateA - dateB;
        });

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatAmount = (amount) =>
        Number(amount ?? 0).toLocaleString("en-IN");

    return (
        <div className="bookings-page" id="bookings">

            {/* Page Header */}
            <div className="bookings-heading">
                <div>
                    <h1>My Bookings</h1>
                    <p>Manage your reservations and booking details.</p>
                </div>

                <span className="booking-count">
                    {filteredBookings.length} Bookings
                </span>
            </div>

            {/* Filters */}
            <div className="booking-filters">

                <div className="filter-group">
                    <label>Sort by date</label>
                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </select>
                </div>

                <div className="filter-group">
                    <label>Booking status</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All statuses</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="CHECKEDIN">Checked In</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </div>

                <div className="filter-group">
                    <label>Search guest</label>
                    <input
                        type="text"
                        placeholder="Guest name or Government ID"
                        value={guestSearch}
                        onChange={(e) => setGuestSearch(e.target.value)}
                    />
                </div>

            </div>

            {/* Booking List */}
            {filteredBookings.length === 0 ? (
                <div className="no-bookings">
                    <i className="pi pi-calendar-times"></i>
                    <h2>No bookings found</h2>
                    <p>Your reservations will appear here.</p>
                </div>
            ) : (
                <div className="bookings-list">

                    {filteredBookings.map((booking) => {
                        const property = booking.property ?? {};

                        const guests = Array.isArray(booking.guests)
                            ? booking.guests
                            : [];

                        const isExpanded =
                            expandedBookings.includes(booking.id);

                        const isEditing =
                            editingBooking === booking.id;

                        const imageSrc = property.image
                            ? property.image.startsWith("data:")
                                ? property.image
                                : `data:image/jpeg;base64,${property.image}`
                            : null;

                        return (
                            <div className="booking-card" key={booking.id}>

                                {/* Booking Header */}
                                <div className="booking-card-top">
                                    <div>
                                        <span className="booking-label">
                                            BOOKING #{booking.id}
                                        </span>

                                        <h2>Room {property.name ?? "N/A"}</h2>

                                        <p className="room-type">
                                            {property.propType?.description ?? "Room"}
                                        </p>
                                    </div>
                                </div>

                                {/* Booking Information */}
                                <div className="booking-card-content">

                                    {imageSrc && (
                                        <img
                                            className="booking-image"
                                            src={imageSrc}
                                            alt={`Room ${property.name}`}
                                        />
                                    )}

                                    <div className="booking-details">

                                        <div className="booking-detail">
                                            <i className="pi pi-calendar-plus"></i>
                                            <div>
                                                <span>Check-in</span>
                                                <strong>
                                                    {formatDate(booking.check_in)}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="booking-detail">
                                            <i className="pi pi-calendar-minus"></i>
                                            <div>
                                                <span>Check-out</span>
                                                <strong>
                                                    {formatDate(booking.check_out)}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="booking-detail">
                                            <i className="pi pi-wallet"></i>
                                            <div>
                                                <span>Total amount</span>
                                                <strong>
                                                    ₹{formatAmount(booking.totalAmount)}
                                                </strong>
                                            </div>
                                        </div>

                                    </div>
                                </div>

                                {/* Expand Guest Details */}
                                <div className="guest-expand-section">

                                    <button
                                        type="button"
                                        className="guest-expand-button"
                                        onClick={() => toggleGuestDetails(booking.id)}
                                        aria-expanded={isExpanded}
                                    >
                                        <span className="guest-expand-left">
                                            <i className="pi pi-users"></i>
                                            <strong>Guest Details</strong>
                                            <span className="guest-count">
                                                {guests.length}
                                            </span>
                                        </span>

                                        <span className="guest-expand-right">
                                            {isExpanded ? "Hide Guests" : "View Guests"}
                                            <i className={`pi ${isExpanded ? "pi-chevron-up" : "pi-chevron-down"}`}></i>
                                        </span>
                                    </button>

                                    {isExpanded && (
                                        <div className="guest-list">
                                            {guests.length > 0 ? (
                                                guests.map((guest, index) => (
                                                    <div
                                                        className="guest-item"
                                                        key={guest.id}
                                                    >
                                                        <div className="guest-item-heading">
                                                            <span>GUEST {index + 1}</span>
                                                            <strong>{guest.name}</strong>
                                                        </div>

                                                        <div className="guest-info">
                                                            <i className="pi pi-phone"></i>
                                                            <span>{guest.number}</span>
                                                        </div>

                                                        <div className="guest-info">
                                                            <i className="pi pi-id-card"></i>
                                                            <span>{guest.id}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="no-guest-details">
                                                    No guest details available.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                </div>

                                {/* Booking Footer */}
                                <div className="booking-card-footer">

                                    <span
                                        className={`booking-status ${(booking.bookingStatus ?? "UNKNOWN").toLowerCase()}`}
                                    >
                                        {(booking.bookingStatus ?? "UNKNOWN").replaceAll("_", " ")}
                                    </span>

                                    <span className="booking-room-price">
                                        ₹{formatAmount(property.price)} / night
                                    </span>

                                    {/* Edit Booking */}
                                    {["CONFIRMED", "CHECKEDIN"].includes(booking.bookingStatus) && (
                                        <div className="booking-edit">
                                            <button
                                                type="button"
                                                className="editBookingButton"
                                                onClick={() =>
                                                    setEditingBooking(isEditing ? null : booking.id)
                                                }
                                            >
                                                <i className="pi pi-pencil"></i>
                                                Edit
                                                <i className={`pi ${isEditing ? "pi-chevron-up" : "pi-chevron-down"}`}></i>
                                            </button>

                                            {isEditing && (
                                                <div className="booking-status-dropdown">
                                                    {booking.bookingStatus === "CONFIRMED" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleStatusChange(booking.id, "CHECKEDIN")}
                                                            >
                                                                <i className="pi pi-sign-in"></i>
                                                                Check In
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="cancel-option"
                                                                onClick={() => handleStatusChange(booking.id, "CANCELLED")}
                                                            >
                                                                <i className="pi pi-times-circle"></i>
                                                                Cancel Booking
                                                            </button>
                                                        </>
                                                    )}

                                                    {booking.bookingStatus === "CHECKEDIN" && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStatusChange(booking.id, "COMPLETED")}
                                                        >
                                                            <i className="pi pi-sign-out"></i>
                                                            Check Out
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                </div>

                            </div>
                        );
                    })}

                </div>
            )}
        </div>
    );
}

export default Bookings;
