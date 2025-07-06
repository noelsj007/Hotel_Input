/* eslint-disable react/prop-types */
import { useState } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Button,
  CircularProgress,
  Alert,
  Typography,
  Paper,
} from "@mui/material";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { colors } from "../../../../Const";

export default function CreateRoomDetail({
  roomType,
  roomTypeId,
  setRoomDetail,
  showToast,
  toast,
  onNext,
  stepperMode = true,
  preloadedFormData = null, // New prop for preloaded data
}) {
  const effectiveRoomTypeId =
    roomTypeId || roomType?.RoomTypeId || roomType?.id_roomtype;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form options state
  const [fetchLoading] = useState(!preloadedFormData?.loaded);
  const [occupanciesOptions] = useState(
    preloadedFormData?.occupanciesOptions || []
  );
  const [baseMealPlanOptions] = useState(
    preloadedFormData?.baseMealPlanOptions || []
  );
  const [availableMealPlanOptions] = useState(
    preloadedFormData?.availableMealPlanOptions || []
  );

  const [formData, setFormData] = useState({
    occupancies: [],
    base_meal_plan: "",
    available_meal_plan: [],
    name: roomType?.room_name || roomType?.RoomTypeName || "",
  });

  const isFormValid = () =>
    Array.isArray(formData.occupancies) &&
    formData.occupancies.length > 0 &&
    !!formData.base_meal_plan;

  const handleBaseMealPlanChange = (e) => {
    const newBaseMealPlan = e.value;
    // REMOVED: Auto-adding logic - let user manually select available meal plans
    setFormData((prev) => ({
      ...prev,
      base_meal_plan: newBaseMealPlan,
    }));
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!isFormValid()) {
      setError(
        "Please complete all required fields (Occupancies and Base Meal Plan)"
      );
      showToast(
        toast,
        "error",
        "Validation Error",
        "Please select Occupancies and Base Meal Plan"
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        room_type: effectiveRoomTypeId,
        occupancies: formData.occupancies,
        base_meal_plan: formData.base_meal_plan,
        available_meal_plan: formData.available_meal_plan,
        name: formData.name,
      };

      const response = await axiosInstance.post("/accom/RoomDetail", payload);

      if (response.status === 201 || response.status === 200) {
        const newRoomDetail = response.data.roomdetail || response.data;
        showToast(
          toast,
          "success",
          "Success",
          "Room Detail created successfully"
        );
        setRoomDetail(newRoomDetail);
        onNext();
      } else {
        throw new Error("Unexpected response status: " + response.status);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "Failed to create room detail"
      );
      showToast(
        toast,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
      </Box>
    );
  }

  return (
    <Paper elevation={0} sx={{ p: 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!effectiveRoomTypeId && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Room Type information is missing. Please go back to the first step.
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 3,
          mb: 2,
        }}
      >
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1 }}>
            Occupancies *
          </Typography>
          <MultiSelect
            value={formData.occupancies}
            options={occupanciesOptions}
            onChange={(e) => handleChange("occupancies", e.value)}
            optionLabel="label"
            placeholder="Select Occupancies"
            display="chip"
            style={{ width: "100%" }}
          />
        </Box>

        <Box>
          <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1 }}>
            Base Meal Plan *
          </Typography>
          <Dropdown
            value={formData.base_meal_plan}
            options={baseMealPlanOptions}
            onChange={handleBaseMealPlanChange}
            optionLabel="label"
            placeholder="Select Base Meal Plan"
            style={{ width: "100%" }}
          />
        </Box>

        <Box>
          <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1 }}>
            Available Meal Plan(s)
          </Typography>
          <MultiSelect
            value={formData.available_meal_plan}
            options={availableMealPlanOptions}
            onChange={(e) => handleChange("available_meal_plan", e.value)}
            optionLabel="label"
            placeholder="Select Available Meal Plans"
            display="chip"
            style={{ width: "100%" }}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading || !isFormValid()}
          sx={{ backgroundColor: colors.success }}
        >
          {loading ? (
            <CircularProgress size={24} />
          ) : stepperMode ? (
            "Save & Next"
          ) : (
            "Save"
          )}
        </Button>
      </Box>
    </Paper>
  );
}
