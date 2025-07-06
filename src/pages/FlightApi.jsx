import { useState } from "react";
import {
  TextField,
  Button,
  Box,
  Container,
  useTheme,
  useMediaQuery,
  Alert,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { enGB } from "date-fns/locale";
import FlightDetails from "../components/FlightManagement/FlightTransferDetailsMain/FlightDetails";

const FlightApi = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchClicked, setSearchClicked] = useState(false);
  const [showError, setShowError] = useState(false);
  const today = new Date();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleSearch = () => {
    if (selectedDate) {
      setSearchClicked(true);
      setShowError(false);
    } else {
      setShowError(true);
      setSearchClicked(false);
    }
  };

  const handleDateChange = (newValue) => {
    setSelectedDate(newValue);
    setSearchClicked(false);
    setShowError(false); // Clear error when date is selected
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
      {/* Search Controls - Fixed at top */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
          py: 2,
          px: 3,
        }}
      >
        <Container maxWidth="xl" disableGutters>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                alignItems: isMobile ? "flex-start" : "center",
                width: "100%",
                gap: 2,
                ml: -21,
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  maxWidth: isMobile ? "100%" : "400px",
                  mr: -15,
                }}
              >
                <DatePicker
                  label="Select Flight Date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  format="dd/MM/yyyy"
                  inputFormat="dd/MM/yyyy"
                  mask="__/__/____"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      error={showError}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <CalendarTodayIcon
                              sx={{ mr: 1, color: "text.secondary" }}
                            />
                            {params.InputProps.startAdornment}
                          </>
                        ),
                      }}
                      placeholder="DD/MM/YYYY"
                    />
                  )}
                  minDate={today}
                  disablePast
                />
              </Box>

              <Button
                variant="contained"
                color="primary"
                size="large"
                sx={{
                  px: 5,
                  py: 1.6,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  boxShadow: 2,
                  alignSelf: isMobile ? "flex-start" : "center",
                }}
                onClick={handleSearch}
              >
                Search
              </Button>
            </Box>

            {/* Error Alert */}
            {showError && (
              <Box sx={{ width: "100%", mt: 2, ml: -21 }}>
                <Alert
                  severity="error"
                  sx={{
                    maxWidth: isMobile ? "100%" : "400px",
                    mr: -15,
                  }}
                >
                  Please select a flight date before searching.
                </Alert>
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      {/* Flight Details - Full width below search */}
      {searchClicked && selectedDate && (
        <Box sx={{ width: "100%" }}>
          <FlightDetails selectedDate={selectedDate} />
        </Box>
      )}
    </LocalizationProvider>
  );
};

export default FlightApi;
