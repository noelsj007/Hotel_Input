/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Button,
  CircularProgress,
  Alert,
  Typography,
  Paper,
} from "@mui/material";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";

import { colors } from "../../../../Const";

export default function AddRoomDetail({
  open,
  handleClose,
  onSubmit,
  toast,
  currentRoomTypeId,
  showToast,
  stepperMode = false,
  preloadedFormData = null, // New prop for preloaded data
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form options state
  const [fetchLoading, setFetchLoading] = useState(!preloadedFormData?.loaded);
  const [occupanciesOptions, setOccupanciesOptions] = useState(
    preloadedFormData?.occupanciesOptions || []
  );
  const [baseMealPlanOptions, setBaseMealPlanOptions] = useState(
    preloadedFormData?.baseMealPlanOptions || []
  );
  const [availableMealPlanOptions, setAvailableMealPlanOptions] = useState(
    preloadedFormData?.availableMealPlanOptions || []
  );

  const [formData, setFormData] = useState({
    occupancies: [],
    base_meal_plan: "",
    available_meal_plan: [],
  });

  console.log("formData", formData);

  // Use preloaded data if available, otherwise fetch
  useEffect(() => {
    if (preloadedFormData?.loaded) {
      setOccupanciesOptions(preloadedFormData.occupanciesOptions);
      setBaseMealPlanOptions(preloadedFormData.baseMealPlanOptions);
      setAvailableMealPlanOptions(preloadedFormData.availableMealPlanOptions);
      setFetchLoading(false);
      return;
    }

    if (!open && !stepperMode) return;

    // Fallback: fetch data if not preloaded
    const fetchFormDefinition = async () => {
      setFetchLoading(true);
      setError("");

      try {
        const res = await axiosInstance.get("/accom/RoomDetailForm");

        if (res.data && res.data.form) {
          const formData = res.data.form;

          setOccupanciesOptions(formData.occupancies?.options || []);
          setBaseMealPlanOptions(formData.base_meal_plan?.options || []);
          setAvailableMealPlanOptions(
            formData.available_meal_plan?.options || []
          );
        } else {
          throw new Error("Invalid form definition data structure");
        }
      } catch (err) {
        console.error("Error fetching room detail form definition:", err);
        setError(
          err.response?.data?.error ||
            err.message ||
            "Failed to load form options"
        );
        showToast(
          toast,
          "error",
          "Error",
          err.response?.data?.error ||
            err.message ||
            "Failed to load form options"
        );
        setOccupanciesOptions([]);
        setBaseMealPlanOptions([]);
        setAvailableMealPlanOptions([]);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchFormDefinition();
  }, [
    open,
    stepperMode,
    currentRoomTypeId,
    preloadedFormData,
    showToast,
    toast,
  ]);

  // Reset form when dialog opens/closes (only for non-stepper mode)
  useEffect(() => {
    if (open && !stepperMode) {
      setFormData({
        occupancies: [],
        base_meal_plan: "",
        available_meal_plan: [],
      });
      setError("");
    }
  }, [open, stepperMode]);

  // Auto-add base meal plan to available meal plans (behind the scenes)
  useEffect(() => {
    if (formData.base_meal_plan && formData.base_meal_plan !== "") {
      // Only update the internal state, don't modify the visual selection
      // The base meal plan will be added to the payload during submission
    }
  }, [formData.base_meal_plan]);

  const isFormValid = () =>
    Array.isArray(formData.occupancies) &&
    formData.occupancies.length > 0 &&
    !!formData.base_meal_plan;

  const isValidRoomTypeId = () =>
    currentRoomTypeId &&
    !String(currentRoomTypeId).startsWith("generated-id-") &&
    !isNaN(parseInt(currentRoomTypeId, 10));

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBaseMealPlanChange = (e) => {
    const newBaseMealPlan = e.value;
    setFormData((prev) => ({
      ...prev,
      base_meal_plan: newBaseMealPlan,
    }));
  };

  const handleSave = async () => {
    if (!currentRoomTypeId) {
      setError("Room Type ID is missing");
      showToast(toast, "error", "Error", "Room Type ID is missing");
      return;
    }
    if (!isValidRoomTypeId()) {
      setError("Please save the room type first to get a valid ID.");
      showToast(
        toast,
        "error",
        "Error",
        "Please save the room type first to get a valid ID."
      );
      return;
    }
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
        ...formData,
        room_type: parseInt(currentRoomTypeId, 10),
        available_meal_plan: formData.available_meal_plan,
      };

      const response = await onSubmit(payload);

      if (response.status === 201) {
        showToast(
          toast,
          "success",
          "Success",
          "Room Detail created successfully"
        );
        if (!stepperMode) {
          handleClose();
        }
      } else {
        throw new Error("No response received from server");
      }
    } catch (err) {
      console.error("Submit error:", err);
      let errorMessage = "Failed to create room detail";

      // Handle specific database constraint errors
      if (err.response?.data?.error?.includes("Duplicate entry")) {
        errorMessage =
          "A room detail with this configuration already exists for this room type. Please modify your selection or check existing room details.";
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      showToast(toast, "error", "Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Form content component
  const FormContent = () => (
    <Paper elevation={0} sx={{ p: 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!isValidRoomTypeId() && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          This room type has an invalid ID. Please save the room type first to
          get a valid ID.
        </Alert>
      )}

      {/* Match EditRoomDetail layout exactly */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 3,
          mb: 2,
        }}
      >
        <Box sx={{ gridColumn: "1 / -1" }} onClick={(e) => e.stopPropagation()}>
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

        <Box onClick={(e) => e.stopPropagation()}>
          <Typography variant="body1" sx={{ fontWeight: "bold", mb: 1 }}>
            Available Meal Plan(s)
          </Typography>
          <MultiSelect
            value={formData.available_meal_plan}
            options={availableMealPlanOptions}
            onChange={(e) => {
              e?.stopPropagation?.(); // Prevent event bubbling
              handleChange("available_meal_plan", e.value);
            }}
            onShow={(e) => {
              // Ensure panel stays open - check if event exists first
              if (e && typeof e.stopPropagation === "function") {
                e.stopPropagation();
              }
            }}
            optionLabel="label"
            placeholder="Select Available Meal Plans"
            display="chip"
            style={{ width: "100%" }}
            panelStyle={{ minWidth: "100%" }}
            filter={false} // Disable filter if not needed, as it can sometimes cause issues
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
        {!stepperMode && (
          <Button variant="outlined" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading || !isFormValid() || !isValidRoomTypeId()}
          sx={{ backgroundColor: colors.success }}
        >
          {loading ? (
            <CircularProgress size={24} />
          ) : stepperMode ? (
            "Save & Next"
          ) : (
            "Create Room Detail"
          )}
        </Button>
      </Box>
    </Paper>
  );

  // If in stepper mode, return just the form content without dialog wrapper
  if (stepperMode) {
    if (fetchLoading) {
      return (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
        </Box>
      );
    }

    return <FormContent />;
  }

  // Dialog mode rendering
  if (fetchLoading) {
    return (
      <Dialog
        header="Add Room Detail"
        visible={open}
        onHide={handleClose}
        style={{ width: "80vw" }}
        breakpoints={{ "960px": "90vw", "640px": "95vw" }}
      >
        <Box sx={{ padding: 2 }}>
          <Box sx={{ minHeight: "50vh", marginTop: 0 }}>
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
              <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
            </Box>
          </Box>
        </Box>
      </Dialog>
    );
  }

  return (
    <Dialog
      header="Add Room Detail"
      visible={open}
      onHide={handleClose}
      style={{ width: "80vw" }}
      breakpoints={{ "960px": "90vw", "640px": "95vw" }}
    >
      <Box sx={{ padding: 2 }}>
        <Box sx={{ minHeight: "50vh", marginTop: 0 }}>
          <FormContent />
        </Box>
      </Box>
    </Dialog>
  );
}
