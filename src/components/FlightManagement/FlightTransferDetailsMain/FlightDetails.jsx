/* eslint-disable react/prop-types */
// FlightDetails.jsx - Full screen layout with search bar and column filters
import { useState, useEffect, useCallback } from "react";
import axiosInstance from "../../../AuthMidleware";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Fade,
  Skeleton,
  Container,
  TextField,
  InputAdornment,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import { FlightTransferTable } from "./FlightTransferTable";
import { FlightNumbersTable } from "../FlightNumbersTable/FlightNumbersTable";
import { useFlightTimingUpdater } from "../FlightNumbersTable/FlightTimingUpdater";
import AirplanemodeActiveIcon from "@mui/icons-material/AirplanemodeActive";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import AirportShuttleIcon from "@mui/icons-material/AirportShuttle";

export const FlightDetails = ({ selectedDate }) => {
  const [flightData, setFlightData] = useState([]);
  const [flightNumbers, setFlightNumbers] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "ascending",
  }); // Start with no sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Flight timing updater hook
  const {
    updateFlightTimes,
    refreshing,
  } = useFlightTimingUpdater();

  // Column filters state
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    date: "",
    transferTime: "",
    transferType: "",
    resaTransFlight: "",
    resaId: "",
  });


  const fetchFlightData = useCallback(async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError(null);

    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;

      const response = await axiosInstance.get(`/transfer/arv_dpt_transfer`, {
        params: {
          date: formattedDate,
        },
      });

      // Set both transfer data and flight numbers
      setFlightData(response.data.transfer_data || []);
      setFilteredData(response.data.transfer_data || []);
      setFlightNumbers(response.data.flight_numbers || []);
    } catch (error) {
      console.error("Error fetching flight data:", error);

      let errorMessage = "Failed to fetch flight data. Please try again.";

      // Enhanced error handling based on backend response structure
      if (error.response?.data) {
        const { message, details } = error.response.data;
        if (message) {
          errorMessage = message;
          if (details) {
            errorMessage += `: ${details}`;
          }
        }
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchFlightData();
  }, [fetchFlightData]);

  useEffect(() => {
    let result = [...flightData];

    // Apply global search filter first
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter((item) => {
        const searchableFields = [
          "date",
          "transferTime",
          "transferType",
          "flight_number", // Fixed: Use correct field name
          "resaId",
        ];

        return searchableFields.some((field) => {
          let fieldValue = item[field];

          // Handle date formatting
          if (field === "date" && fieldValue) {
            fieldValue = formatDisplayDate(fieldValue);
          }
          // Handle transfer type display
          else if (field === "transferType" && fieldValue) {
            fieldValue =
              fieldValue === "ARV"
                ? "Arrival"
                : fieldValue === "DPT"
                ? "Departure"
                : fieldValue === "DEP"
                ? "Departure"
                : fieldValue;
          }
          // Handle flight number - make sure it's treated as string and searchable
          else if (field === "flight_number" && fieldValue) {
            // Convert to string and handle both exact match and partial match
            fieldValue = String(fieldValue).trim();
          }

          return (
            fieldValue &&
            fieldValue.toString().toLowerCase().includes(searchLower)
          );
        });
      });
    }

    // Apply column filters
    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        const filterLower = filters[key].toLowerCase();
        result = result.filter((item) => {
          let fieldValue = item[key];

          // Handle date formatting
          if (key === "date" && fieldValue) {
            fieldValue = formatDisplayDate(fieldValue);
          }
          // Handle transfer type display
          else if (key === "transferType" && fieldValue) {
            fieldValue =
              fieldValue === "ARV"
                ? "Arrival"
                : fieldValue === "DPT"
                ? "Departure"
                : fieldValue === "DEP"
                ? "Departure"
                : fieldValue;
          }
          // Handle flight number filtering - this is the key fix
          else if (key === "flight_number" && fieldValue) {
            fieldValue = String(fieldValue).trim();
          }

          return (
            fieldValue &&
            fieldValue.toString().toLowerCase().includes(filterLower)
          );
        });
      }
    });

    // Apply sorting (existing sorting logic remains the same)
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (sortConfig.key === "transferType") {
          const aValue =
            a[sortConfig.key] === "ARV"
              ? "Arrival"
              : a[sortConfig.key] === "DPT"
              ? "Departure"
              : a[sortConfig.key] === "DEP"
              ? "Departure"
              : a[sortConfig.key];
          const bValue =
            b[sortConfig.key] === "ARV"
              ? "Arrival"
              : b[sortConfig.key] === "DPT"
              ? "Departure"
              : b[sortConfig.key] === "DEP"
              ? "Departure"
              : b[sortConfig.key];

          if (aValue < bValue) {
            return sortConfig.direction === "ascending" ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === "ascending" ? 1 : -1;
          }
          return 0;
        }

        if (sortConfig.key === "transferTime") {
          // Sort by time properly
          const aTime = a[sortConfig.key] || "";
          const bTime = b[sortConfig.key] || "";

          if (!aTime) return sortConfig.direction === "ascending" ? 1 : -1;
          if (!bTime) return sortConfig.direction === "ascending" ? -1 : 1;

          if (aTime < bTime) {
            return sortConfig.direction === "ascending" ? -1 : 1;
          }
          if (aTime > bTime) {
            return sortConfig.direction === "ascending" ? 1 : -1;
          }
          return 0;
        }

        if (sortConfig.key === "resaId") {
          // Sort reservation IDs numerically if possible
          const aId = parseInt(a[sortConfig.key]) || a[sortConfig.key] || "";
          const bId = parseInt(b[sortConfig.key]) || b[sortConfig.key] || "";

          if (!aId) return sortConfig.direction === "ascending" ? 1 : -1;
          if (!bId) return sortConfig.direction === "ascending" ? -1 : 1;

          if (typeof aId === "number" && typeof bId === "number") {
            return sortConfig.direction === "ascending" ? aId - bId : bId - aId;
          }

          if (aId < bId) {
            return sortConfig.direction === "ascending" ? -1 : 1;
          }
          if (aId > bId) {
            return sortConfig.direction === "ascending" ? 1 : -1;
          }
          return 0;
        }

        // Handle flight number sorting
        if (sortConfig.key === "flight_number") {
          const aFlight = String(a[sortConfig.key] || "").trim();
          const bFlight = String(b[sortConfig.key] || "").trim();

          if (!aFlight) return sortConfig.direction === "ascending" ? 1 : -1;
          if (!bFlight) return sortConfig.direction === "ascending" ? -1 : 1;

          // Try to sort numerically if possible, otherwise alphabetically
          const aNum = parseInt(aFlight.replace(/[^\d]/g, ""));
          const bNum = parseInt(bFlight.replace(/[^\d]/g, ""));

          if (!isNaN(aNum) && !isNaN(bNum)) {
            return sortConfig.direction === "ascending"
              ? aNum - bNum
              : bNum - aNum;
          }

          if (aFlight < bFlight) {
            return sortConfig.direction === "ascending" ? -1 : 1;
          }
          if (aFlight > bFlight) {
            return sortConfig.direction === "ascending" ? 1 : -1;
          }
          return 0;
        }

        // Default sorting for other fields
        if (!a[sortConfig.key])
          return sortConfig.direction === "ascending" ? 1 : -1;
        if (!b[sortConfig.key])
          return sortConfig.direction === "ascending" ? -1 : 1;

        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredData(result);
  }, [flightData, searchTerm, sortConfig, filters]);

  const formatDisplayDate = (dateString) => {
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

  const requestSort = (key) => {
    if (sortConfig.key === key) {
      // Cycle through: descending → ascending → none
      if (sortConfig.direction === "descending") {
        setSortConfig({ key, direction: "ascending" });
      } else if (sortConfig.direction === "ascending") {
        setSortConfig({ key: null, direction: "ascending" }); // Remove sorting
      }
    } else {
      // First click on a new column: start with descending
      setSortConfig({ key, direction: "descending" });
    }
  };

  // Helper function to get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === "ascending" ? "up" : "down";
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  // Filter control handlers
  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  const handleFilterChange = (column, value) => {
    setFilters((prev) => ({
      ...prev,
      [column]: value,
    }));
  };


  // Handle flight timing refresh
  const handleRefreshFlightTimes = async (date) => {
    await updateFlightTimes(
      date,
      (response) => {
        setSnackbar({
          open: true,
          message: response.message || "Flight times updated successfully!",
          severity: "success",
        });
        // Refresh the flight data after successful update
        setTimeout(() => {
          fetchFlightData();
        }, 1000);
      },
      (errorMsg) => {
        setSnackbar({
          open: true,
          message: errorMsg,
          severity: "error",
        });
      }
    );
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Loading state - full screen skeleton
  if (loading) {
    return (
      <Container
        maxWidth={false}
        sx={{ width: "100vw", minHeight: "100vh", py: 3 }}
      >
        <Box
          sx={{
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
            minHeight: "100vh",
            p: 3,
          }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Skeleton
                variant="rectangular"
                height={120}
                sx={{ borderRadius: 2, mb: 3 }}
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <Skeleton variant="text" width={200} height={40} sx={{ mb: 2 }} />
              <Skeleton
                variant="rectangular"
                height={600}
                sx={{ borderRadius: 2 }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Skeleton variant="text" width={150} height={40} sx={{ mb: 2 }} />
              <Skeleton
                variant="rectangular"
                height={600}
                sx={{ borderRadius: 2 }}
              />
            </Grid>
          </Grid>
        </Box>
      </Container>
    );
  }

  // Error state - full screen error
  if (error) {
    return (
      <Container maxWidth={false} sx={{ width: "100vw", minHeight: "100vh" }}>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <Card
            sx={{
              maxWidth: 500,
              p: 3,
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
            }}
          >
            <CardContent>
              <Typography variant="h5" gutterBottom color="error">
                Oops! Something went wrong
              </Typography>
              <Typography variant="body1">{error}</Typography>
            </CardContent>
          </Card>
        </Box>
      </Container>
    );
  }

  // Empty state - full screen empty
  if (flightData.length === 0 && !loading && selectedDate) {
    return (
      <Container maxWidth={false} sx={{ width: "100vw", minHeight: "100vh" }}>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          }}
        >
          <Card
            sx={{
              maxWidth: 500,
              p: 4,
              textAlign: "center",
              background: "rgba(255, 255, 255, 0.9)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
            }}
          >
            <AirplanemodeActiveIcon
              sx={{ fontSize: 80, color: "#e0e0e0", mb: 2 }}
            />
            <Typography variant="h6" color="textSecondary">
              No flight transfers found for the selected date
            </Typography>
          </Card>
        </Box>
      </Container>
    );
  }

  return (
    <Fade in={true} timeout={800}>
      <Container
        maxWidth={false}
        disableGutters
        sx={{ width: "100vw", ml: -1 }}
      >
        <Box
          sx={{
            width: "100%",
            minHeight: "100vh",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
            p: { xs: 2, md: 3 },
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "rgba(25, 118, 210, 0.1)",
              filter: "blur(50px)",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: -100,
              left: -100,
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: "rgba(156, 39, 176, 0.1)",
              filter: "blur(70px)",
            },
          }}
        >
          {/* Header with stats cards */}
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "white",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                  }}
                >
                  <CardContent>
                    <Typography variant="h4" fontWeight="bold">
                      {flightData.length}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Total Transfers
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
                    color: "white",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                  }}
                >
                  <CardContent>
                    <Typography variant="h4" fontWeight="bold">
                      {
                        filteredData.filter((d) => d.transferType === "ARV")
                          .length
                      }
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Arrivals
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                    color: "#333",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                  }}
                >
                  <CardContent>
                    <Typography variant="h4" fontWeight="bold">
                      {
                        filteredData.filter((d) => d.transferType === "DEP")
                          .length
                      }
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Departure
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                    color: "#333",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                  }}
                >
                  <CardContent>
                    <Typography variant="h4" fontWeight="bold">
                      {flightNumbers.length}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                      Total Flights
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>

          {/* Search Bar */}
          <Box
            sx={{
              mb: 3,
              p: 2,
              background: "rgba(255, 255, 255, 0.8)",
              backdropFilter: "blur(10px)",
              borderRadius: 2,
              boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
            }}
          >
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search across all fields (Date, Time, Type, Flight, ResaId...)"
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  borderRadius: 2,
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#667eea",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#667eea",
                  },
                },
                "& .MuiInputLabel-root.Mui-focused": {
                  color: "#667eea",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#667eea" }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton onClick={clearSearch} size="small">
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {searchTerm && (
              <Typography variant="body2" sx={{ mt: 1, color: "#666" }}>
                Found {filteredData.length} result
                {filteredData.length !== 1 ? "s" : ""} for &quot;{searchTerm}&quot;
              </Typography>
            )}
          </Box>

          {/* Full width grid layout for two tables side by side */}
          <Grid container spacing={3} sx={{ height: "calc(100vh - 350px)" }}>
            {/* Transfer Data Table - Takes 70% width */}
            <Grid item xs={12} lg={8} sx={{ height: "125%" }}>
              <Paper
                sx={{
                  p: 3,
                  background: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(10px)",
                  borderRadius: 3,
                  boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  height: "94%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 3,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <AirportShuttleIcon
                      sx={{ mr: 2, color: "#667eea", fontSize: 32 }}
                    />
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 700,
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      Transfer Details
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ flex: 1, overflow: "hidden" }}>
                  <FlightTransferTable
                    filteredData={filteredData}
                    formatDisplayDate={formatDisplayDate}
                    sortConfig={sortConfig}
                    requestSort={requestSort}
                    getSortIcon={getSortIcon}
                    searchTerm={searchTerm}
                    filters={filters}
                    handleFilterChange={handleFilterChange}
                    showFilters={showFilters}
                    toggleFilters={toggleFilters}
                  />
                </Box>
              </Paper>
            </Grid>

            {/* Flight Numbers Table - Takes 30% width */}
            <Grid item xs={12} lg={4} sx={{ height: "125%" }}>
              <Paper
                sx={{
                  p: 2,
                  background: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(10px)",
                  borderRadius: 3,
                  boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  height: "94%",
                  display: "flex",
                  flexDirection: "column",
                  ml: -2,
                }}
              >
                <Box sx={{ flex: 1, overflow: "hidden" }}>
                  <FlightNumbersTable
                    flightNumbers={flightNumbers}
                    filteredData={filteredData}
                    onRefreshFlightTimes={handleRefreshFlightTimes}
                    selectedDate={selectedDate}
                    refreshing={refreshing}
                  />
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Fade>
  );
};

export default FlightDetails;
