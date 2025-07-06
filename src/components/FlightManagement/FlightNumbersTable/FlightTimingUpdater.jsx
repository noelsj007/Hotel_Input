// FlightTimingUpdater.jsx - Component for updating flight times from external API
import { useState } from "react";
import axiosInstance from "../../../AuthMidleware";

export const useFlightTimingUpdater = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const updateFlightTimes = async (
    selectedDate,
    onSuccess = null,
    onError = null
  ) => {
    if (!selectedDate) {
      const errorMsg = "No date selected";
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return false;
    }

    // Check if the selected date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of today
    const selectedDateOnly = new Date(selectedDate);
    selectedDateOnly.setHours(0, 0, 0, 0); // Set to start of selected date

    if (selectedDateOnly < today) {
      const errorMsg =
        "Cannot update flight times for past dates. Please select today or a future date.";
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return false;
    }

    setRefreshing(true);
    setError(null);

    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;

      const response = await axiosInstance.get("/transfer/flight_details", {
        params: {
          date: formattedDate,
        },
      });

      // Check if the response indicates success
      // Handle both HTTP status and response data status
      const isSuccess =
        response.status === 200 ||
        response.data.status === 200 ||
        response.data.status === "HTTP_200_OK";

      if (isSuccess) {
        // Success - trigger refreshing and callback
        console.log(
          "Flight times updated successfully:",
          response.data.message
        );

        if (onSuccess) {
          onSuccess(response.data);
        }

        return true;
      } else {
        // Handle non-success responses
        const errorMsg =
          response.data.message || "Failed to update flight times";
        setError(errorMsg);
        if (onError) onError(errorMsg);
        return false;
      }
    } catch (error) {
      console.error("Error updating flight times:", error);

      let errorMessage = "Failed to update flight times. Please try again.";

      // Handle different types of errors
      if (error.response) {
        // Server responded with error status
        const { status, data } = error.response;

        // Check if it's actually a success response wrapped in an error
        if (status === 200 && data?.status === 200) {
          console.log(
            "Flight times updated successfully (via catch):",
            data.message
          );
          if (onSuccess) onSuccess(data);
          return true;
        }

        if (data?.message) {
          errorMessage = data.message;
          if (data.details) {
            errorMessage += `: ${data.details}`;
          }
        } else if (status === 400) {
          errorMessage = "Invalid date provided";
        } else if (status === 404) {
          errorMessage = "Flight timing service not found";
        } else if (status === 500) {
          errorMessage = "Server error occurred while updating flight times";
        }
      } else if (error.request) {
        // Network error
        errorMessage =
          "Network error. Please check your connection and try again.";
      }

      setError(errorMessage);
      if (onError) onError(errorMessage);
      return false;
    } finally {
      setRefreshing(false);
    }
  };

  return {
    updateFlightTimes,
    refreshing,
    error,
    setError,
  };
};
