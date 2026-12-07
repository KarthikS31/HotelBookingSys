import { setBookings } from "../Reducers/BookingsReducer"
import { showPopup } from "../Reducers/PopupReducer"
import { clearRoomFilters } from "../Reducers/HomeReducer"
import { apiCall } from "./api"



export const bookRoom = (data) => async (dispatch) => {
    const onSuccess = (data) => {
        dispatch(showPopup({type:"success",message:"Booking confirmed"}));
        dispatch(clearRoomFilters());
    }
    const onFailure = () => {
        dispatch(showPopup({type:"error",message:"Something went wrong, please check logs!"}));

    }
    await apiCall("/booking", "POST", data, undefined, onSuccess, onFailure);
}

export const getBookingByUserId = (userid) => async (dispatch) => {
    const onSuccess = (data) => {
        dispatch(setBookings({data}));
    }
    const onFailure = () => {

    }
    
    let params=paramBuilder(userid);
    await apiCall(`/booking?${params}`, "GET", undefined, undefined, onSuccess, onFailure);
}

export const paramBuilder = (params) => {
    return Object.entries(params)
        .map(([key, value]) => `${key}=${value}`)
        .join("&");
};

export const cancelBooking = (bookingId, userId) => async (dispatch) => {
    const onSuccess = () => {
        dispatch(showPopup({
            type: "success",
            message: "Booking cancelled successfully"
        }));
        dispatch(getBookingByUserId({ userId }));
    };

    const onFailure = () => {
        dispatch(showPopup({
            type: "error",
            message: "Unable to cancel booking"
        }));
    };

    await apiCall(
        `/booking/cancel?bookingId=${bookingId}`,
        "PUT",
        undefined,
        undefined,
        onSuccess,
        onFailure
    );
};

export const checkInBooking = (bookingId, userId) => async (dispatch) => {
    const onSuccess = () => {
        dispatch(showPopup({
            type: "success",
            message: "Check-in successful"
        }));
        dispatch(getBookingByUserId({ userId }));
    };

    const onFailure = () => {
        dispatch(showPopup({
            type: "error",
            message: "Unable to check in"
        }));
    };

    await apiCall(
        `/booking/checkin?bookingId=${bookingId}`,
        "PUT",
        undefined,
        undefined,
        onSuccess,
        onFailure
    );
};

export const checkOutBooking = (bookingId, userId) => async (dispatch) => {
    const onSuccess = () => {
        dispatch(showPopup({
            type: "success",
            message: "Check-out successful"
        }));
        dispatch(getBookingByUserId({ userId }));
    };

    const onFailure = () => {
        dispatch(showPopup({
            type: "error",
            message: "Unable to check out"
        }));
    };

    await apiCall(
        `/booking/checkout?bookingId=${bookingId}`,
        "PUT",
        undefined,
        undefined,
        onSuccess,
        onFailure
    );
};
