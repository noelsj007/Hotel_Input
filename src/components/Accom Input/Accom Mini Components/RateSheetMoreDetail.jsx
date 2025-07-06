import React, { useState } from "react";
import {
  Box,
  IconButton,
  Popover,
  List,
  ListItem,
  Typography,
  TextField,
} from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

import { colors } from "../../../Const";
import { formatDateWithDashes } from "../../../Helper";

const RateSheetMoreDetail = ({ ratesheet }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [search, setSearch] = useState("");

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSearch("");
  };

  const open = Boolean(anchorEl);
  const id = open ? "ratesheet-popover" : undefined;

  const ratesheetFor = ratesheet.RateSheetFor || 0;
  const countries = ratesheet.Country || [];
  const agencies = ratesheet.Agency || [];

  const listToRender =
    ratesheetFor === 1 ? countries : ratesheetFor === 2 ? agencies : [];

  // Filtrage de la liste selon la valeur du champ de recherche
  const filteredList = listToRender.filter((item) => {
    const value =
      typeof item === "string" ? item : item?.name || item?.label || "";

    return value.toLowerCase().includes(search.toLowerCase());
  });

  const formattedValidFrom = formatDateWithDashes(ratesheet.ValidFrom);
  const formattedValidTo = formatDateWithDashes(ratesheet.ValidTo);

  return (
    <Box sx={{ mt: 1 }}>
      <Typography
        variant="subtitle1"
        sx={{ ml: 5, mr: 5, color: colors.secondary }}
      >
        {ratesheet.Hotel.HotelName}
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: 2,
          alignItems: "center",
        }}
      >
        <Typography variant="subtitle1" sx={{ ml: 5, color: colors.secondary }}>
          {ratesheet.RateSheetLabel || "N/A"}
        </Typography>
        <Typography variant="subtitle1">
          | From: {formattedValidFrom} To: {formattedValidTo} | Currency:{" "}
          {ratesheet.CurrencyClaim}
        </Typography>
        <IconButton
          size="small"
          aria-label="Show markets"
          onClick={handleClick}
        >
          <MoreHorizIcon />
        </IconButton>

        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "left",
          }}
        >
          <Box sx={{ p: 2, minWidth: 250 }}>
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ mb: 1 }}
            />

            {filteredList.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No results
              </Typography>
            ) : (
              <List dense>
                {filteredList.map((item, index) => (
                  <ListItem key={index}>
                    <Typography variant="body2">
                      {typeof item === "string"
                        ? item
                        : item?.name || item?.label || JSON.stringify(item)}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </Popover>
      </Box>
    </Box>
  );
};

export default RateSheetMoreDetail;
