/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Typography,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Input,
  InputLabel,
  InputAdornment,
  FormControl,
  TextField,
} from "@mui/material";

import { Dialog } from "primereact/dialog";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { InputText } from "primereact/inputtext";

import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";

import { colors } from "../../../../Const";
import { formatPeriods, formatDate } from "../../../../Helper";

export default function EditSharingSupplement({
  editRow,
  open,
  handleClose,
  form,
  fetchSharingSupplements,
  ratesheet,
  showToast,
  toast,
}) {
  const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
  const ratesheetDateTo = new Date(ratesheet.ValidTo);

  const defaultRate = {
    ranking: null,
    claim_adult: null,
    cost_adult: null,
    claim_teen: null,
    cost_teen: null,
    claim_child: null,
    cost_child: null,
    claim_infant: null,
    cost_infant: null,
  };

  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [mealPlan, setMealPlan] = useState(null);
  const [occupancies, setOccupancies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [markup, setMarkup] = useState(ratesheet.Markup || 0);
  const [periods, setPeriods] = useState([]);
  const [rates, setRates] = useState([{ ...defaultRate, ranking: 1 }]);

  useEffect(() => {
    const roomIds = editRow.RoomDetail.map((rt) => rt.RoomDetailId);
    const occupancyIds = editRow.Occupancy.map((occ) => occ.OccupancyId);

    const periods = editRow.Validity.map((period) => ({
      ValidFrom: new Date(period.ValidFrom),
      ValidTo: new Date(period.ValidTo),
    }));

    const formattedRates = editRow.Rates.map((rate) => ({
      ranking: rate.SharingOrder ?? null,
      claim_adult: parseFloat(rate.ClaimAdultRate) || null,
      cost_adult: parseFloat(rate.CostAdultRate) || null,
      claim_teen: parseFloat(rate.ClaimTeenRate) || null,
      cost_teen: parseFloat(rate.CostTeenRate) || null,
      claim_child: parseFloat(rate.ClaimChildRate) || null,
      cost_child: parseFloat(rate.CostChildRate) || null,
      claim_infant: parseFloat(rate.ClaimInfantRate) || null,
      cost_infant: parseFloat(rate.CostInfantRate) || null,
    }));

    setMealPlan(editRow.MealPlan.MealPlanId);
    setOccupancies(occupancyIds);
    setRooms(roomIds);
    setMarkup(ratesheet.Markup);
    setPeriods(periods);
    setRates(formattedRates ? formattedRates : []);
  }, [editRow, ratesheet.Markup]);

  const addRate = () => {
    setRates((rs) => [...rs, { ...defaultRate, ranking: rs.length + 1 }]);
  };

  const removeRate = (idx) => setRates((rs) => rs.filter((_, i) => i !== idx));

  const handleRemovePeriod = (index) => {
    setPeriods(periods.filter((_, i) => i !== index));
  };

  // Handle clicking on a period to edit it
  const handlePeriodClick = (period, index) => {
    setDateFrom(period.ValidFrom);
    setDateTo(period.ValidTo);
    // Remove the period from the list since we're editing it
    handleRemovePeriod(index);
  };

  // Auto-add period when both dates are selected
  const handleDateToChange = (e) => {
    setDateTo(e.value);
    // Auto-add period when both dates are selected
    if (dateFrom && e.value) {
      setPeriods([
        ...periods,
        {
          ValidFrom: dateFrom,
          ValidTo: e.value,
        },
      ]);
      // Clear the date fields after adding
      setDateFrom(null);
      setDateTo(null);
    }
  };

  // Unselect/Undo: Put the current date range back to periods and clear inputs
  const unselectDateRange = () => {
    // If both dates are selected, put them back in the periods list
    if (dateFrom && dateTo) {
      setPeriods([
        ...periods,
        {
          ValidFrom: dateFrom,
          ValidTo: dateTo,
        },
      ]);
    }
    // Clear the input fields
    setDateFrom(null);
    setDateTo(null);
  };

  const handleRate = (idx, key) => (e) => {
    const value = parseFloat(e.target.value) || 0;
    const type = key.split("_")[1];

    setRates((prevRates) => {
      const updatedRates = [...prevRates];
      const rateEntry = { ...updatedRates[idx] };

      rateEntry[key] = value;

      if (key.startsWith("claim_")) {
        const numericMarkup = parseFloat(markup) || 0;
        rateEntry[`cost_${type}`] = parseFloat(
          (value / (1 + numericMarkup / 100)).toFixed(2)
        );
      }

      updatedRates[idx] = rateEntry;

      return updatedRates.map((r, i) => ({ ...r, ranking: i + 1 }));
    });
  };

  const handleSave = async () => {
    setLoading(true);

    if (
      !mealPlan ||
      occupancies.length === 0 ||
      rooms.length === 0 ||
      periods.length === 0
    ) {
      showToast(
        toast,
        "warn",
        "Validation",
        "All required fields must be filled"
      );
      setLoading(false);
      return;
    }

    const sharingData = {
      RateSheet: ratesheet.RateSheetId,
      base_meal_plan: mealPlan,
      occupancies: occupancies,
      room_detail: rooms,
      validity: formatPeriods(periods),
      rates: rates.map((r, i) => ({
        ranking: i + 1,
        claim_adult_rate: r.claim_adult || 0,
        cost_adult_rate: r.cost_adult || 0,
        claim_teen_rate: r.claim_teen || 0,
        cost_teen_rate: r.cost_teen || 0,
        claim_child_rate: r.claim_child || 0,
        cost_child_rate: r.cost_child || 0,
        claim_infant_rate: r.claim_infant || 0,
        cost_infant_rate: r.cost_infant || 0,
      })),
    };

    try {
      const response = await axiosInstance.put(
        `/accom/SharingSupplement?SharingSupplementId=${editRow.SharingSupplementId}`,
        sharingData
      );
      if (response.status === 200) {
        await fetchSharingSupplements();
        showToast(toast, "success", "Success", "Sharing Supplement updated");
        handleClose();
      } else {
        showToast(toast, "error", "Error", response.data.details);
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? String(error.response.data) : String(error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header="Edit Sharing Supplement"
      visible={open}
      onHide={handleClose}
      style={{ width: "60vw", height: "85vh" }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <Box className="TravelPeriod">
          <Typography variant="subtitle1">Travel Periods</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Calendar
              value={dateFrom}
              onChange={(e) => setDateFrom(e.value)}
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
              minDate={dateFrom}
              maxDate={ratesheetDateTo}
              viewDate={dateFrom}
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
                title="Undo selection"
              >
                <CloseIcon />
              </IconButton>
            )}
          </Box>
          <List sx={{ width: "100%" }}>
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
                  primary={`From: ${formatDate(
                    period.ValidFrom
                  )} - To: ${formatDate(period.ValidTo)}`}
                />
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePeriod(index);
                  }}
                  sx={{ color: "red" }}
                  title="Remove period"
                >
                  <ClearIcon />
                </IconButton>
              </ListItem>
            ))}
          </List>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
          <Box sx={{ width: "50%" }}>
            <Typography variant="subtitle1">Sharing Supplement</Typography>
            <Dropdown
              value={mealPlan}
              onChange={(e) => setMealPlan(e.value)}
              options={form.base_meal_plan.options}
              optionLabel="label"
              placeholder="Select a Meal Plan"
              style={{ width: "100%" }}
            />
          </Box>
          <Box sx={{ width: "50%" }}>
            <Typography variant="subtitle1">Occupancies</Typography>
            <MultiSelect
              style={{ width: "100%" }}
              value={occupancies}
              filter
              onChange={(e) => setOccupancies(e.value)}
              options={form.occupancies.options}
              optionLabel="label"
              placeholder="Select Occupancies"
            />
          </Box>
        </Box>

        <Box>
          <Typography variant="subtitle1">Rooms</Typography>
          <MultiSelect
            style={{ width: "100%" }}
            value={rooms}
            filter
            onChange={(e) => setRooms(e.value)}
            options={form.room_detail.options}
            optionLabel="label"
            placeholder="Select Rooms"
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="subtitle1">Rates</Typography>

          <FormControl variant="standard" sx={{ width: "20%" }}>
            <InputLabel htmlFor="mark-up-claim-to-cost">
              Markup Claim to Cost
            </InputLabel>
            <Input
              id="mark-up-claim-to-cost"
              endAdornment={<InputAdornment position="end">%</InputAdornment>}
              type="number"
              value={markup}
              onChange={(e) => setMarkup(e.target.value)}
            />
          </FormControl>

          {rates.map((r, idx) => (
            <Box
              key={idx}
              sx={{ display: "flex", flexDirection: "column", gap: 1 }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Typography variant="subtitle2">Rate #{idx + 1}</Typography>
                {idx != 0 && (
                  <IconButton
                    size="small"
                    onClick={() => removeRate(idx)}
                    sx={{ color: "red" }}
                  >
                    <ClearIcon />
                  </IconButton>
                )}
              </Box>
              <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
                {["adult", "teen", "child", "infant"].map((type) => (
                  <TextField
                    key={`claim_${type}_${idx}`}
                    label={`${type[0].toUpperCase() + type.slice(1)} Claim`}
                    type="number"
                    size="small"
                    value={r[`claim_${type}`] || ""}
                    onChange={handleRate(idx, `claim_${type}`)}
                  />
                ))}
                <InputText value={ratesheet.CurrencyClaim || ""} disabled />
              </Box>
              <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
                {["adult", "teen", "child", "infant"].map((type) => (
                  <TextField
                    key={`cost_${type}_${idx}`}
                    label={`${type[0].toUpperCase() + type.slice(1)} Cost`}
                    type="number"
                    size="small"
                    value={r[`cost_${type}`] || ""}
                    onChange={handleRate(idx, `cost_${type}`)}
                  />
                ))}
                <InputText value={ratesheet.CurrencyCost || ""} disabled />
              </Box>
            </Box>
          ))}

          <Button startIcon={<AddIcon />} onClick={addRate}>
            Add Rate
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            padding: 2,
          }}
        >
          <Button
            variant="contained"
            sx={{ backgroundColor: colors.success }}
            onClick={handleSave}
            loading={loading}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}
