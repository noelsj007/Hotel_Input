import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";
import {
  Box,
  Button,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { colors } from "../../../../Const";
import PropTypes from "prop-types";

export default function CreateAgePolicy({
  ratesheet,
  onClose,
  showToast,
  toast,
  policies = null,
}) {
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState("BOTH");
  const defaultRanges = {
    adults_age_from: null,
    teen_age_to: null,
    teen_age_from: null,
    child_age_to: null,
    child_age_from: null,
    infant_age_to: null,
    infant_age_from: 0,
  };
  const [both, setBoth] = useState({ ...defaultRanges });
  const [room, setRoom] = useState({ ...defaultRanges });
  const [meal, setMeal] = useState({ ...defaultRanges });

  const mapPolicyKeys = (policy) => {
    if (!policy) return {};
    const mapping = {
      AdultAgeFrom: "adults_age_from",
      TeenAgeTo: "teen_age_to",
      TeenAgeFrom: "teen_age_from",
      ChildAgeTo: "child_age_to",
      ChildAgeFrom: "child_age_from",
      InfantAgeTo: "infant_age_to",
      InfantAgeFrom: "infant_age_from",
      // Ajoute d'autres mappings si besoin
    };
    const result = {};
    Object.entries(policy).forEach(([key, value]) => {
      result[mapping[key] || key] = value;
    });
    return result;
  };

  useEffect(() => {
    if (policies && Array.isArray(policies)) {
      if (policies.length === 1) {
        setBoth(mapPolicyKeys(policies[0]));
        setMode("BOTH");
      } else if (policies.length > 1) {
        const roomPolicy = policies.find((p) => p.AgePolicyType === "ROOM");
        const mealPolicy = policies.find((p) => p.AgePolicyType === "MEAL");
        if (roomPolicy) setRoom(mapPolicyKeys(roomPolicy));
        if (mealPolicy) setMeal(mapPolicyKeys(mealPolicy));
        setMode("SPLIT");
      }
    }
  }, [policies]);

  const handleModeChange = (_e, val) => {
    if (!val) return;
    if (val === "BOTH") {
      setBoth({ ...room });
      setRoom({ ...defaultRanges });
      setMeal({ ...defaultRanges });
    } else if (val === "SPLIT") {
      setRoom({ ...room });
      setBoth({ ...defaultRanges });
    }

    CreateAgePolicy.propTypes = {
      ratesheet: PropTypes.object.isRequired,
      onClose: PropTypes.func.isRequired,
      showToast: PropTypes.func.isRequired,
      toast: PropTypes.any,
    };

    setMode(val);
  };

  const handleField = (setter, key) => (e) => {
    setter((prev) => ({
      ...prev,
      [key]: parseInt(e.target.value, 10) || 0,
    }));
  };

  const handleSave = async () => {
    setLoading(true);

    if (policies && Array.isArray(policies) && policies.length > 0) {
      try {
        await Promise.all(
          policies.map(async (policy) => {
            const id = policy.AgePolicyId || policy.id;
            if (id) {
              await handleDelete(id);
            }
          })
        );
      } catch (error) {
        showToast(toast, "error", "Error", "Error deleting age policy");
        setLoading(false);
        return;
      }
    }

    const payload = { RateSheet: ratesheet.RateSheetId, AgePolicyType: mode };
    if (mode === "BOTH") {
      payload.Both = both;
    } else {
      payload.Room = room;
      payload.Meal = meal;
    }

    try {
      const response = await axiosInstance.post("/accom/AgePolicy", payload);
      if (response.status === 201) {
        showToast(toast, "success", "Success", "Age Policy created");
        onClose();
      } else {
        showToast(toast, "error", "Error", response.data.details);
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? error.response.data.details : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (agePolicyId) => {
    setLoading(true);
    try {
      const response = await axiosInstance.delete(
        `/accom/AgePolicy?AgePolicyId=${agePolicyId}`
      );
      if (response.status === 200) {
      } else {
        showToast(toast, "error", "Error", response.data.details || "Error");
      }
    } catch (error) {
      showToast(
        toast,
        "error",
        "Error",
        error.response ? error.response.data.details : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const renderAgeFields = (values, setter) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        border: "1px solid #ccc",
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="subtitle2">Adult</Typography>
        <TextField
          label="From"
          type="number"
          size="small"
          value={values.adults_age_from}
          onChange={handleField(setter, "adults_age_from")}
        />
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="subtitle2">Teen</Typography>
        <Box sx={{ display: "flex", flexDirection: "row-reverse", gap: 2 }}>
          <TextField
            label="To"
            type="number"
            size="small"
            value={values.teen_age_to}
            onChange={handleField(setter, "teen_age_to")}
          />
          <TextField
            label="From"
            type="number"
            size="small"
            value={values.teen_age_from}
            onChange={handleField(setter, "teen_age_from")}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="subtitle2">Child</Typography>
        <Box sx={{ display: "flex", flexDirection: "row-reverse", gap: 2 }}>
          <TextField
            label="To"
            type="number"
            size="small"
            value={values.child_age_to}
            onChange={handleField(setter, "child_age_to")}
          />
          <TextField
            label="From"
            type="number"
            size="small"
            value={values.child_age_from}
            onChange={handleField(setter, "child_age_from")}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="subtitle2">Infant</Typography>
        <Box sx={{ display: "flex", flexDirection: "row-reverse", gap: 2 }}>
          <TextField
            label="To"
            type="number"
            size="small"
            value={values.infant_age_to}
            onChange={handleField(setter, "infant_age_to")}
          />
          <TextField
            label="From"
            type="number"
            size="small"
            value={values.infant_age_from}
            onChange={handleField(setter, "infant_age_from")}
            disabled={true}
          />
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: 2,
          alignItems: "baseline",
        }}
      >
        <Typography variant="subtitle2">Policy Type:</Typography>
        <ToggleButtonGroup
          value={mode}
          exclusive
          onChange={handleModeChange}
          size="small"
          sx={{ mb: 2 }}
        >
          <ToggleButton
            value="BOTH"
            sx={{
              textTransform: "none",
              "&.Mui-selected": {
                backgroundColor: `${colors.primary}14`,
                color: colors.primary,
              },
            }}
          >
            ROOM & MEAL
          </ToggleButton>
          <ToggleButton
            value="SPLIT"
            sx={{
              textTransform: "none",
              "&.Mui-selected": {
                backgroundColor: `${colors.primary}14`,
                color: colors.primary,
              },
            }}
          >
            ROOM / MEAL
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {mode === "BOTH" ? (
        <Box sx={{ display: "flex", flexDirection: "row", gap: 3 }}>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 500,
                p: 1,
                borderLeft: `4px solid ${colors.primary}`,
                backgroundColor: "#f9f9f9",
              }}
            >
              Room & Meal
            </Typography>
            {renderAgeFields(both, setBoth)}
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "row", gap: 3 }}>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 500,
                p: 1,
                borderLeft: `4px solid ${colors.primary}`,
                backgroundColor: "#f9f9f9",
              }}
            >
              Room
            </Typography>
            {renderAgeFields(room, setRoom)}
          </Box>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 500,
                p: 1,
                borderLeft: `4px solid ${colors.primary}`,
                backgroundColor: "#f9f9f9",
              }}
            >
              Meal
            </Typography>
            {renderAgeFields(meal, setMeal)}
          </Box>
        </Box>
      )}

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{ backgroundColor: colors.success }}
          loading={loading}
          onClick={handleSave}
        >
          Save
        </Button>
      </Box>
    </Box>
  );
}
