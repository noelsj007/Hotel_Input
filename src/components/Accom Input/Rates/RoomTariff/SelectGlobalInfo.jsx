/* eslint-disable react/prop-types */

import { Box, IconButton, List, ListItem, ListItemText } from "@mui/material";
import { Calendar } from "primereact/calendar";
import { MultiSelect } from "primereact/multiselect";
import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";

const SelectGlobalInfo = ({
  ratesheet,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  periods,
  setPeriods,
  form,
  selectedRooms,
  setSelectedRooms,
}) => {
  const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
  const ratesheetDateTo = new Date(ratesheet.ValidTo);

  // Utility to normalize possible ISO/date values
  const getValidDate = (val, fallback) => {
    if (!val) return fallback;
    if (val instanceof Date) return val;
    const d = new Date(val);
    return isNaN(d.getTime()) ? fallback : d;
  };

  const handleDateFromChange = (e) => {
    setDateFrom(e.value);
  };

  const handleSelectedRooms = (e) => {
    setSelectedRooms(e.value);
  };

  const handleRemovePeriod = (index) => {
    setPeriods(periods.filter((_, i) => i !== index));
  };

  // Handle clicking on a period to edit it
  const handlePeriodClick = (period, index) => {
    setDateFrom(period.dateFrom);
    setDateTo(period.dateTo);
    // Remove the period from the list since we're editing it
    handleRemovePeriod(index);
  };

  // Auto-add period when both dates are selected
  const handleDateToChange = (e) => {
    setDateTo(e.value);
    // Auto-add period when both dates are selected
    if (dateFrom && e.value) {
      setPeriods([...periods, { dateFrom, dateTo: e.value }]);
      // Clear the date fields after adding
      setDateFrom(null);
      setDateTo(null);
    }
  };

  // Unselect/Undo: Put the current date range back to periods and clear inputs
  const unselectDateRange = () => {
    // If both dates are selected, put them back in the periods list
    if (dateFrom && dateTo) {
      setPeriods([...periods, { dateFrom, dateTo }]);
    }
    // Clear the input fields
    setDateFrom(null);
    setDateTo(null);
  };

  return (
    <Box
      className="content"
      sx={{
        display: "flex",
        flexDirection: "column",
      }}
    >
      <MultiSelect
        value={selectedRooms}
        onChange={handleSelectedRooms}
        options={form.room_detail.options}
        optionLabel="label"
        placeholder="Select Rooms"
        maxSelectedLabels={3}
      />

      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
        <Calendar
          value={dateFrom}
          onChange={handleDateFromChange}
          showIcon
          dateFormat="dd/mm/yy"
          placeholder="Date Start"
          minDate={ratesheetDateFrom}
          maxDate={ratesheetDateTo}
          viewDate={ratesheetDateFrom}
        />

        <Calendar
          value={dateTo}
          onChange={handleDateToChange}
          showIcon
          dateFormat="dd/mm/yy"
          placeholder="Date End"
          minDate={ratesheetDateFrom}
          maxDate={ratesheetDateTo}
          viewDate={dateFrom ? dateFrom : ratesheetDateFrom}
        />

        {(dateFrom || dateTo) && (
          <IconButton
            onClick={unselectDateRange}
            sx={{
              padding: "8px",
              color: "red",
              "&:hover": {
                backgroundColor: "rgba(255, 0, 0, 0.1)",
              },
            }}
            size="small"
            title="Undo selection" // Tooltip to clarify the action
          >
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <List sx={{ width: "50%", mt: 2 }}>
        {periods.map((period, index) => (
          <ListItem
            key={index}
            sx={{
              borderBottom: "1px solid #ddd",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              "&:hover": {
                backgroundColor: "#f5f5f5",
              },
            }}
            onClick={() => handlePeriodClick(period, index)}
          >
            <ListItemText
              primary={`From: ${
                period.dateFrom instanceof Date
                  ? period.dateFrom.toLocaleDateString("fr-FR")
                  : "Invalid Date"
              }
                                    - To: ${
                                      period.dateTo instanceof Date
                                        ? period.dateTo.toLocaleDateString(
                                            "fr-FR"
                                          )
                                        : "Invalid Date"
                                    }`}
            />
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                handleRemovePeriod(index);
              }}
              sx={{ color: "red" }}
              title="Remove period" // Tooltip to clarify this removes permanently
            >
              <ClearIcon />
            </IconButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default SelectGlobalInfo;
