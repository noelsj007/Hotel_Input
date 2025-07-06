import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Typography } from "@mui/material";
import { colors } from "../../Const";

const StyledLink = ({ to, children, sx = {}, ...props }) => {
  return (
    <RouterLink to={to} style={{ textDecoration: "none" }}>
      <Typography
        component="span" // ✅ très important
        sx={{
          cursor: "pointer",
          color: colors.primary,
          "&:hover": {
            textDecoration: "underline",
            opacity: 0.8,
          },
          ...sx,
        }}
        {...props}
      >
        {children}
      </Typography>
    </RouterLink>
  );
};

export default StyledLink;
