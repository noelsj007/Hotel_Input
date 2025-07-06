/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import { Dialog } from "primereact/dialog";
import {
  Button,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { Calendar } from "primereact/calendar";
import { FloatLabel } from "primereact/floatlabel";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { InputTextarea } from "primereact/inputtextarea";

import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";

import InputCombinationPax from "../../Accom Mini Components/InputCombinationPax";

import { colors } from "../../../../Const";
import { formatDate, de_formatDate, formatPeriods } from "../../../../Helper";

const DuplicateRoomTariff = ({
  open,
  handleClose,
  form,
  editRow,
  fetchRoomTariffs,
  toast,
  showToast,
}) => {
  const ratesheet =
    JSON.parse(sessionStorage.getItem("selectedRateSheet")) || {};
  const ratesheetDateFrom = new Date(ratesheet.ratesheetDateFrom);
  const ratesheetDateTo = new Date(ratesheet.ratesheetDateTo);

  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);

  const [tariff, setTariff] = useState({
    RoomDetail: editRow.RoomDetail || {},
    Occupancy: editRow.Occupancy || {},
    ClaimAdultRate: editRow.ClaimAdultRate || 0,
    ClaimTeenRate: editRow.ClaimTeenRate || 0,
    ClaimChildRate: editRow.ClaimChildRate || 0,
    ClaimInfantRate: editRow.ClaimInfantRate || 0,
    CostAdultRate: editRow.CostAdultRate || 0,
    CostTeenRate: editRow.CostTeenRate || 0,
    CostChildRate: editRow.CostChildRate || 0,
    CostInfantRate: editRow.CostInfantRate || 0,
    MinStay: editRow.MinStay || 1,
    ClientCategory: editRow.ClientCategory || {},
    TariffType: editRow.TariffType,
    MinPax: editRow.MinPax || 0,
    Remarks: editRow.Remarks,
    Combinations: editRow.Combinations || [],
    Validity: Array.isArray(editRow.Validity)
      ? editRow.Validity.map((v) => ({
          ValidFrom: new Date(v.ValidFrom),
          ValidTo: new Date(v.ValidTo),
        }))
      : [],
    IsWeb: editRow.IsWeb,
    RateSheet: ratesheet.RateSheetId,
  });

  const [errors, setErrors] = useState({
    Occupancy: false,
    ClientCategory: false,
    TariffType: false,
    MinPax: false,
    MinStay: false,
    Combinations: false,
    Validity: false,
  });

  const [loading, setLoading] = useState(false);

  const handleRemovePeriod = (index) => {
    setTariff((prevTariff) => ({
      ...prevTariff,
      Validity: prevTariff.Validity.filter((_, i) => i !== index),
    }));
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
      setTariff((prevTariff) => ({
        ...prevTariff,
        Validity: [
          ...prevTariff.Validity,
          {
            ValidFrom: dateFrom,
            ValidTo: e.value,
          },
        ],
      }));
      // Clear the date fields after adding
      setDateFrom(null);
      setDateTo(null);
    }
  };

  // Unselect/Undo: Put the current date range back to validity and clear inputs
  const unselectDateRange = () => {
    // If both dates are selected, put them back in the validity list
    if (dateFrom && dateTo) {
      setTariff((prevTariff) => ({
        ...prevTariff,
        Validity: [
          ...prevTariff.Validity,
          {
            ValidFrom: dateFrom,
            ValidTo: dateTo,
          },
        ],
      }));
    }
    // Clear the input fields
    setDateFrom(null);
    setDateTo(null);
  };

  const handleValueUpdate = (key, value) => {
    setTariff((prevTariff) => ({
      ...prevTariff,
      [key]: value,
    }));
  };

  const handleCombination = (action, combination, index) => {
    setTariff((prevTariff) => {
      const updatedCombinations = [...prevTariff.Combinations];

      switch (action) {
        case "ADD":
          updatedCombinations.unshift(combination);
          break;

        case "DELETE":
          updatedCombinations.splice(index, 1);
          break;

        case "UPDATE":
          updatedCombinations[index] = combination;
          break;

        default:
          return prevTariff;
      }

      return {
        ...prevTariff,
        Combinations: updatedCombinations,
      };
    });
  };

  const handleDuplicate = async () => {
    setLoading(true);
    try {
      const newErrors = {
        Occupancy: !tariff.Occupancy?.OccupancyId,
        ClientCategory: !tariff.ClientCategory?.ClientCategoryId,
        TariffType: !tariff.TariffType,
        MinPax: !tariff.MinPax,
        MinStay: !tariff.MinStay,
        Combinations: tariff.Combinations.length === 0,
        Validity: tariff.Validity.length === 0,
      };

      if (Object.values(newErrors).includes(true)) {
        setErrors(newErrors);
        showToast(
          toast,
          "error",
          "Validation Error",
          "Please fill all mandatory fields."
        );
        return;
      }

      const data = {
        room_detail: tariff.RoomDetail.RoomDetailId,
        occupancy: tariff.Occupancy.OccupancyId,
        client_category: tariff.ClientCategory.ClientCategoryId,
        tariff_type: tariff.TariffType,
        claim_adult_rate: tariff.ClaimAdultRate,
        claim_child_rate: tariff.ClaimChildRate,
        claim_teen_rate: tariff.ClaimTeenRate,
        claim_infant_rate: tariff.ClaimInfantRate,
        cost_adult_rate: tariff.CostAdultRate,
        cost_child_rate: tariff.CostChildRate,
        cost_teen_rate: tariff.CostTeenRate,
        cost_infant_rate: tariff.CostInfantRate,
        minimum_pax_count: tariff.MinPax,
        combination_pax: tariff.Combinations,
        minimum_stay: tariff.MinStay,
        currency_claim: ratesheet.CurrencyClaim,
        currency_cost: ratesheet.CurrencyCost,
        booking_room_period: [],
        validity: formatPeriods(tariff.Validity),
        RateSheet: ratesheet.RateSheetId,
        remarks: tariff.Remarks,
        is_web: tariff.IsWeb,
      };

      // Use POST instead of PUT for duplication (creating new tariff)
      const response = await axiosInstance.post(`/accom/RoomTariff`, data);

      if (response.status === 201) {
        const controller = new AbortController();
        await fetchRoomTariffs(controller);
        showToast(toast, "success", "Success", "Room Tariff Duplicated");
        handleClose();
      } else {
        showToast(toast, "error", "Error", "Error to Duplicate Room Tariff");
      }
    } catch (error) {
      console.error(
        "Error:",
        error.response ? error.response.data : error.message
      );
      showToast(toast, "error", "Error", "Error to duplicate Room Tariff");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      header={
        <span>
          Duplicate Room Tariff -{" "}
          {tariff.RoomDetail?.RoomDetailName || "Unknown Room"} -{" "}
          <span style={{ color: colors.unable, fontSize: "20px" }}>
            {editRow.RoomTariffId}
          </span>
        </span>
      }
      visible={open}
      style={{ width: "65%", height: "85%" }}
      onHide={() => handleClose(false)}
    >
      <Box
        sx={{ display: "flex", flexDirection: "column", width: "100%", gap: 2 }}
      >
        <Box
          className="Validity"
          sx={{ display: "flex", flexDirection: "column", width: "100%" }}
        >
          <Typography variant="h6">Validity</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Calendar
              value={dateFrom}
              onChange={(e) => setDateFrom(e.value)}
              showIcon
              dateFormat="dd/mm/yy"
              placeholder="Date Start"
              minDate={ratesheetDateFrom}
              maxDate={ratesheetDateTo}
              style={{
                border: errors.Validity ? `1px solid ${colors.alert}` : "",
              }}
            />

            <Calendar
              value={dateTo}
              onChange={handleDateToChange}
              showIcon
              dateFormat="dd/mm/yy"
              placeholder="Date End"
              minDate={dateFrom || ratesheetDateFrom}
              maxDate={ratesheetDateTo}
              viewDate={dateFrom || ratesheetDateFrom}
              style={{
                border: errors.Validity ? `1px solid ${colors.alert}` : "",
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
          <List sx={{ width: "100%" }}>
            {tariff.Validity.map((validity, index) => (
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
                onClick={() => handleValidityClick(validity, index)}
              >
                <ListItemText
                  primary={`From: ${formatDate(
                    validity.ValidFrom
                  )} - To: ${formatDate(validity.ValidTo)}`}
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

        {/* Rates Section */}
        <Box
          className="Rates"
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        >
          <Typography variant="h6">Rates</Typography>
          {["Claim", "Cost"].map((type) => (
            <Box
              key={type}
              sx={{ display: "flex", flexDirection: "row", gap: 2 }}
            >
              {["Adult", "Teen", "Child", "Infant"].map((group) => {
                const key = `${type}${group}Rate`;
                return (
                  <FloatLabel key={key}>
                    <InputNumber
                      value={tariff[key]}
                      onValueChange={(e) => handleValueUpdate(key, e.value)}
                      minFractionDigits={2}
                    />
                    <label htmlFor={key}>
                      {group} {type}
                    </label>
                  </FloatLabel>
                );
              })}
              <InputText value={ratesheet[`Currency${type}`] || ""} disabled />
            </Box>
          ))}
        </Box>

        {/* Conditions Section */}
        <Box
          className="Condition"
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}
        >
          <Typography variant="h6">Conditions</Typography>
          <Box
            className="Conditions"
            sx={{ display: "flex", flexDirection: "column", gap: 3 }}
          >
            <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
              <Box sx={{ width: "33%" }}>
                <FloatLabel>
                  <Dropdown
                    style={{
                      border: errors.ClientCategory
                        ? `1px solid ${colors.alert}`
                        : "",
                      width: "100%",
                    }}
                    options={form?.client_category?.options || []}
                    optionLabel="label"
                    optionValue="value"
                    checkmark
                    highlightOnSelect={false}
                    value={tariff.ClientCategory?.ClientCategoryId}
                    onChange={(e) => {
                      const selectedCategory =
                        form?.client_category?.options.find(
                          (cat) => cat.value === e.value
                        );
                      handleValueUpdate("ClientCategory", {
                        ClientCategoryId: selectedCategory?.value,
                        ClientCategoryName: selectedCategory?.label,
                      });
                    }}
                  />
                  <label htmlFor="ClientCategory">Client Category</label>
                </FloatLabel>
              </Box>
              <Box sx={{ width: "33%" }}>
                <FloatLabel>
                  <Dropdown
                    style={{
                      border: errors.Occupancy
                        ? `1px solid ${colors.alert}`
                        : "",
                      width: "100%",
                    }}
                    options={form?.occupancy?.options || []}
                    optionLabel="label"
                    optionValue="value"
                    checkmark
                    highlightOnSelect={false}
                    value={tariff.Occupancy?.OccupancyId}
                    onChange={(e) => {
                      const selectedOccupancy = form?.occupancy?.options.find(
                        (cat) => cat.value === e.value
                      );
                      handleValueUpdate("Occupancy", {
                        OccupancyId: selectedOccupancy?.value,
                        OccupancyName: selectedOccupancy?.label,
                      });
                    }}
                  />
                  <label htmlFor="Occupancy">Occupancy</label>
                </FloatLabel>
              </Box>
              <Box sx={{ width: "33%" }}>
                <FloatLabel>
                  <Dropdown
                    style={{
                      border: errors.TariffType
                        ? `1px solid ${colors.alert}`
                        : "",
                      width: "100%",
                    }}
                    options={form?.tariff_type?.options || []}
                    optionLabel="label"
                    optionValue="value"
                    checkmark
                    highlightOnSelect={false}
                    value={tariff.TariffType}
                    onChange={(e) => {
                      handleValueUpdate("TariffType", e.value);
                    }}
                  />
                  <label htmlFor="TariffType">Tariff Type</label>
                </FloatLabel>
              </Box>
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 2,
                alignItems: "center",
              }}
            >
              <FloatLabel>
                <InputNumber
                  minFractionDigits={0}
                  value={tariff.MinStay}
                  onValueChange={(e) => handleValueUpdate("MinStay", e.value)}
                />
                <label htmlFor="MinStay">Minimum Stay</label>
              </FloatLabel>
              <FloatLabel>
                <InputNumber
                  minFractionDigits={0}
                  value={tariff.MinPax}
                  onValueChange={(e) => handleValueUpdate("MinPax", e.value)}
                />
                <label htmlFor="MinPax">Minimum Pax</label>
              </FloatLabel>
              <Box>
                <Checkbox
                  style={{ marginRight: 4 }}
                  checked={tariff.IsWeb}
                  onChange={(e) => handleValueUpdate("IsWeb", e.checked)}
                />
                <label htmlFor="IsWeb">Is Web</label>
              </Box>
            </Box>
            <InputTextarea
              placeholder="Remarks"
              rows={3}
              cols={1}
              value={tariff.Remarks}
              onChange={(e) => handleValueUpdate("Remarks", e.target.value)}
            />
            <InputCombinationPax
              combinations={tariff.Combinations}
              handleCombinationChange={handleCombination}
              errorStatus={errors.Combinations}
            />
          </Box>
        </Box>
        <Button
          variant="contained"
          sx={{ backgroundColor: colors.success, mt: 2 }}
          onClick={handleDuplicate}
          loading={loading}
        >
          Duplicate
        </Button>
      </Box>
    </Dialog>
  );
};

export default DuplicateRoomTariff;
