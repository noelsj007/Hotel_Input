/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from '../../AuthMidleware'; // Your custom axios instance
import {
  Box,
  FormControl,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Typography,
} from "@mui/material";
import { Dropdown } from 'primereact/dropdown';
import { colors } from "../../Const";
import InputCombinationPax from "../MiniComponents/InputCombinationPax";

export default function RoomTariffGeneralInfo({
  roomDetailId,
  selectedOccupancies = [],
  onSave,
  toast,
  mockMode = false
}) {
  // STATE
  const [fetchLoading, setFetchLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formOptions, setFormOptions] = useState({
    occupancyOptions: [],
    clientCategoryOptions: [],
    tariffTypeOptions: [],
  });
  const [formData, setFormData] = useState(getEmptyForm());

  // FETCH dropdown options on mount or roomDetailId change
  useEffect(() => {
    async function fetchOptions() {
      setFetchLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get("/accom/RoomTariffGeneralInfoForm", {
          params: { RoomDetailId: roomDetailId },
        });
        const data = res.data?.form || res.data;
        setFormOptions({
          occupancyOptions: data.occupancy?.options || data.occupancyOptions || [],
          clientCategoryOptions: data.client_category?.options || data.clientCategoryOptions || [],
          tariffTypeOptions: data.tariff_type?.options || data.tariffTypeOptions || [],
        });
      } catch {
        setError("Failed to load dropdown options");
      } finally {
        setFetchLoading(false);
      }
    }
    if (roomDetailId && !mockMode) fetchOptions();
  }, [roomDetailId, mockMode]);

  // FILTER occupancies if needed
  const filteredOccupancyOptions = selectedOccupancies?.length
    ? formOptions.occupancyOptions.filter(opt => selectedOccupancies.includes(opt.value))
    : formOptions.occupancyOptions;
  const effectiveOccupancyOptions = filteredOccupancyOptions.length
    ? filteredOccupancyOptions
    : formOptions.occupancyOptions;

  // FORM helpers
  function getEmptyForm() {
    return {
      occupancy: "",
      client_category: "",
      tariff_type: "",
      minimum_pax_count: 1,
      minimum_stay: 1,
      combination_pax: [],
    };
  }

  const handleDropdownChange = (e, name) => {
    setFormData(prev => ({
      ...prev,
      [name]: e.value,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCombination = (action, data, index) => {
    let updated = [...formData.combination_pax];
    if (action === "ADD") {
      updated.push(data);
    } else if (action === "UPDATE" && index !== undefined) {
      updated[index] = data;
    } else if (action === "DELETE" && index !== undefined) {
      updated = updated.filter((_, i) => i !== index);
    }
    setFormData(prev => ({
      ...prev,
      combination_pax: updated,
    }));
  };

  // SAVE handler (single add only)
  const handleSave = async () => {
    if (mockMode) {
      toast?.("success", "Mock save");
      setFormData(getEmptyForm());
      return;
    }
    if (!roomDetailId || !formData.occupancy || !formData.client_category || !formData.tariff_type || formData.combination_pax.length === 0) {
      setError("Please fill all required fields and add at least one combination.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      // Prepare payload as expected by backend
      const payload = {
        room_detail: roomDetailId,
        occupancy: formData.occupancy,
        client_category: formData.client_category,
        tariff_type: formData.tariff_type,
        minimum_pax_count: formData.minimum_pax_count,
        minimum_stay: formData.minimum_stay,
        combination_pax: formData.combination_pax.map(c => c.id || c.CombinationId || c), // adapt as needed
      };
      await axiosInstance.post("/accom/RoomTariffGeneralInfo", payload);
      toast?.("success", "Tariff information saved");
      setFormData(getEmptyForm());
      onSave?.();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save tariff info");
      toast?.("error", err.response?.data?.error || "Failed to save tariff info");
    } finally {
      setLoading(false);
    }
  };

  // UI
  if (fetchLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {error && <Alert severity="error">{error}</Alert>}
      {!roomDetailId && (
        <Alert severity="error">
          Room Detail ID is missing. Please create a Room Detail first.
        </Alert>
      )}
      {mockMode && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <strong>Mock Mode:</strong> You are creating tariff information in test mode. No actual API calls will be made.
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: "1fr 1fr 1fr"
          },
          gap: 2,
        }}
      >
        {/* Occupancy */}
        <Box>
          <FormControl fullWidth required>
            <Typography variant="subtitle2" gutterBottom>Occupancy *</Typography>
            <Dropdown
              value={formData.occupancy}
              options={effectiveOccupancyOptions}
              onChange={(e) => handleDropdownChange(e, "occupancy")}
              optionLabel="label"
              placeholder="Select Occupancy"
              style={{ width: "100%" }}
            />
            {filteredOccupancyOptions.length === 0 &&
              formOptions.occupancyOptions &&
              formOptions.occupancyOptions.length > 0 && (
                <Typography variant="caption" color="error">
                  No matching occupancies found. Using all available options instead.
                </Typography>
              )}
          </FormControl>
        </Box>
        {/* Client Category */}
        <Box>
          <FormControl fullWidth required>
            <Typography variant="subtitle2" gutterBottom>Client Category *</Typography>
            <Dropdown
              value={formData.client_category}
              options={formOptions.clientCategoryOptions}
              onChange={(e) => handleDropdownChange(e, "client_category")}
              optionLabel="label"
              placeholder="Select Client Category"
              style={{ width: "100%" }}
            />
          </FormControl>
        </Box>
        {/* Tariff Type */}
        <Box>
          <FormControl fullWidth required>
            <Typography variant="subtitle2" gutterBottom>Tariff Type *</Typography>
            <Dropdown
              value={formData.tariff_type}
              options={formOptions.tariffTypeOptions}
              onChange={(e) => handleDropdownChange(e, "tariff_type")}
              optionLabel="label"
              placeholder="Select Tariff Type"
              style={{ width: "100%" }}
            />
          </FormControl>
        </Box>
        {/* Min Pax Count */}
        <Box>
          <TextField
            fullWidth
            label="Minimum Pax Count"
            name="minimum_pax_count"
            type="number"
            value={formData.minimum_pax_count}
            onChange={handleChange}
            inputProps={{ min: 1 }}
          />
        </Box>
        {/* Min Stay */}
        <Box>
          <TextField
            fullWidth
            label="Minimum Stay (nights)"
            name="minimum_stay"
            type="number"
            value={formData.minimum_stay}
            onChange={handleChange}
            inputProps={{ min: 1 }}
          />
        </Box>
      </Box>
      {/* Combination Pax */}
      <Box sx={{ mt: 3 }}>
        <InputCombinationPax
          combinations={formData.combination_pax}
          handleCombination={handleCombination}
          errorStatus={!formData.occupancy}
        />
      </Box>
      {/* Save button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={loading || !roomDetailId || !formData.occupancy || formData.combination_pax.length === 0}
          sx={{ backgroundColor: colors.success }}
        >
          {loading ? <CircularProgress size={24} /> : "Save Tariff Info"}
        </Button>
      </Box>
    </Box>
  );
}
