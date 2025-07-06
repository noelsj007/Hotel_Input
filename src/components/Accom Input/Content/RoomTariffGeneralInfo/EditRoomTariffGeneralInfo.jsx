/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo, useCallback } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Paper,
  IconButton,
  FormControl,
  TextField,
} from "@mui/material";
import { Dropdown } from "primereact/dropdown";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InputCombinationPax from "../../../Accom Input/Accom Mini Components/InputCombinationPax";
import ApplyGeneralInfoDialog from "./ApplyGeneralInfoDialog";

import { colors } from "../../../../Const";

function getEmptyForm() {
  return {
    occupancy: "",
    client_category: "",
    tariff_type: "",
    minimum_pax_count: 1,
    minimum_stay: 1,
    combination_pax: [],
    _isNew: false,
    _editId: null,
  };
}

function getOptionLabel(options, value) {
  const found = options?.find((o) => o.value === value);
  return found ? found.label : value;
}

// Helper function to transform combination data for backend
function transformCombinationForBackend(combination) {
  const transformed = {
    Adult: combination.Adult || 0,
    Teen: combination.Teen || 0,
    Child: combination.Child || 0,
    Infant: combination.Infant || 0,
  };

  // Handle sharing pax (bed_supp_combination)
  if (combination.SharingPax || combination.SharingPax.length > 0) {
    transformed.SharingPax = combination.SharingPax.map((sharing) => ({
      Adult: sharing.Adult || 0,
      Teen: sharing.Teen || 0,
      Child: sharing.Child || 0,
      Infant: sharing.Infant || 0,
    }));
  } else {
    transformed.SharingPax = [];
  }

  return transformed;
}

// Helper function to transform combination data from backend
function transformCombinationFromBackend(combination) {
  // console.log("Transforming combination from backend:", combination);
  const transformed = {
    Adult: combination.adult || combination.Adult || 0,
    Teen: combination.teen || combination.Teen || 0,
    Child: combination.child || combination.Child || 0,
    Infant: combination.infant || combination.Infant || 0,
    SharingPax: [],
  };

  // Handle sharing pax from different possible field names
  const sharingData =
    combination.bed_supp_combination ||
    combination.SharingPax ||
    combination.bed_supp_combinations ||
    [];

  if (Array.isArray(sharingData) || sharingData.length > 0) {
    transformed.SharingPax = sharingData.map((sharing) => ({
      Adult: sharing.adult || sharing.Adult || 0,
      Teen: sharing.teen || sharing.Teen || 0,
      Child: sharing.child || sharing.Child || 0,
      Infant: sharing.infant || sharing.Infant || 0,
    }));
  } else {
    transformed.SharingPax = [];
  }
  return transformed;
}

export default function EditRoomTariffGeneralInfo({
  roomDetailId,
  hotelId,
  showToast,
  toast,
  onFinish,
  tariffGeneralInfos = [], // Accept pre-loaded data
  stepperMode = false, // New prop to indicate if used in stepper
}) {
  const [tariffs, setTariffs] = useState([]);
  const [options, setOptions] = useState({
    occupancy: [],
    clientCategory: [],
    tariffType: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(getEmptyForm());
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [selectedGeneralInfo, setSelectedGeneralInfo] = useState(null);

  // Define refreshList first, before it's used in other callbacks
  const refreshList = useCallback(() => {
    if (!roomDetailId) return;
    setLoading(true);
    axiosInstance
      .get("/accom/RoomTariffGeneralInfo", {
        params: { RoomDetailId: roomDetailId },
      })
      .then((res) => {
        // Transform combinations from backend format
        const transformedTariffs = (res.data.tariff_general_infos ?? []).map(
          (tariff) => ({
            ...tariff,
            Combinations: (
              tariff.Combinations ||
              tariff.combination_pax ||
              []
            ).map(transformCombinationFromBackend),
          })
        );
        setTariffs(transformedTariffs);
      })
      .catch(() => {
        setError("Failed to refresh list");
      })
      .finally(() => setLoading(false));
  }, [roomDetailId]);

  // Load dropdown options & tariff info
  useEffect(() => {
    if (!roomDetailId) return;

    setLoading(true);

    // If we have pre-loaded tariff data, use it
    if (tariffGeneralInfos && tariffGeneralInfos.length > 0) {
      // Transform combinations from backend format
      const transformedTariffs = tariffGeneralInfos.map((tariff) => ({
        ...tariff,
        Combinations: (tariff.Combinations || tariff.combination_pax || []).map(
          transformCombinationFromBackend
        ),
      }));
      setTariffs(transformedTariffs);

      // Only fetch options
      axiosInstance
        .get("/accom/RoomTariffGeneralInfoForm", {
          params: { HotelId: hotelId },
        })
        .then((optRes) => {
          setOptions({
            occupancy: optRes.data.form?.occupancy?.options ?? [],
            clientCategory: optRes.data.form?.client_category?.options ?? [],
            tariffType: optRes.data.form?.tariff_type?.options ?? [],
          });
        })
        .catch(() => setError("Failed to load form options"))
        .finally(() => setLoading(false));
    } else {
      // Load both options and tariff info
      Promise.all([
        axiosInstance.get("/accom/RoomTariffGeneralInfoForm", {
          params: { HotelId: hotelId },
        }),
        axiosInstance.get("/accom/RoomTariffGeneralInfo", {
          params: { RoomDetailId: roomDetailId },
        }),
      ])
        .then(([optRes, listRes]) => {
          setOptions({
            occupancy: optRes.data.form?.occupancy?.options ?? [],
            clientCategory: optRes.data.form?.client_category?.options ?? [],
            tariffType: optRes.data.form?.tariff_type?.options ?? [],
          });

          // Transform combinations from backend format
          const transformedTariffs = (
            listRes.data.tariff_general_infos ?? []
          ).map((tariff) => ({
            ...tariff,
            Combinations: (
              tariff.Combinations ||
              tariff.combination_pax ||
              []
            ).map(transformCombinationFromBackend),
          }));
          setTariffs(transformedTariffs);
        })
        .catch(() => {
          setError("Failed to load data");
        })
        .finally(() => setLoading(false));
    }
  }, [roomDetailId, hotelId, tariffGeneralInfos]);

  // CRUD handlers
  const handleAdd = useCallback(() => {
    setForm({ ...getEmptyForm(), _isNew: true });
    setEditing(true);
    setError("");
  }, []);

  const handleEdit = useCallback((info) => {
    // Transform combinations to frontend format when editing
    const transformedCombinations = (
      info.Combinations ||
      info.combination_pax ||
      []
    ).map(transformCombinationFromBackend);

    setForm({
      occupancy: info.Occupancy?.OccupancyId ?? info.occupancy,
      client_category:
        info.ClientCategory?.ClientCategoryId ?? info.client_category,
      tariff_type: info.TariffType ?? info.tariff_type,
      minimum_pax_count: info.MinPax ?? info.minimum_pax_count ?? 1,
      minimum_stay: info.MinStay ?? info.minimum_stay ?? 1,
      combination_pax: transformedCombinations,
      _editId:
        info.GeneralInfoId ?? info.TariffGeneralInfoId ?? info.id_room_info,
    });
    setEditing(true);
    setError("");
  }, []);

  const handleCancel = useCallback(() => {
    setEditing(false);
    setForm(getEmptyForm());
    setError("");
  }, []);

  const handleDelete = useCallback(
    (info) => {
      const tariffId =
        info.GeneralInfoId ?? info.TariffGeneralInfoId ?? info.id_room_info;
      confirmDialog({
        message: `Delete this tariff info? This cannot be undone.`,
        header: "Confirm Removal",
        icon: <WarningAmberOutlinedIcon />,
        accept: async () => {
          setLoading(true);
          try {
            await axiosInstance.delete(
              `/accom/RoomTariffGeneralInfo?TariffGeneralInfoId=${tariffId}`
            );
            showToast?.(toast, "success", "Removed", "Tariff removed");
            setEditing(false);
            refreshList();
          } catch (err) {
            showToast?.(
              toast,
              "error",
              "Error",
              err.response?.data?.error || err.message || "Failed to delete"
            );
          } finally {
            setLoading(false);
          }
        },
      });
    },
    [showToast, toast, refreshList]
  );

  // Save/Update - FIXED VERSION with proper combination transformation
  const handleSave = useCallback(async () => {
    if (
      !form.occupancy ||
      !form.client_category ||
      !form.tariff_type ||
      !form.combination_pax.length
    ) {
      setError(
        "All fields are required and must have at least one combination."
      );
      return;
    }

    if (!roomDetailId) {
      setError("Room Detail ID is missing.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Transform combinations to backend format
      const transformedCombinations = form.combination_pax.map(
        transformCombinationForBackend
      );

      if (form._isNew) {
        // Create new tariff info
        const payload = {
          RoomDetailId: roomDetailId,
          occupancy: form.occupancy,
          client_category: form.client_category,
          tariff_type: form.tariff_type,
          minimum_pax_count: form.minimum_pax_count,
          minimum_stay: form.minimum_stay,
          combination_pax: transformedCombinations,
        };

        await axiosInstance.post("/accom/RoomTariffGeneralInfo", payload);
        showToast?.(
          toast,
          "success",
          "Success",
          "General Info created successfully"
        );
      } else {
        // Update existing tariff info
        const updatePayload = {
          RoomDetailId: roomDetailId,
          occupancy: form.occupancy,
          client_category: form.client_category,
          tariff_type: form.tariff_type,
          minimum_pax_count: form.minimum_pax_count,
          minimum_stay: form.minimum_stay,
          combination_pax: transformedCombinations,
          GeneralInfoId: form._editId,
        };

        await axiosInstance.put(
          `/accom/RoomTariffGeneralInfo?TariffGeneralInfoId=${form._editId}`,
          updatePayload
        );
        showToast?.(
          toast,
          "success",
          "Success",
          "General Info updated successfully"
        );
      }

      setEditing(false);
      setForm(getEmptyForm());
      refreshList();
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Failed to save";
      setError(errorMessage);
      showToast?.(toast, "error", "Error", errorMessage);
    } finally {
      setLoading(false);
    }
  }, [form, roomDetailId, showToast, toast, refreshList]);

  // Handlers for form fields - OPTIMIZED TO PREVENT UNNECESSARY RE-RENDERS
  const handleFieldChange = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  // MEMOIZED COMBINATION HANDLER TO PREVENT RE-RENDERS
  const handleCombination = useCallback((action, data, index) => {
    setForm((prev) => {
      let updated = [...prev.combination_pax];
      if (action === "ADD") updated.push(data);
      else if (action === "UPDATE") updated[index] = data;
      else if (action === "DELETE")
        updated = updated.filter((_, i) => i !== index);
      return { ...prev, combination_pax: updated };
    });
  }, []);

  // Validation
  const isFormValid = useMemo(() => {
    return (
      form.occupancy &&
      form.client_category &&
      form.tariff_type &&
      form.combination_pax.length > 0
    );
  }, [
    form.occupancy,
    form.client_category,
    form.tariff_type,
    form.combination_pax.length,
  ]);

  // MEMOIZED COMBINATION PAX TO PREVENT UNNECESSARY RE-RENDERS
  const memoizedCombinationPax = useMemo(
    () => form.combination_pax,
    [form.combination_pax]
  );

  // Render form fields
  function TariffForm() {
    return (
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          {form._isNew ? "Add New Tariff" : "Edit Tariff"}
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
            gap: 2,
          }}
        >
          <FormControl fullWidth required>
            <Typography variant="subtitle2">Occupancy *</Typography>
            <Dropdown
              value={form.occupancy}
              options={options.occupancy}
              onChange={(e) => handleFieldChange("occupancy", e.value)}
              optionLabel="label"
              optionValue="value"
              placeholder="Select"
              style={{ width: "100%" }}
            />
          </FormControl>

          <FormControl fullWidth required>
            <Typography variant="subtitle2">Client Category *</Typography>
            <Dropdown
              value={form.client_category}
              options={options.clientCategory}
              onChange={(e) => handleFieldChange("client_category", e.value)}
              optionLabel="label"
              optionValue="value"
              placeholder="Select"
              style={{ width: "100%" }}
            />
          </FormControl>

          <FormControl fullWidth required>
            <Typography variant="subtitle2">Tariff Type *</Typography>
            <Dropdown
              value={form.tariff_type}
              options={options.tariffType}
              onChange={(e) => handleFieldChange("tariff_type", e.value)}
              optionLabel="label"
              optionValue="value"
              placeholder="Select"
              style={{ width: "100%" }}
            />
          </FormControl>

          <TextField
            label="Min Pax"
            type="number"
            fullWidth
            value={form.minimum_pax_count}
            onChange={(e) =>
              handleFieldChange("minimum_pax_count", Number(e.target.value))
            }
            inputProps={{ min: 1 }}
          />

          <TextField
            label="Min Stay (nights)"
            type="number"
            fullWidth
            value={form.minimum_stay}
            onChange={(e) =>
              handleFieldChange("minimum_stay", Number(e.target.value))
            }
            inputProps={{ min: 1 }}
          />
        </Box>

        <Box sx={{ mt: 3 }}>
          <InputCombinationPax
            combinations={memoizedCombinationPax}
            handleCombinationChange={handleCombination}
            errorStatus={!form.occupancy}
          />
        </Box>

        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}
        >
          <Button
            variant="outlined"
            onClick={handleCancel}
            startIcon={<CancelIcon />}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            startIcon={<SaveIcon />}
            disabled={loading || !isFormValid}
            sx={{ backgroundColor: colors.success }}
          >
            {loading ? <CircularProgress size={24} /> : "Save"}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    );
  }

  // Loading state
  if (loading && !editing) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {error && !editing && <Alert severity="error">{error}</Alert>}
      {!roomDetailId && <Alert severity="error">Room Detail ID missing.</Alert>}

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h6">Tariff General Information</Typography>
          {!editing && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd}
              disabled={loading}
            >
              Add New
            </Button>
          )}
        </Box>

        {!editing && tariffs.length === 0 && (
          <Alert severity="info">
            No tariff info found. Click &apos;Add New&apos; to create one.
          </Alert>
        )}

        {!editing &&
          tariffs.map((info, i) => {
            const tariffId =
              info.GeneralInfoId ??
              info.TariffGeneralInfoId ??
              info.id_room_info;

            return (
              <Box
                key={tariffId ?? i}
                sx={{
                  mb: 2,
                  p: 2,
                  border: "1px solid #e0e0e0",
                  borderRadius: 1,
                  backgroundColor: "#fafafa",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                    Occupancy:{" "}
                    {info.Occupancy?.OccupancyName ||
                      getOptionLabel(
                        options.occupancy,
                        info.Occupancy?.OccupancyId ?? info.occupancy
                      )}
                  </Typography>
                  <Box>
                    <IconButton
                      color="success"
                      onClick={() => {
                        setSelectedGeneralInfo(info);
                        setApplyDialogOpen(true);
                      }}
                      size="small"
                      title="Apply to Other Rate Sheets"
                    >
                      <CheckCircleIcon />
                    </IconButton>
                    <IconButton
                      color="primary"
                      onClick={() => handleEdit(info)}
                      size="small"
                      title="Edit"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(info)}
                      size="small"
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>

                <Typography variant="body2">
                  <b>Client Category:</b>{" "}
                  {info.ClientCategory?.ClientCategoryName ||
                    getOptionLabel(
                      options.clientCategory,
                      info.ClientCategory?.ClientCategoryId ??
                        info.client_category
                    )}
                </Typography>

                <Typography variant="body2">
                  <b>Tariff Type:</b> {info.TariffType || info.tariff_type}
                </Typography>

                <Typography variant="body2">
                  <b>Min Pax:</b> {info.MinPax || info.minimum_pax_count || 1} |{" "}
                  <b>Min Stay:</b> {info.MinStay || info.minimum_stay || 1}{" "}
                  night(s)
                </Typography>

                {/* ---- FIXED COMBINATIONS DISPLAY ---- */}
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <b>Combinations:</b>
                </Typography>
                <Box sx={{ pl: 2, mb: 1 }}>
                  {(info.Combinations || info.combination_pax || []).length ===
                  0 ? (
                    <span style={{ color: "#888" }}>None</span>
                  ) : (
                    (info.Combinations || info.combination_pax || []).map(
                      (c, idx) => (
                        <Typography
                          variant="body2"
                          key={idx}
                          sx={{ display: "block" }}
                        >
                          Adult: {c.Adult || c.adult || 0}, Teen:{" "}
                          {c.Teen || c.teen || 0}, Children:{" "}
                          {c.Child || c.child || 0}, Infant:{" "}
                          {c.Infant || c.infant || 0}
                        </Typography>
                      )
                    )
                  )}
                </Box>
                {/* ---- END FIXED COMBINATIONS DISPLAY ---- */}
              </Box>
            );
          })}

        {editing && <TariffForm />}
      </Paper>

      {!editing && !stepperMode && (
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button
            variant="contained"
            onClick={onFinish}
            disabled={loading}
            sx={{ backgroundColor: colors.success }}
          >
            Continue
          </Button>
        </Box>
      )}

      {!editing && stepperMode && (
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button
            variant="contained"
            onClick={onFinish}
            disabled={loading}
            sx={{ backgroundColor: colors.success }}
          >
            Complete
          </Button>
        </Box>
      )}

      <ApplyGeneralInfoDialog
        open={applyDialogOpen}
        onClose={() => setApplyDialogOpen(false)}
        generalInfo={selectedGeneralInfo}
        hotelId={hotelId}
        showToast={showToast}
        toast={toast}
        onSuccess={refreshList}
      />

      <ConfirmDialog />
    </Box>
  );
}
