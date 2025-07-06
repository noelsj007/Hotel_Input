/* eslint-disable react/prop-types */
// TableRows.jsx - Functional table rows for flight data
import { TableRow, TableCell, Typography, Chip, Box } from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import FlightLandIcon from "@mui/icons-material/FlightLand";

export const TableRows = ({ filteredData, formatDisplayDate, searchTerm }) => {
  // Define colors and utility functions directly in component
  const primaryColor = "#1976d2";
  const departureColor = "#385A7C"; // Orange color for departures

  const getDisplayTypeForTransfer = (transferType) => {
    switch (transferType) {
      case "ARV":
        return "Arrival";
      case "DPT":
      case "DEP":
        return "Departure";
      default:
        return transferType;
    }
  };

  const formatDate = (dateString) => {
    if (formatDisplayDate) {
      return formatDisplayDate(dateString);
    }

    // Fallback date formatting if formatDisplayDate is not provided
    if (!dateString || typeof dateString !== "string") return dateString;

    try {
      const dateParts = dateString.split("-");
      if (dateParts.length !== 3) return dateString;
      return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  // Function to highlight search terms
  const highlightText = (text, searchTerm) => {
    if (!searchTerm || !text) return text;

    const regex = new RegExp(`(${searchTerm})`, "gi");
    const parts = text.toString().split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <Box
          key={index}
          component="span"
          sx={{
            backgroundColor: "#ffeb3b",
            fontWeight: "bold",
            padding: "0 2px",
            borderRadius: "2px",
          }}
        >
          {part}
        </Box>
      ) : (
        part
      )
    );
  };

  // Show empty state if no data
  if (!filteredData || filteredData.length === 0) {
    return (
      <TableRow>
        <TableCell colSpan={6} sx={{ textAlign: "center", py: 4 }}>
          <Typography variant="body1" color="textSecondary">
            No flight transfers found
          </Typography>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {filteredData.map((flight, index) => (
        <TableRow
          key={`flight-${index}-${flight.resaId || index}`}
          sx={{
            "&:nth-of-type(odd)": {
              bgcolor: "rgba(0, 0, 0, 0.02)",
            },
            "&:hover": {
              bgcolor: "rgba(25, 118, 210, 0.08)",
              transform: "translateY(-1px)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            },
            transition: "all 0.2s ease-in-out",
            cursor: "pointer",
          }}
        >
          {/* Reservation ID Column - First */}
          <TableCell>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "text.primary",
                  bgcolor: "rgba(25, 118, 210, 0.05)",
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  fontFamily: "monospace",
                  fontSize: "0.8rem",
                }}
              >
                {highlightText(flight.resaId || "N/A", searchTerm)}
              </Typography>
            </Box>
          </TableCell>

          {/* Date Column - Second */}
          <TableCell sx={{ fontWeight: 500 }}>
            {highlightText(formatDate(flight.date), searchTerm)}
          </TableCell>

          {/* Time Column - Third */}
          <TableCell sx={{ fontWeight: 500 }}>
            <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
              {highlightText(flight.transferTime || "N/A", searchTerm)}
            </Typography>
          </TableCell>

          {/* Transfer Type Column - Fourth */}
          <TableCell>
            <Chip
              icon={
                ["ARV"].includes(flight.transferType) ? (
                  <FlightLandIcon fontSize="small" />
                ) : (
                  <FlightTakeoffIcon fontSize="small" />
                )
              }
              label={getDisplayTypeForTransfer(flight.transferType)}
              size="small"
              sx={{
                bgcolor:
                  flight.transferType === "ARV"
                    ? "rgba(25, 118, 210, 0.1)"
                    : "rgba(103, 169, 255, 0.1)", // Orange background for departures
                color:
                  flight.transferType === "ARV" ? primaryColor : departureColor, // Orange text for departures
                fontWeight: 600,
                fontSize: "0.75rem",
                height: "28px",
                "& .MuiChip-icon": {
                  color:
                    flight.transferType === "ARV"
                      ? primaryColor
                      : departureColor, // Orange icon for departures
                },
              }}
            />
          </TableCell>

          {/* Flight Number Column - Fifth */}
          <TableCell>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: flight.flight_number ? "text.primary" : "text.secondary",
                fontFamily: flight.flight_number ? "monospace" : "inherit",
              }}
            >
              {flight.flight_number
                ? highlightText(flight.flight_number, searchTerm)
                : "N/A"}
            </Typography>
          </TableCell>

          {/* Filter Toggle Column - Empty for alignment */}
          <TableCell sx={{ width: "60px" }} />
        </TableRow>
      ))}
    </>
  );
};
