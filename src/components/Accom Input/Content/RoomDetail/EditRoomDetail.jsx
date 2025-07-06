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
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";

import { colors } from "../../../../Const";

export default function EditRoomDetail({
  roomDetailData,
  showToast,
  toast,
  onUpdated,
  preloadedFormData = null, // New prop for preloaded data
  preloadedRoomDetailData = null, // New prop for preloaded room detail data
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roomTypeId = roomDetailData?.RoomDetailRoomType?.RoomTypeId;
  const roomDetailId = roomDetailData?.RoomDetailId;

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

  // Use preloaded data if available, otherwise fetch
  useEffect(() => {
    if (preloadedFormData?.loaded) {
      setOccupanciesOptions(preloadedFormData.occupanciesOptions);
      setBaseMealPlanOptions(preloadedFormData.baseMealPlanOptions);
      setAvailableMealPlanOptions(preloadedFormData.availableMealPlanOptions);
      setFetchLoading(false);
      return;
    }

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
        setOccupanciesOptions([]);
        setBaseMealPlanOptions([]);
        setAvailableMealPlanOptions([]);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchFormDefinition();
  }, [roomTypeId, preloadedFormData]);

  useEffect(() => {
    if (roomDetailData) {
      // Use preloaded room detail data if available, otherwise use the passed roomDetailData
      let dataToUse = roomDetailData;

      if (preloadedRoomDetailData?.loaded && roomDetailId) {
        const preloadedData =
          preloadedRoomDetailData.byRoomDetailId[roomDetailId];
        if (preloadedData) {
          dataToUse = preloadedData;
        }
      }

      // Handle different possible data structures
      const occupancies =
        dataToUse.Occupancies?.map((o) => {
          if (typeof o === "object" && o.OccupancyId) {
            return o.OccupancyId;
          }
          return o;
        }) ||
        dataToUse.occupancies ||
        [];

      const baseMealPlan =
        dataToUse.BaseMealPlan?.MealPlanId ||
        dataToUse.base_meal_plan ||
        dataToUse.BaseMealPlanId ||
        "";

      const availableMealPlans =
        (dataToUse.AvailableMealPlan || dataToUse.AvailableMealPlans)?.map(
          (p) => {
            if (typeof p === "object" && p.MealPlanId) {
              return p.MealPlanId;
            }
            return p;
          }
        ) ||
        dataToUse.available_meal_plan ||
        dataToUse.AvailableMealPlanIds ||
        [];

      setFormData({
        occupancies: occupancies,
        base_meal_plan: baseMealPlan,
        available_meal_plan: availableMealPlans,
      });
    }
  }, [roomDetailData, preloadedRoomDetailData, roomDetailId]);

  const isFormValid = () =>
    Array.isArray(formData.occupancies) &&
    formData.occupancies.length > 0 &&
    !!formData.base_meal_plan;

  const handleBaseMealPlanChange = (e) => {
    const newBaseMealPlan = e.value;
    setFormData((prev) => ({
      ...prev,
      base_meal_plan: newBaseMealPlan,
    }));
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!roomDetailData || !roomDetailId) {
      setError("Room detail data is missing");
      showToast(toast, "error", "Error", "Room detail data is missing");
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
        room_type: roomTypeId,
      };

      const response = await axiosInstance.put(
        `/accom/RoomDetail?RoomDetailId=${roomDetailId}`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );
      if (response.status >= 200 && response.status < 300) {
        if (onUpdated) {
          const updatedDetail = {
            ...roomDetailData,
            Occupancies: formData.occupancies.map((id) => ({
              OccupancyId: id,
            })),
            BaseMealPlan: { MealPlanId: formData.base_meal_plan },
            AvailableMealPlans: formData.available_meal_plan.map((id) => ({
              MealPlanId: id,
            })),
          };
          onUpdated(updatedDetail, roomDetailId);
        }
      } else {
        throw new Error("Unexpected response status: " + response.status);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "Failed to update room detail"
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
      {!roomDetailData && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Room Detail data is missing.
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
            optionValue="value"
            placeholder="Select Occupancies"
            display="chip"
            style={{ width: "100%" }}
            showSelectAll={true}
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
            optionValue="value"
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
            optionValue="value"
            placeholder="Select Available Meal Plans"
            display="chip"
            style={{ width: "100%" }}
            showSelectAll={true}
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
          {loading ? <CircularProgress size={24} /> : "Save & Next"}
        </Button>
      </Box>
    </Paper>
  );
}
