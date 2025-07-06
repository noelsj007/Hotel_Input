/* eslint-disable react/prop-types */
// FlightNumbersTable.jsx - Component for displaying flight numbers with times (excluding 00:01:00)
import { useState, useMemo } from "react";
import {
  Paper,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Box,
  TextField,
  InputAdornment,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FlightIcon from "@mui/icons-material/Flight";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Button } from "@mui/material";

export const FlightNumbersTable = ({
  flightNumbers,
  filteredData,
  onRefreshFlightTimes,
  selectedDate,
  refreshing = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Define colors directly in component
  const primaryColor = "#1976d2";
  const tableHeaderColor = "#1976d2";

  // Create a mapping of flight numbers with their times from transfer data
  const flightNumbersWithTimes = useMemo(() => {
    const flightTimeMap = new Map();

    // Map flight numbers to their times from transfer data
    filteredData.forEach((transfer) => {
      if (transfer.flight_number && transfer.transferTime) {
        const flightNumber = transfer.flight_number;
        const transferTime = transfer.transferTime;

        // Skip the time if it's "00:01:00"
        if (transferTime === "00:01:00") {
          return;
        }

        if (!flightTimeMap.has(flightNumber)) {
          flightTimeMap.set(flightNumber, []);
        }

        // Add unique times only
        const existingTimes = flightTimeMap.get(flightNumber);
        if (!existingTimes.includes(transferTime)) {
          existingTimes.push(transferTime);
        }
      }
    });

    // Map all flight numbers with their corresponding times
    return flightNumbers.map((flightNumber) => ({
      flightNumber,
      times: flightTimeMap.get(flightNumber) || [],
      hasTime: flightTimeMap.has(flightNumber),
    }));
  }, [flightNumbers, filteredData]);

  // Filter flight numbers based on search
  const filteredFlightNumbers = useMemo(() => {
    if (!searchTerm) return flightNumbersWithTimes;

    return flightNumbersWithTimes.filter((item) =>
      item.flightNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [flightNumbersWithTimes, searchTerm]);

  // Helper function to check if date is in the past
  const isDateInPast = (date) => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    return selectedDate < today;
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

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Search bar and Refresh Button */}
      <Box sx={{ mb: 2, display: "flex", gap: 1, alignItems: "center" }}>
        <TextField
          flex={1}
          size="small"
          placeholder="Search flight numbers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            flex: 1,
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: primaryColor,
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: primaryColor,
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: primaryColor }} />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="contained"
          size="small"
          onClick={() =>
            onRefreshFlightTimes && onRefreshFlightTimes(selectedDate)
          }
          disabled={refreshing || !selectedDate || isDateInPast(selectedDate)}
          sx={{
            bgcolor: isDateInPast(selectedDate) ? "#grey.400" : primaryColor,
            "&:hover": {
              bgcolor: isDateInPast(selectedDate) ? "#grey.400" : "#1565c0",
            },
            minWidth: "auto",
            height: 40,
            px: 2,
            whiteSpace: "nowrap",
          }}
          title={
            isDateInPast(selectedDate)
              ? "Cannot update flight times for past dates"
              : "Update flight times from API"
          }
        >
          {refreshing ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <RefreshIcon
                sx={{
                  fontSize: 16,
                  animation: "spin 1s linear infinite",
                  "@keyframes spin": {
                    "0%": {
                      transform: "rotate(0deg)",
                    },
                    "100%": {
                      transform: "rotate(360deg)",
                    },
                  },
                }}
              />
              <Typography variant="caption" sx={{ fontSize: "0.75rem" }}>
                Updating...
              </Typography>
            </Box>
          ) : isDateInPast(selectedDate) ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <RefreshIcon sx={{ fontSize: 16, opacity: 0.5 }} />
              <Typography
                variant="caption"
                sx={{ fontSize: "0.75rem", opacity: 0.7 }}
              >
                Past Date
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <RefreshIcon sx={{ fontSize: 20 }} />
              <Typography
                variant="caption"
                sx={{ fontSize: "0.75rem", mt: 0.2 }}
              >
                Update Flight Time
              </Typography>
            </Box>
          )}
        </Button>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        sx={{
          flex: 1,
          boxShadow: "0px 3px 6px rgba(0, 0, 0, 0.1)",
          borderRadius: 2,
          overflow: "auto",
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: "3px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "#c1c1c1",
            borderRadius: "3px",
            "&:hover": {
              background: "#a8a8a8",
            },
          },
        }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  bgcolor: tableHeaderColor,
                  color: "white",
                  fontWeight: "bold",
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <FlightIcon fontSize="small" />
                  Flight Number
                </Box>
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tableHeaderColor,
                  color: "white",
                  fontWeight: "bold",
                  textAlign: "center",
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                  }}
                >
                  <AccessTimeIcon fontSize="small" />
                  Flight Time
                </Box>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredFlightNumbers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} align="center">
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    sx={{ py: 4 }}
                  >
                    {searchTerm
                      ? `No flight numbers found matching "${searchTerm}"`
                      : "No flight numbers available"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredFlightNumbers.map((item, index) => (
                <TableRow
                  key={`flight-${index}-${item.flightNumber}`}
                  sx={{
                    "&:nth-of-type(odd)": {
                      bgcolor: "rgba(0, 0, 0, 0.02)",
                    },
                    "&:hover": {
                      bgcolor: item.hasTime
                        ? "rgba(25, 118, 210, 0.08)"
                        : "rgba(0, 0, 0, 0.04)",
                      transform: "translateY(-1px)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    },
                    transition: "all 0.2s ease-in-out",
                    cursor: "pointer",
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <FlightIcon
                        fontSize="small"
                        sx={{
                          color: item.hasTime ? primaryColor : "text.disabled",
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: item.hasTime ? 600 : 400,
                          color: item.hasTime
                            ? "text.primary"
                            : "text.secondary",
                          fontFamily: "monospace",
                        }}
                      >
                        {highlightText(item.flightNumber, searchTerm)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    {item.times.length > 0 ? (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 0.5,
                        }}
                      >
                        {item.times.map((time, timeIndex) => (
                          <Typography
                            key={timeIndex}
                            variant="body2"
                            sx={{
                              fontFamily: "monospace",
                              fontWeight: 600,
                              color: primaryColor,
                              bgcolor: "rgba(25, 118, 210, 0.1)",
                              px: 1,
                              py: 0.3,
                              borderRadius: 1,
                              fontSize: "0.75rem",
                              display: "inline-block",
                            }}
                          >
                            {time}
                          </Typography>
                        ))}
                      </Box>
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.disabled",
                          fontStyle: "italic",
                        }}
                      >
                        No time
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Search results info */}
      {searchTerm && (
        <Box sx={{ mt: 1, textAlign: "center" }}>
          <Typography variant="caption" color="textSecondary">
            Showing {filteredFlightNumbers.length} of {flightNumbers.length}{" "}
            flights
          </Typography>
        </Box>
      )}
    </Box>
  );
};
