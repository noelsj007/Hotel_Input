// StateComponents.jsx - Loading, Error, and Empty states
import { Box, Typography, CircularProgress } from "@mui/material";
import { primaryColor } from "./utils";
import PropTypes from "prop-types";

export const LoadingState = () => (
  <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
    <CircularProgress sx={{ color: primaryColor }} />
  </Box>
);

export const ErrorState = ({ error }) => (
  <Box sx={{ width: "100%", mt: 2, p: 2, bgcolor: "#ffebee", borderRadius: 1 }}>
    <Typography color="error">{error}</Typography>
  </Box>
);

ErrorState.propTypes = {
  error: PropTypes.string.isRequired,
};

export const EmptyState = () => (
  <Box sx={{ width: "100%", mt: 3, p: 3, textAlign: "center" }}>
    <Typography variant="body1" color="textSecondary">
      No flight transfers found for the selected date.
    </Typography>
  </Box>
);
