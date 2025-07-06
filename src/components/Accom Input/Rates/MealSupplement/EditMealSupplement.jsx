/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { FloatLabel } from "primereact/floatlabel";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";

import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";

import { colors } from "../../../../Const";
import { formatDate, de_formatDate, formatPeriods } from "../../../../Helper";

const EditMealSupplement = ({
  open,
  handleClose,
  form,
  fetchMealSupplement,
  showToast,
  toast,
  editRow,
}) => {
  const ratesheet = JSON.parse(sessionStorage.getItem("selectedRateSheet"));
  const ratesheetDateFrom = new Date(ratesheet.ValidFrom);
  const ratesheetDateTo = new Date(ratesheet.ValidTo);
  const [markup, setMarkup] = useState(ratesheet.Markup);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    mealPlan: false,
    periods: false,
  });

  const [mealPlan, setMealPlan] = useState(editRow.MealPlan.MealPlanId);
  const [villaType, setVillaType] = useState(
    editRow.IsVilla ? "villa" : "room"
  );
  const [isWeb, setIsWeb] = useState(editRow.IsWeb);
  const [rate, setRate] = useState({
    claimAdult: editRow.ClaimAdultRate,
    claimTeen: editRow.ClaimTeenRate,
    claimChild: editRow.ClaimChildRate,
    claimInfant: editRow.ClaimInfantRate,
    costAdult: editRow.CostAdultRate,
    costTeen: editRow.CostTeenRate,
    costChild: editRow.CostChildRate,
    costInfant: editRow.CostInfantRate,
  });
  const [periods, setPeriods] = useState(
    Array.isArray(editRow.Validity)
      ? editRow.Validity.map((v) => ({
          ValidFrom: new Date(v.ValidFrom),
          ValidTo: new Date(v.ValidTo),
        }))
      : editRow.Validity || []
  );
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);

  const handleRemovePeriod = (index) => {
    setPeriods(periods.filter((_, i) => i !== index));
  };

  // Handle clicking on a validity period to edit it
  const handleValidityClick = (validity, index) => {
    setDateFrom(validity.ValidFrom);
    setDateTo(validity.ValidTo);
    // Remove the validity from the list since we're editing it
    handleRemovePeriod(index);
  };

  // Auto-add validity when both dates are selected
  const handleDateToChange = (e) => {
    setDateTo(e.value);
    // Auto-add validity when both dates are selected
    if (dateFrom && e.value) {
      if (dateFrom > e.value) {
        showToast(toast, "error", "Error", "Invalid period selection");
        return;
      }
      setPeriods((prevPeriods) => [
        ...prevPeriods,
        {
          ValidFrom: new Date(dateFrom),
          ValidTo: new Date(e.value),
        },
      ]);
      // Clear the date fields after adding
      setDateFrom(null);
      setDateTo(null);
    }
  };

  // Unselect/Undo: Put the current date range back to validity and clear inputs
  const unselectDateRange = () => {
    // If both dates are selected, put them back in the validity list
    if (dateFrom && dateTo) {
      setPeriods((prevPeriods) => [
        ...prevPeriods,
        {
          ValidFrom: de_formatDate(dateFrom),
          ValidTo: de_formatDate(dateTo),
        },
      ]);
    }
    // Clear the input fields
    setDateFrom(null);
    setDateTo(null);
  };

  const handleClaim = (e, type) => {
    setRate((prevRate) => ({
      ...prevRate,
      [`claim${type}`]: e.value,
      [`cost${type}`]: e.value - (e.value * (markup || 0)) / 100,
    }));
  };

  const createMealSupplement = async (isVilla) => {
    const MealSuppData = {
      RateSheet: ratesheet.RateSheetId,
      plan: mealPlan,
      is_web: isWeb,
      is_villa: isVilla,
      validity: formatPeriods(periods),
      claim_adult_rate: rate.claimAdult || 0,
      claim_teen_rate: rate.claimTeen || 0,
      claim_child_rate: rate.claimChild || 0,
      claim_infant_rate: rate.claimInfant || 0,
      cost_adult_rate: rate.costAdult || 0,
      cost_teen_rate: rate.costTeen || 0,
      cost_child_rate: rate.costChild || 0,
      cost_infant_rate: rate.costInfant || 0,
    };

    const response = await axiosInstance.post(
      "/accom/MealSupplement",
      MealSuppData
    );
    return response;
  };

  const updateMealSupplement = async () => {
    const MealSuppData = {
      RateSheet: ratesheet.RateSheetId,
      plan: mealPlan,
      is_web: isWeb,
      is_villa: villaType === "villa",
      validity: formatPeriods(periods),
      claim_adult_rate: rate.claimAdult || 0,
      claim_teen_rate: rate.claimTeen || 0,
      claim_child_rate: rate.claimChild || 0,
      claim_infant_rate: rate.claimInfant || 0,
      cost_adult_rate: rate.costAdult || 0,
      cost_teen_rate: rate.costTeen || 0,
      cost_child_rate: rate.costChild || 0,
      cost_infant_rate: rate.costInfant || 0,
    };

    const response = await axiosInstance.put(
      `/accom/MealSupplement?MealSupplementId=${editRow.MealSupplementId}`,
      MealSuppData
    );
    return response;
  };

  const handleEdit = async () => {
    setLoading(true);
    let hasError = false;

    if (!mealPlan) {
      setErrors((prevErrors) => ({ ...prevErrors, mealPlan: true }));
      hasError = true;
    }
    if (!periods || periods.length === 0) {
      setErrors((prevErrors) => ({ ...prevErrors, periods: true }));
      hasError = true;
    }

    if (hasError) {
      setLoading(false);
      showToast(toast, "error", "Error", "Please fill all fields");
      return;
    }

    try {
      if (villaType === "both") {
        // First update the current entry to be a Room entry
        const currentUpdateData = {
          RateSheet: ratesheet.RateSheetId,
          plan: mealPlan,
          is_web: isWeb,
          is_villa: false, // Make current entry a Room
          validity: periods,
          claim_adult_rate: rate.claimAdult || 0,
          claim_teen_rate: rate.claimTeen || 0,
          claim_child_rate: rate.claimChild || 0,
          claim_infant_rate: rate.claimInfant || 0,
          cost_adult_rate: rate.costAdult || 0,
          cost_teen_rate: rate.costTeen || 0,
          cost_child_rate: rate.costChild || 0,
          cost_infant_rate: rate.costInfant || 0,
        };

        const updateResponse = await axiosInstance.put(
          `/accom/MealSupplement?MealSupplementId=${editRow.MealSupplementId}`,
          currentUpdateData
        );

        // Then create a new Villa entry
        const villaResponse = await createMealSupplement(true);

        if (updateResponse.status === 200 && villaResponse.status === 201) {
          await fetchMealSupplement();
          showToast(
            toast,
            "success",
            "Success",
            "Updated current entry to Room and created Villa entry"
          );
          handleClose();
        } else {
          const errorDetails =
            updateResponse.status !== 200
              ? updateResponse.data.details
              : villaResponse.data.details;
          showToast(toast, "error", "Error", errorDetails);
        }
      } else {
        // Regular update
        const response = await updateMealSupplement();

        if (response.status === 200) {
          await fetchMealSupplement();
          showToast(toast, "success", "Success", "Meal Supplement updated");
          handleClose();
        } else {
          showToast(toast, "error", "Error", response.data.details);
        }
      }
    } catch (error) {
      console.error(
        "Error:",
        error.response ? error.response.data : error.message
      );
      showToast(
        toast,
        "error",
        "Error",
        error.response
          ? String(error.response.data.details)
          : String(error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header={"Edit Meal Supplement: " + editRow.MealSupplementId}
      visible={open}
      style={{ display: "flex", width: "60%", minHeight: "50%" }}
      onHide={handleClose}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {/* Type Section - Top Row */}
        <FormControl component="fieldset" sx={{ mb: 2 }}>
          <FormLabel component="legend" sx={{ fontSize: "0.875rem", mb: 1 }}>
            Type
          </FormLabel>
          <RadioGroup
            row
            value={villaType}
            onChange={(e) => setVillaType(e.target.value)}
          >
            <FormControlLabel
              value="room"
              control={<Radio size="small" />}
              label="For Room"
              sx={{ "& .MuiFormControlLabel-label": { fontSize: "0.875rem" } }}
            />
            <FormControlLabel
              value="villa"
              control={<Radio size="small" />}
              label="For Villa"
              sx={{ "& .MuiFormControlLabel-label": { fontSize: "0.875rem" } }}
            />
            <FormControlLabel
              value="both"
              control={<Radio size="small" />}
              label="Both (Villa and Room)"
              sx={{ "& .MuiFormControlLabel-label": { fontSize: "0.875rem" } }}
            />
          </RadioGroup>
        </FormControl>

        {/* Second Row - Meal Plan, Markup, Is Web */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
          <FloatLabel style={{ width: "30%" }}>
            <Dropdown
              value={mealPlan}
              onChange={(e) => setMealPlan(e.value)}
              options={form.plan.options}
              optionLabel="label"
              checkmark={true}
              highlightOnSelect={false}
              style={{ width: "100%" }}
            />
            <label htmlFor="MealPlan">Meal Plan</label>
          </FloatLabel>
          <FloatLabel>
            <InputNumber
              id="markup-input"
              value={markup}
              onValueChange={(e) => setMarkup(e.value)}
              mode="decimal"
              suffix="%"
              minFractionDigits={2}
              maxFractionDigits={2}
            />
            <label htmlFor="markup-input">Markup</label>
          </FloatLabel>
          <Box>
            <Checkbox
              style={{ marginRight: 4 }}
              inputId="is_web"
              checked={isWeb}
              onChange={(e) => setIsWeb(e.checked)}
            />
            <label htmlFor="is_web">Is Web</label>
          </Box>
        </Box>

        <Box className="TravelPeriod">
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
              style={{
                border: errors.periods ? `1px solid ${colors.alert}` : "",
              }}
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
              style={{
                border: errors.periods ? `1px solid ${colors.alert}` : "",
              }}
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
          <List sx={{ width: "100%", mt: 2 }}>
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
                onClick={() => handleValidityClick(period, index)}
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

        {/* Claim Inputs */}
        <Box sx={{ display: "flex", gap: 3 }}>
          {["Adult", "Teen", "Child", "Infant"].map((type) => (
            <FloatLabel key={`claim${type}`}>
              <InputNumber
                id={`claim${type}`}
                value={rate[`claim${type}`]}
                onValueChange={(e) => handleClaim(e, type)}
                minFractionDigits={2}
              />
              <label htmlFor={`claim${type}`}>{type} Claim</label>
            </FloatLabel>
          ))}
          <InputText value={ratesheet.CurrencyClaim} disabled />
        </Box>

        {/* Cost Inputs */}
        <Box sx={{ display: "flex", gap: 3 }}>
          {["Adult", "Teen", "Child", "Infant"].map((type) => (
            <FloatLabel key={`cost${type}`}>
              <InputNumber
                id={`cost${type}`}
                value={rate[`cost${type}`]}
                onValueChange={(e) =>
                  setRate((prevRate) => ({
                    ...prevRate,
                    [`cost${type}`]: e.value,
                  }))
                }
                minFractionDigits={2}
              />
              <label htmlFor={`cost${type}`}>{type} Cost</label>
            </FloatLabel>
          ))}
          <InputText value={ratesheet.CurrencyCost} disabled />
        </Box>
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
          sx={{ backgroundColor: colors.success, mt: 2 }}
          onClick={handleEdit}
          loading={loading}
        >
          Update
        </Button>
      </Box>
    </Dialog>
  );
};

export default EditMealSupplement;
